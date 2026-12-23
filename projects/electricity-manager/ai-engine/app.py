from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
from sklearn.ensemble import IsolationForest
app=Flask(__name__); CORS(app)
@app.get('/health')
def health(): return jsonify(status='ok',service='local-energy-ai')
@app.post('/forecast')
def forecast():
    data=request.get_json(force=True); values=np.asarray(data.get('daily_kwh',[]),dtype=float)
    if len(values)<7: return jsonify(error='At least 7 daily historical readings are required.',required_days=7,available_days=int(len(values))),422
    if np.any(values<0): return jsonify(error='Usage values cannot be negative.'),422
    # Transparent baseline forecast: weekday-independent recent weighted mean.
    recent=values[-7:]; weights=np.arange(1,8,dtype=float); pred=float(np.average(recent,weights=weights))
    spread=float(np.std(recent)); return jsonify(predicted_daily_kwh=round(pred,3),predicted_monthly_kwh=round(pred*30,2),lower=round(max(0,pred-1.96*spread),3),upper=round(pred+1.96*spread,3),method='7-day weighted moving average')
@app.post('/anomaly')
def anomaly():
    data=request.get_json(force=True); values=np.asarray(data.get('daily_kwh',[]),dtype=float)
    if len(values)<7:return jsonify(error='At least 7 readings are required for a baseline.'),422
    model=IsolationForest(contamination=0.1,random_state=42); labels=model.fit_predict(values.reshape(-1,1)); scores=model.decision_function(values.reshape(-1,1))
    out=[{'index':int(i),'usage_kwh':float(values[i]),'anomaly':bool(labels[i]==-1),'score':float(scores[i])} for i in range(len(values))]
    return jsonify(results=out)
@app.post('/recommendations')
def recommendations():
    data=request.get_json(force=True); appliances=data.get('appliances',[]); result=[]
    for a in appliances:
        hours=float(a.get('hours_per_day',0)); power=float(a.get('power_w',0)); qty=int(a.get('quantity',1))
        if hours>=5 and power>0:
            saving=power*(hours*.15)*qty/1000*30*float(data.get('rate_per_kwh',7))
            result.append({'appliance':a.get('name','Appliance'),'suggestion':f"Try reducing {a.get('name','this appliance')} use by about 15% where practical.",'estimated_monthly_saving_rupees':round(saving,2)})
    return jsonify(recommendations=sorted(result,key=lambda x:x['estimated_monthly_saving_rupees'],reverse=True))
if __name__=='__main__': app.run(host='127.0.0.1',port=8000,debug=False)
