/* Garmin FIT detail import and transparent running-coach rules. */
(function(){
"use strict";
const finite=v=>typeof v==="number"&&Number.isFinite(v);
const n=v=>finite(v)?Math.round(v*100)/100:null;
const timestamp=v=>v instanceof Date?Math.round(v.getTime()/1000):finite(v)?v:null;
const oldKm=[7,8,6,6.5,6,9,6,7,6,10,6,8,6,6,6,10.5,6,8,5];
const changeDate="2026-12-07";
function targetFor(activity,session,saved){
 if(saved&&finite(saved.km))return saved;
 if(activity.date<changeDate&&session.kind==="quality")return {km:oldKm[session.week-1]??session.km,title:session.title,steps:[],historical:true};
 return {km:session.km,title:session.title,steps:session.steps||[],historical:false};
}
async function decodeFit(bytes){
 const {Decoder,Stream}=await import("https://cdn.jsdelivr.net/npm/@garmin/fitsdk@21.217.0/+esm");
 let fit=bytes;
 if(bytes[0]===80&&bytes[1]===75){
   const {default:JSZip}=await import("https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm");
   const archive=await JSZip.loadAsync(bytes);
   const names=Object.keys(archive.files).filter(name=>/\.fit$/i.test(name)&&!archive.files[name].dir);
   if(names.length!==1)throw Error("Erwartet wird genau eine FIT-Aktivitätsdatei.");
   fit=await archive.files[names[0]].async("uint8array");
 }
 if(fit.byteLength>20000000)throw Error("FIT-Datei zu groß.");
 const decoder=new Decoder(Stream.fromByteArray(fit));
 if(!decoder.isFIT()||!decoder.checkIntegrity())throw Error("FIT-Datei beschädigt oder ungültig.");
 const {messages,errors}=decoder.read();
 if(errors.length)throw Error("FIT-Datei nicht vollständig lesbar.");
 const records=messages.recordMesgs||[],first=records.map(r=>timestamp(r.timestamp)).find(t=>t!==null);
 const series=records.map(r=>{const t=timestamp(r.timestamp);return t===null||first===undefined?null:[t-first,n(r.distance),n(r.heartRate),n(r.enhancedSpeed??r.speed),n(r.cadence),n(r.enhancedAltitude??r.altitude)];}).filter(Boolean).sort((a,b)=>a[0]-b[0]);
 const laps=(messages.lapMesgs||[]).map(l=>({startSeconds:timestamp(l.startTime)!==null&&first!==undefined?timestamp(l.startTime)-first:null,distanceMeters:n(l.totalDistance),timerSeconds:n(l.totalTimerTime),elapsedSeconds:n(l.totalElapsedTime),avgHr:n(l.avgHeartRate),maxHr:n(l.maxHeartRate),avgSpeed:n(l.enhancedAvgSpeed??l.avgSpeed),cadenceRaw:n(l.avgCadence),intensity:typeof l.intensity==="string"?l.intensity:null,workoutStepIndex:n(l.wktStepIndex)}));
 if(!series.length&&!laps.length)throw Error("Keine Runden oder Messpunkte in der Datei.");
 const out={version:1,columns:["elapsedSeconds","distanceMeters","heartRateBpm","speedMps","cadenceRaw","altitudeMeters"],series,laps};
 if(JSON.stringify(out).length>1500000)throw Error("Messreihe überschreitet das Speicherlimit.");
 return out;
}
function zoneStats(series,min,max){
 let inside=0,observed=0;
 for(let i=1;i<series.length;i++){const a=series[i-1],b=series[i],dt=b[0]-a[0];if(dt<=0||dt>15||!finite(a[2])||a[2]<=0||!finite(b[2])||b[2]<=0)continue;observed+=dt;if(a[2]>=min&&a[2]<=max)inside+=dt;}
 return {inside,observed,share:observed>0?inside/observed:null};
}
function timeAtDistance(series,meters){
 if(!finite(meters)||!series.length||!finite(series[0][1])||series[0][1]>30||series[0][1]<0)return null;
 if(meters===0)return series[0][0];
 for(let i=1;i<series.length;i++){const a=series[i-1],b=series[i];if(!finite(a[1])||!finite(b[1])||b[1]<=a[1]||a[1]>meters||b[1]<meters)continue;const dt=b[0]-a[0];if(dt<=0||dt>15)return null;return a[0]+dt*(meters-a[1])/(b[1]-a[1]);}
 return null;
}
function analyze(activity,target,detail,feedback={}){
 const lines=[],segments=[];let caution=false,missing=false;
 if(target&&finite(activity.distanceKm)&&target.km>0){const diff=100*(activity.distanceKm-target.km)/target.km;lines.push({label:"Gesamtdistanz",goal:target.km.toLocaleString("de-DE")+" km",actual:activity.distanceKm.toFixed(2)+" km ("+(diff>=0?"+":"")+Math.round(diff)+" %)",status:Math.abs(diff)<=5?"ok":"check"});if(Math.abs(diff)>5)caution=true;}
 else if(target)missing=true;
 const series=detail?.series||[],steps=target?.steps||[];
 if(steps.length===1&&steps[0].hrMin&&steps[0].hrMax){
   const s=steps[0],z=zoneStats(series,s.hrMin,s.hrMax),coverage=z.observed/(activity.durationSeconds||Infinity);
   if(z.share!==null&&coverage>=.7){lines.push({label:"Zeit im Zielpuls (Messintervalle)",goal:s.hrMin+"–"+s.hrMax+" bpm · überwiegend",actual:Math.round(100*z.share)+" %",status:z.share>=.8?"ok":"check"});if(z.share<.8)caution=true;}
   else{missing=true;lines.push({label:"Durchschnittspuls",goal:s.hrMin+"–"+s.hrMax+" bpm",actual:finite(activity.avgHr)?Math.round(activity.avgHr)+" bpm · Zonenzeit nicht belegbar":"Nicht erfasst",status:"info"});if(finite(activity.avgHr)&&activity.avgHr>s.hrMax)caution=true;}
 }else if(steps.length>1){
   let distance=0;
   steps.forEach((s,i)=>{const a=distance;distance+=1000*s.km;const t1=timeAtDistance(series,a),t2=timeAtDistance(series,distance),pace=t1!==null&&t2!==null&&t2>t1?(t2-t1)/s.km:null;if(s.kind==="work"){
     const ok=pace!==null&&pace>=s.paceMin-5&&pace<=s.paceMax+5;
     if(pace===null)missing=true;else if(!ok)caution=true;
     segments.push({index:i+1,km:s.km,goalMin:s.paceMin,goalMax:s.paceMax,pace,status:pace===null?"info":ok?"ok":"check"});
   }});
   if(!series.length)missing=true;
   if(steps.some(s=>s.kind==="test"))missing=true;
 }else if(target?.historical)missing=true;
 const pain=feedback.pain||"",rpe=feedback.rpe;
 let message;
 if(pain==="strong"||pain==="light")message="Bei Beschwerden keinen zusätzlichen Temporeiz setzen. Belastung reduzieren oder pausieren; bei anhaltenden, starken oder zunehmenden Beschwerden medizinisch abklären.";
 else if(finite(rpe)&&rpe>=8)message="Die subjektive Belastung war hoch. Regeneration priorisieren und das nächste Training nicht verschärfen.";
 else if(!target)message="Ordne den Lauf zuerst einer geplanten Einheit zu, damit ein Soll-Ist-Abgleich möglich ist.";
 else if(caution)message="Die Messwerte weichen vom Soll ab. Prüfe Strecke, Wetter, Pausen und Tagesform. Beim nächsten Lauf die geplante Intensität einhalten, nicht automatisch steigern.";
 else if(missing)message="Die vorhandenen Werte erlauben nur eine Teilbewertung. Keine Tempoerhöhung allein aus Durchschnittswerten ableiten.";
 else message="Die ausgewerteten Vorgaben wurden gut getroffen. Behalte den geplanten Trainingsreiz bei; kein zusätzlicher Umfang erforderlich.";
 return {lines,segments,caution,missing,message};
}
window.SuperPaulCoach={decodeFit,targetFor,zoneStats,timeAtDistance,analyze};
})();