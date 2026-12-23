<?php
declare(strict_types=1);
session_start();
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: '.(require __DIR__.'/config/config.example.php')['allowed_origin']);
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
if($_SERVER['REQUEST_METHOD']==='OPTIONS'){http_response_code(204);exit;}
require __DIR__.'/config/db.php';
function body():array{return json_decode(file_get_contents('php://input'),true)??[];}
function out($data,int $code=200):never{http_response_code($code);echo json_encode($data);exit;}
function user():array{if(empty($_SESSION['user']))out(['error'=>'Please sign in.'],401);return $_SESSION['user'];}
function admin():array{$u=user();if($u['role']!=='admin')out(['error'=>'Administrator access required.'],403);return $u;}
function appliances(PDO $pdo,int $uid):array{$s=$pdo->prepare('SELECT *, ROUND(power_w*hours_per_day*quantity/1000,3) daily_kwh, ROUND(power_w*hours_per_day*quantity/1000*30,3) monthly_kwh FROM appliances WHERE user_id=? ORDER BY id DESC');$s->execute([$uid]);return $s->fetchAll();}
function summary(PDO $pdo,int $uid):array{$items=appliances($pdo,$uid);$daily=array_sum(array_map(fn($a)=>(float)$a['daily_kwh'],$items));$tar=$pdo->query('SELECT rate_per_kwh FROM electricity_tariffs WHERE active=1 ORDER BY id DESC LIMIT 1')->fetch();$rate=(float)($tar['rate_per_kwh']??7);$top=null;foreach($items as $a){if(!$top||(float)$a['daily_kwh']>(float)$top['daily_kwh'])$top=$a;}return ['appliances'=>$items,'daily_kwh'=>round($daily,2),'monthly_kwh'=>round($daily*30,2),'estimated_bill'=>round($daily*30*$rate,2),'top_appliance'=>$top['name']??null,'rate_per_kwh'=>$rate];}
$action=$_GET['action']??'';
if($action==='register'&&$_SERVER['REQUEST_METHOD']==='POST'){$b=body();if(empty($b['name'])||!filter_var($b['email']??'',FILTER_VALIDATE_EMAIL)||strlen($b['password']??'')<6)out(['error'=>'Enter a name, valid email and password (minimum 6 characters).'],422);$s=$pdo->prepare('SELECT id FROM users WHERE email=?');$s->execute([$b['email']]);if($s->fetch())out(['error'=>'Email already registered.'],409);$s=$pdo->prepare('INSERT INTO users(name,email,password_hash,meter_id) VALUES(?,?,?,?)');$s->execute([trim($b['name']),strtolower($b['email']),password_hash($b['password'],PASSWORD_DEFAULT),$b['meter_id']??null]);$_SESSION['user']=['id'=>(int)$pdo->lastInsertId(),'name'=>$b['name'],'email'=>$b['email'],'role'=>'user'];out(['user'=>$_SESSION['user']]);}
if($action==='login'&&$_SERVER['REQUEST_METHOD']==='POST'){$b=body();$s=$pdo->prepare('SELECT id,name,email,password_hash,role FROM users WHERE email=?');$s->execute([strtolower($b['email']??'')]);$u=$s->fetch();if(!$u||!password_verify($b['password']??'',$u['password_hash']))out(['error'=>'Invalid email or password.'],401);unset($u['password_hash']);$_SESSION['user']=$u;out(['user'=>$u]);}
if($action==='logout'){session_destroy();out(['message'=>'Signed out']);}
if($action==='me'){out(['user'=>$_SESSION['user']??null]);}
$u=user();$uid=(int)$u['id'];
if($action==='appliances'){out(['appliances'=>appliances($pdo,$uid)]);}
if($action==='add_appliance'||$action==='update_appliance'){ $b=body();if(empty($b['name'])||(float)($b['power_w']??0)<=0||(float)($b['hours_per_day']??-1)<0||(float)$b['hours_per_day']>24||(int)($b['quantity']??0)<1)out(['error'=>'Check appliance name, wattage, hours (0–24), and quantity.'],422);
if($action==='add_appliance'){$s=$pdo->prepare('INSERT INTO appliances(user_id,name,category,power_w,hours_per_day,quantity) VALUES(?,?,?,?,?,?)');$s->execute([$uid,$b['name'],$b['category']??'Other',$b['power_w'],$b['hours_per_day'],$b['quantity']]);}
else{$s=$pdo->prepare('UPDATE appliances SET name=?,category=?,power_w=?,hours_per_day=?,quantity=? WHERE id=? AND user_id=?');$s->execute([$b['name'],$b['category']??'Other',$b['power_w'],$b['hours_per_day'],$b['quantity'],$b['id'],$uid]);}out(['message'=>'Saved']);}
if($action==='delete_appliance'){$b=body();$s=$pdo->prepare('DELETE FROM appliances WHERE id=? AND user_id=?');$s->execute([$b['id']??0,$uid]);out(['message'=>'Deleted']);}
if($action==='dashboard'){out(summary($pdo,$uid));}
if($action==='reports'){out(summary($pdo,$uid));}
if ($action === 'insights') {
    $sum = summary($pdo, $uid);
    $recs = [];

    foreach ($sum['appliances'] as $a) {
        if ((float)$a['hours_per_day'] >= 6) {
            $saving = round(
                (float)$a['monthly_kwh'] *
                (float)$sum['rate_per_kwh'] * 0.15
            );

            $recs[] = [
                'title' => 'Review ' . $a['name'] . ' operating time',
                'description' => 'Reducing daily use by around 15% could lower its estimated monthly energy consumption.',
                'saving_rupees' => $saving
            ];
        }
    }

    $budgetQuery = $pdo->prepare(
        'SELECT monthly_kwh, alert_percent
         FROM usage_budgets
         WHERE user_id = ?
         LIMIT 1'
    );

    $budgetQuery->execute([$uid]);
    $budget = $budgetQuery->fetch(PDO::FETCH_ASSOC);

    $alert = null;

    $current = (float)($sum['monthly_kwh'] ?? 0);

    if ($budget) {
        $limit = (float)$budget['monthly_kwh'];
        $percent = (float)$budget['alert_percent'];
        $threshold = $limit * $percent / 100;

        if ($current >= $threshold) {
            $alert = [
                'type' => $current >= $limit ? 'critical' : 'warning',
                'title' => $current >= $limit
                    ? 'Electricity budget exceeded!'
                    : 'High electricity consumption warning!',
                'message' => 'Your monthly electricity usage has reached '
                    . round($current, 2) . ' kWh. Your alert threshold is '
                    . round($threshold, 2) . ' kWh.',
                'current_kwh' => round($current, 2),
                'threshold_kwh' => round($threshold, 2),
                'budget_kwh' => $limit
            ];
        }
    }

    out([
        'recommendations' => $recs,
        'summary' => $sum,
        'budget' => $budget,
        'alert' => $alert
    ]);
}
if($action==='save_budget'){$b=body();if((float)($b['monthly_kwh']??0)<=0||(int)($b['alert_percent']??0)<1||(int)$b['alert_percent']>100)out(['error'=>'Enter a valid budget and threshold.'],422);$s=$pdo->prepare('INSERT INTO usage_budgets(user_id,monthly_kwh,alert_percent) VALUES(?,?,?) ON DUPLICATE KEY UPDATE monthly_kwh=VALUES(monthly_kwh),alert_percent=VALUES(alert_percent)');$s->execute([$uid,$b['monthly_kwh'],$b['alert_percent']]);out(['message'=>'Budget saved']);}
if($action==='alerts'){
    $a=$pdo->prepare("SELECT id,title,message,severity,is_read,created_at,'alert' AS type FROM alerts WHERE user_id=? ORDER BY created_at DESC LIMIT 100");$a->execute([$uid]);$alerts=$a->fetchAll(PDO::FETCH_ASSOC);
    $n=$pdo->prepare("SELECT id,title,message,'low' AS severity,is_read,created_at,'notification' AS type FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 100");$n->execute([$uid]);$notifications=$n->fetchAll(PDO::FETCH_ASSOC);
    $items=array_merge($alerts,$notifications);usort($items,fn($x,$y)=>strcmp((string)$y['created_at'],(string)$x['created_at']));out(['alerts'=>$items]);
}
if($action==='mark_alert_read'){$b=body();$id=(int)($b['id']??0);$type=$b['type']??'';if($id<1||!in_array($type,['alert','notification'],true))out(['error'=>'Invalid notification.'],422);$table=$type==='alert'?'alerts':'notifications';$s=$pdo->prepare("UPDATE {$table} SET is_read=1 WHERE id=? AND user_id=?");$s->execute([$id,$uid]);out(['message'=>'Marked as read']);}
if($action==='mark_all_alerts_read'){$pdo->prepare('UPDATE alerts SET is_read=1 WHERE user_id=?')->execute([$uid]);$pdo->prepare('UPDATE notifications SET is_read=1 WHERE user_id=?')->execute([$uid]);out(['message'=>'All notifications marked as read']);}
if($action==='usage_history'){
    $queries=[
      'daily'=>"SELECT DATE_FORMAT(recorded_at,'%d %b') label,ROUND(SUM(energy_kwh),3) kwh,'meter' reading_type FROM electricity_usage WHERE user_id=? AND recorded_at>=DATE_SUB(CURDATE(),INTERVAL 6 DAY) GROUP BY DATE(recorded_at) ORDER BY DATE(recorded_at)",
      'weekly'=>"SELECT CONCAT('Week ',DATE_FORMAT(recorded_at,'%u')) label,ROUND(SUM(energy_kwh),3) kwh,'meter' reading_type FROM electricity_usage WHERE user_id=? AND recorded_at>=DATE_SUB(CURDATE(),INTERVAL 5 WEEK) GROUP BY YEAR(recorded_at),WEEK(recorded_at,1) ORDER BY YEAR(recorded_at),WEEK(recorded_at,1)",
      'monthly'=>"SELECT DATE_FORMAT(recorded_at,'%b %Y') label,ROUND(SUM(energy_kwh),3) kwh,'meter' reading_type FROM electricity_usage WHERE user_id=? AND recorded_at>=DATE_SUB(CURDATE(),INTERVAL 5 MONTH) GROUP BY YEAR(recorded_at),MONTH(recorded_at) ORDER BY YEAR(recorded_at),MONTH(recorded_at)"
    ];$result=[];$hasRecords=false;foreach($queries as $key=>$sql){$q=$pdo->prepare($sql);$q->execute([$uid]);$result[$key]=$q->fetchAll(PDO::FETCH_ASSOC);if(count($result[$key]))$hasRecords=true;}
    $source=$hasRecords?'meter':'estimated';if(!$hasRecords){$sum=summary($pdo,$uid);$daily=(float)$sum['daily_kwh'];$now=new DateTimeImmutable('today');for($i=6;$i>=0;$i--){$date=$now->modify("-{$i} days");$result['daily'][]=['label'=>$date->format('d M'),'kwh'=>round($daily,3),'reading_type'=>'estimated'];}for($i=5;$i>=0;$i--){$date=$now->modify("-{$i} weeks");$result['weekly'][]=['label'=>'Week '.$date->format('W'),'kwh'=>round($daily*7,3),'reading_type'=>'estimated'];}for($i=5;$i>=0;$i--){$date=$now->modify("first day of -{$i} months");$result['monthly'][]=['label'=>$date->format('M Y'),'kwh'=>round($daily*(int)$date->format('t'),3),'reading_type'=>'estimated'];}}
    out($result+['source'=>$source]);
}
if($action==='savings_planner'){$sum=summary($pdo,$uid);$q=$pdo->prepare('SELECT monthly_kwh,alert_percent FROM usage_budgets WHERE user_id=? LIMIT 1');$q->execute([$uid]);out(['summary'=>$sum,'budget'=>$q->fetch(PDO::FETCH_ASSOC)?:null,'appliances'=>$sum['appliances']]);}
if($action==='profile'){$q=$pdo->prepare('SELECT id,name,email,meter_id,role,created_at FROM users WHERE id=?');$q->execute([$uid]);out(['user'=>$q->fetch(PDO::FETCH_ASSOC)]);}
if($action==='update_profile'){$b=body();$name=trim($b['name']??'');$email=strtolower(trim($b['email']??''));$meter=trim($b['meter_id']??'');if($name===''||strlen($name)>120||!filter_var($email,FILTER_VALIDATE_EMAIL)||strlen($email)>190||strlen($meter)>100)out(['error'=>'Enter a valid name, email and meter ID.'],422);$q=$pdo->prepare('SELECT id FROM users WHERE email=? AND id<>?');$q->execute([$email,$uid]);if($q->fetch())out(['error'=>'That email address is already used by another account.'],409);$q=$pdo->prepare('UPDATE users SET name=?,email=?,meter_id=? WHERE id=?');$q->execute([$name,$email,$meter!==''?$meter:null,$uid]);$_SESSION['user']['name']=$name;$_SESSION['user']['email']=$email;$fresh=$pdo->prepare('SELECT id,name,email,meter_id,role,created_at FROM users WHERE id=?');$fresh->execute([$uid]);out(['user'=>$fresh->fetch(PDO::FETCH_ASSOC)]);}
// Gemini-powered WattWise conversational assistant. The API key is read only on the PHP server.
if ($action === 'ai_conversations') {
    $q = $pdo->prepare('SELECT id,title,created_at,updated_at FROM ai_conversations WHERE user_id=? ORDER BY updated_at DESC LIMIT 50');
    $q->execute([$uid]);
    out(['conversations' => $q->fetchAll(PDO::FETCH_ASSOC)]);
}
if ($action === 'ai_chat_new' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $q = $pdo->prepare("INSERT INTO ai_conversations(user_id,title) VALUES(?,'New conversation')");
    $q->execute([$uid]);
    $id = (int)$pdo->lastInsertId();
    $q = $pdo->prepare('SELECT id,title,created_at,updated_at FROM ai_conversations WHERE id=? AND user_id=?');
    $q->execute([$id,$uid]);
    out(['conversation' => $q->fetch(PDO::FETCH_ASSOC)], 201);
}
if ($action === 'ai_chat_history') {
    $conversationId = (int)($_GET['conversation_id'] ?? 0);
    $q = $pdo->prepare('SELECT id,title FROM ai_conversations WHERE id=? AND user_id=?');
    $q->execute([$conversationId,$uid]);
    if (!$q->fetch()) out(['error' => 'Conversation not found.'], 404);
    $q = $pdo->prepare('SELECT role,content,created_at FROM ai_chat_messages WHERE conversation_id=? AND user_id=? ORDER BY id ASC');
    $q->execute([$conversationId,$uid]);
    out(['messages' => $q->fetchAll(PDO::FETCH_ASSOC)]);
}
if ($action === 'ai_chat_delete' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $b = body();
    $q = $pdo->prepare('DELETE FROM ai_conversations WHERE id=? AND user_id=?');
    $q->execute([(int)($b['conversation_id'] ?? 0),$uid]);
    out(['message' => 'Conversation deleted.']);
}
if ($action === 'ai_chat_send' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $b = body();
    $conversationId = (int)($b['conversation_id'] ?? 0);
    $message = trim((string)($b['message'] ?? ''));
    if ($conversationId < 1 || $message === '' || strlen($message) > 24000) {
        out(['error' => 'Enter a message of up to 6,000 characters.'], 422);
    }
    $q = $pdo->prepare('SELECT id,title FROM ai_conversations WHERE id=? AND user_id=?');
    $q->execute([$conversationId,$uid]);
    $conversation = $q->fetch(PDO::FETCH_ASSOC);
    if (!$conversation) out(['error' => 'Conversation not found.'], 404);

    $appConfigPath = __DIR__ . '/config/config.php';
    $appConfig = file_exists($appConfigPath) ? require $appConfigPath : require __DIR__ . '/config/config.example.php';
    $configuredKey = $appConfig['gemini_api_key'] ?? null;
    $apiKey = trim((string)($configuredKey !== null && $configuredKey !== '' ? $configuredKey : (getenv('GEMINI_API_KEY') ?: '')));
    if ($apiKey === '') out(['error' => 'Gemini API key is not configured. Add gemini_api_key to backend/config/config.php.'], 503);
    if (!function_exists('curl_init')) out(['error' => 'PHP cURL extension is required. Enable extension=curl in php.ini and restart Apache.'], 503);

    // Save the user turn before requesting Gemini, then build a short multi-turn context.
    $q = $pdo->prepare("INSERT INTO ai_chat_messages(conversation_id,user_id,role,content) VALUES(?,?,'user',?)");
    $q->execute([$conversationId,$uid,$message]);
    if ($conversation['title'] === 'New conversation') {
        $cleanTitle = preg_replace('/\s+/', ' ', $message);
        $title = function_exists('mb_substr') ? mb_substr($cleanTitle, 0, 70) : substr($cleanTitle, 0, 70);
        $q = $pdo->prepare('UPDATE ai_conversations SET title=? WHERE id=? AND user_id=?');
        $q->execute([$title,$conversationId,$uid]);
    }

    $historyQuery = $pdo->prepare('SELECT role,content FROM ai_chat_messages WHERE conversation_id=? AND user_id=? ORDER BY id DESC LIMIT 20');
    $historyQuery->execute([$conversationId,$uid]);
    $history = array_reverse($historyQuery->fetchAll(PDO::FETCH_ASSOC));
    $contents = [];
    foreach ($history as $turn) {
        $contents[] = ['role' => $turn['role'] === 'model' ? 'model' : 'user', 'parts' => [['text' => $turn['content']]]];
    }

    $energyContext = 'No appliance or usage profile is currently available.';
    try {
        $energy = summary($pdo,$uid);
        $energyContext = 'Current WattWise user energy profile (estimated from saved appliance entries; do not call it actual meter data): '
            . 'daily usage ' . $energy['daily_kwh'] . ' kWh; estimated monthly usage ' . $energy['monthly_kwh'] . ' kWh; estimated monthly bill ' . $energy['estimated_bill']
            . '; tariff ' . $energy['rate_per_kwh'] . ' rupees per kWh; top consuming appliance ' . ($energy['top_appliance'] ?? 'not available') . '. Appliances: ';
        foreach (array_slice($energy['appliances'],0,20) as $appliance) {
            $energyContext .= $appliance['name'] . ' (' . $appliance['power_w'] . ' W, ' . $appliance['hours_per_day'] . ' hours/day, quantity ' . $appliance['quantity'] . ', estimated monthly ' . $appliance['monthly_kwh'] . ' kWh); ';
        }
    } catch (Throwable $e) { /* Keep the assistant available if optional energy context cannot be read. */ }

    $systemInstruction = 'You are WattWise AI, a friendly, accurate, conversational assistant inside a Smart Electricity Usage Manager. '
        . 'Answer both electricity/energy questions and general questions across education, science, mathematics, technology, programming and everyday knowledge. '
        . 'Use clear, approachable language and practical examples. Answer the actual question; do not force every answer to be about electricity. '
        . 'For electricity calculations, show the formula and units. Distinguish kW (power) from kWh (energy). Clearly label estimates and state assumptions. '
        . 'Use the following user-specific WattWise data only when relevant: ' . $energyContext . ' '
        . 'Never claim to control appliances, read a live meter, access the internet, or perform actions that this application has not implemented. '
        . 'For electrical wiring, shocks, burning smells, exposed conductors or other hazards, advise switching off power only if safe and contacting a qualified electrician/emergency service; do not give risky repair instructions. '
        . 'If unsure or information may vary by region/provider, say so and recommend checking the local electricity provider. Be respectful and concise.';

    $payload = [
        'systemInstruction' => ['parts' => [['text' => $systemInstruction]]],
        'contents' => $contents,
        'generationConfig' => ['temperature' => 0.7, 'topP' => 0.9, 'maxOutputTokens' => 1200]
    ];
    $model = trim((string)($appConfig['gemini_model'] ?? 'gemini-2.5-flash'));
    $url = 'https://generativelanguage.googleapis.com/v1beta/models/' . rawurlencode($model) . ':generateContent';
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json','x-goog-api-key: ' . $apiKey],
        CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE),
        CURLOPT_CONNECTTIMEOUT => 15,
        CURLOPT_TIMEOUT => 75
    ]);
    $raw = curl_exec($ch);
    $curlError = curl_error($ch);
    $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($raw === false) out(['error' => 'Could not connect to Gemini: ' . $curlError], 502);
    $gemini = json_decode($raw, true);
    if ($httpCode < 200 || $httpCode >= 300) {
        $providerMessage = $gemini['error']['message'] ?? 'Gemini request failed. Check the API key, model and API quota.';
        out(['error' => 'Gemini API error: ' . $providerMessage], 502);
    }
    $replyParts = $gemini['candidates'][0]['content']['parts'] ?? [];
    $reply = '';
    foreach ($replyParts as $part) if (isset($part['text'])) $reply .= $part['text'];
    $reply = trim($reply);
    if ($reply === '') out(['error' => 'Gemini returned an empty response. Please try again.'], 502);
    $save = $pdo->prepare("INSERT INTO ai_chat_messages(conversation_id,user_id,role,content) VALUES(?,?,'model',?)");
    $save->execute([$conversationId,$uid,$reply]);
    $pdo->prepare('UPDATE ai_conversations SET updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=?')->execute([$conversationId,$uid]);
    out(['reply' => $reply, 'conversation_id' => $conversationId, 'model' => $model]);
}
if($action==='admin_users'){admin();$rows=$pdo->query('SELECT id,name,email,role,created_at FROM users ORDER BY id DESC')->fetchAll();out(['users'=>$rows]);}
if($action==='admin_tariff'&&$_SERVER['REQUEST_METHOD']==='POST'){admin();$b=body();if((float)($b['rate_per_kwh']??0)<=0)out(['error'=>'Tariff must be positive.'],422);$pdo->exec('UPDATE electricity_tariffs SET active=0');$s=$pdo->prepare('INSERT INTO electricity_tariffs(label,rate_per_kwh,active) VALUES(?,?,1)');$s->execute([$b['label']??'Configured tariff',$b['rate_per_kwh']]);out(['message'=>'Tariff updated']);}
out(['error'=>'Unknown action.'],404);
