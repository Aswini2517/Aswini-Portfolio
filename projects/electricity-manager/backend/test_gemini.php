<?php

$config = require 'config/config.php';

$url = "https://generativelanguage.googleapis.com/v1beta/models/"
    . $config['gemini_model'] . ":generateContent";

$data = [
    "contents" => [
        [
            "parts" => [
                ["text" => "Hello, introduce yourself."]
            ]
        ]
    ]
];

$ch = curl_init($url);

curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 15,
    CURLOPT_TIMEOUT => 40,
    CURLOPT_HTTPHEADER => [
        "Content-Type: application/json",
        "x-goog-api-key: " . $config['gemini_api_key']
    ],
    CURLOPT_POSTFIELDS => json_encode($data)
]);

$response = curl_exec($ch);

if ($response === false) {
    echo "cURL Error: " . curl_error($ch);
} else {
    echo "HTTP Status: " . curl_getinfo($ch, CURLINFO_HTTP_CODE);
    echo "\nResponse:\n" . $response;
}

curl_close($ch);
