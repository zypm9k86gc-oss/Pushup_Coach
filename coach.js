/* Garmin FIT detail import and transparent running-coach rules. */
(function(){
"use strict";
const finite=v=>typeof v==="number"&&Number.isFinite(v);
const n=v=>finite(v)?Math.round(v*100)/100:null;
const timestamp=v=>v instanceof Date?Math.round(v.getTime()/1000):finite(v)?v:null;
const oldKm=[7,8,6,6.5,6,9,6,7,6,10,6,8,6,6,6,10.5,6,8,5];
const changeDate="2026-12-07";
function targetFor(activity,session,saved){
 if(saved&&finite(saved.km)&&!saved.historical)return saved;
 if((saved?.historical||activity.date<changeDate)&&session.kind==="quality"){
   const spec={1:[4,240,120,330,340],2:[3,360,120,330,340]}[session.week];
   const timedSteps=spec?[{kind:"warmup",seconds:900,hrMin:98,hrMax:136},...Array.from({length:spec[0]},(_,i)=>[{kind:"work",seconds:spec[1],paceMin:spec[3],paceMax:spec[4]},...(i<spec[0]-1?[{kind:"recovery",seconds:spec[2],hrMin:98,hrMax:136}]:[])]).flat(),{kind:"cooldown",seconds:600,hrMin:98,hrMax:136}]:[];
   return {...saved,km:saved?.km??oldKm[session.week-1]??session.km,title:session.title,steps:[],timedSteps,historical:true};
 }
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

function signed(value,digits=1){
 const rounded=Number(value.toFixed(digits));
 if(rounded===0&&value!==0&&digits>0)return (value<0?"−":"+")+"< "+(10**-digits).toLocaleString("de-DE",{maximumFractionDigits:digits});
 return (rounded<0?"−":rounded>0?"+":"")+Math.abs(rounded).toLocaleString("de-DE",{minimumFractionDigits:digits===2?1:0,maximumFractionDigits:digits});
}
function paceText(s){return finite(s)&&s>0?Math.floor(Math.round(s)/60)+":"+String(Math.round(s)%60).padStart(2,"0")+"/km":"–";}
function distanceAtTime(series,t){
 if(!finite(t)||!series.length)return null;
 for(let i=0;i<series.length;i++){
   const a=series[i];if(a[0]===t&&finite(a[1]))return a[1];
   if(i===0)continue;const b=series[i-1],dt=a[0]-b[0];
   if(b[0]<t&&t<a[0]&&dt<=15&&finite(b[1])&&finite(a[1])&&a[1]>=b[1])return b[1]+(a[1]-b[1])*(t-b[0])/dt;
 }
 return null;
}
function windowStats(series,start,end){
 if(!finite(start)||!finite(end)||end<=start)return null;
 let observed=0,hrSeconds=0,hrSum=0,meters=0,moving=0,movingHr=0,movingHrSum=0,maxHr=null;
 const zones=[0,0,0,0,0,0,0],limits=[98,117,137,156,176,196];
 for(let i=1;i<series.length;i++){
   const a=series[i-1],b=series[i],dt=b[0]-a[0],overlap=Math.min(end,b[0])-Math.max(start,a[0]);
   if(!finite(dt)||dt<=0||dt>15||overlap<=0)continue;
   observed+=overlap;
   const distance=finite(a[1])&&finite(b[1])&&b[1]>=a[1]?(b[1]-a[1])*overlap/dt:null;
   const speed=distance!==null?distance/overlap:null;
   const validHR=finite(a[2])&&a[2]>0&&finite(b[2])&&b[2]>0;
   if(validHR){hrSeconds+=overlap;hrSum+=a[2]*overlap;maxHr=Math.max(maxHr??0,a[2],b[2]);let j=limits.findIndex(x=>a[2]<x);if(j<0)j=6;zones[j]+=overlap;}
   if(speed!==null&&speed>=.5&&speed<=10){meters+=distance;moving+=overlap;if(validHR){movingHr+=overlap;movingHrSum+=a[2]*overlap;}}
 }
 const duration=end-start,coverage=observed/duration,hrCoverage=hrSeconds/duration;
 const distanceA=distanceAtTime(series,start),distanceB=distanceAtTime(series,end),distance=distanceA!==null&&distanceB!==null&&distanceB>=distanceA?distanceB-distanceA:null;
 return {duration,coverage,hrCoverage,hrSeconds,avgHr:hrSeconds?hrSum/hrSeconds:null,maxHr,zones,distance,pace:coverage>=.8&&distance>0?duration*1000/distance:null,movingPace:moving>0&&meters>0?moving*1000/meters:null,movingSeconds:moving,movingHr:movingHr>0?movingHrSum/movingHr:null,movingHrCoverage:moving>0?movingHr/moving:0};
}
function detailedAnalysis(activity,target,detail){
 const series=detail?.series||[],result={zones:[],splits:[],blocks:[],metrics:[],notes:[]};
 if(series.length<2)return result;
 const start=series[0][0],end=series.at(-1)[0],all=windowStats(series,start,end);
 if(!all)return result;
 const coverage=all.hrSeconds/(finite(activity.durationSeconds)&&activity.durationSeconds>0?Math.max(end-start,activity.durationSeconds):end-start);
 if(all.hrSeconds>0){
   result.zones=all.zones.map((seconds,i)=>({name:["Unter Z1","Zone 1","Zone 2","Zone 3","Zone 4","Zone 5","Über Z5"][i],range:["< 98","98–116","117–136","137–155","156–175","176–195","≥ 196"][i],seconds,share:seconds/all.hrSeconds}));
   result.metrics.push({label:"Auswertbare HF-Messzeit",value:Math.round(coverage*100)+" % · "+paceText(all.hrSeconds).replace("/km"," min"),note:"Anteile beziehen sich auf gültige Messintervalle, nicht pauschal auf die Garmin-Timerzeit."});
 }
 if(all.movingPace!==null)result.metrics.push({label:"Pace in Bewegung (Schätzung)",value:paceText(all.movingPace),note:"Aus Distanzzuwachs bei ≥ 0,5 m/s, nur gültige Messintervalle; nicht Garmin Moving Time."});
 const dist=series.at(-1)[1];
 if(finite(dist)&&dist>=1000){
   for(let i=0;i<Math.min(100,Math.floor(dist/1000));i++){
     const a=timeAtDistance(series,i*1000),b=timeAtDistance(series,(i+1)*1000),m=windowStats(series,a,b);
     result.splits.push({km:i+1,pace:m?.pace??null,avgHr:m&&m.hrCoverage>=.7?m.avgHr:null,coverage:m?.coverage??0});
   }
   const valid=result.splits.filter(s=>finite(s.pace));
   if(valid.length){const fast=valid.reduce((a,b)=>a.pace<b.pace?a:b),slow=valid.reduce((a,b)=>a.pace>b.pace?a:b);result.metrics.push({label:"Schnellster / langsamster voller Kilometer",value:paceText(fast.pace)+" / "+paceText(slow.pace),note:"km "+fast.km+" / km "+slow.km+" · verstrichene Zeit inkl. Pausen"});}
 }
 const midpoint=(start+end)/2,first=windowStats(series,start,midpoint),second=windowStats(series,midpoint,end);
 if(first&&second){
   if(first.movingPace!==null&&second.movingPace!==null&&first.coverage>=.8&&second.coverage>=.8)result.metrics.push({label:"Pace 1. / 2. Zeithälfte (in Bewegung)",value:paceText(first.movingPace)+" / "+paceText(second.movingPace),note:"Veränderung "+signed(second.movingPace-first.movingPace,0)+" s/km; unterschiedliches Trainingsprofil berücksichtigen."});
   if(first.hrCoverage>=.7&&second.hrCoverage>=.7)result.metrics.push({label:"Ø HF 1. / 2. Zeithälfte",value:Math.round(first.avgHr)+" / "+Math.round(second.avgHr)+" bpm",note:"Differenz "+signed(second.avgHr-first.avgHr,0)+" bpm; kein isolierter Nachweis einer Pulsdrift."});
   const steady=target?.steps?.length===1&&target.steps[0].kind==="easy"&&target.steps[0].hrMin===117;
   if(steady&&end-start>=1800&&first.coverage>=.9&&second.coverage>=.9&&first.movingHrCoverage>=.9&&second.movingHrCoverage>=.9&&first.movingSeconds>=.9*first.duration&&second.movingSeconds>=.9*second.duration&&first.movingHr>0&&second.movingHr>0&&first.movingPace>0&&second.movingPace>0&&Math.abs(second.movingPace/first.movingPace-1)<=.05){
     const ef1=1000/first.movingPace/first.movingHr,ef2=1000/second.movingPace/second.movingHr;
     result.metrics.push({label:"Aerobe Entkopplung (Schätzung)",value:signed((1-ef2/ef1)*100,1)+" %",note:"Nur gleichmäßig geplante Zone-2-Läufe mit vergleichbarer Pace; Strecke, Wärme und Ermüdung können den Wert beeinflussen."});
   }else result.notes.push("Pulsdrift/Entkopplung wird nur bei ausreichend langen, gleichmäßigen Zone-2-Läufen mit guter Messabdeckung berechnet; bei Intervallen nicht aussagekräftig.");
 }
 const timed=target?.timedSteps||[],steps=timed.length?timed:target?.steps||[];let offset=0;
 steps.forEach((s,i)=>{
   const a=offset;offset+=timed.length?s.seconds:s.km*1000;
   const t1=timed.length?start+a:timeAtDistance(series,a),t2=timed.length?start+offset:timeAtDistance(series,offset);
   const m=windowStats(series,t1,t2);
   const observed=m&&t2<=end&&m.coverage>=.8?m:null;
   let zone=null;
   if(observed&&s.hrMin&&s.hrMax&&observed.hrCoverage>=.7){
     let inside=0;
     for(let j=1;j<series.length;j++){const p=series[j-1],q=series[j],dt=q[0]-p[0],overlap=Math.min(t2,q[0])-Math.max(t1,p[0]);if(dt>0&&dt<=15&&overlap>0&&finite(p[2])&&p[2]>=s.hrMin&&p[2]<=s.hrMax&&finite(q[2])&&q[2]>0)inside+=overlap;}
     zone=inside/observed.hrSeconds;
   }
   result.blocks.push({index:i+1,kind:s.kind,km:s.km??null,seconds:s.seconds??null,paceMin:s.paceMin??null,paceMax:s.paceMax??null,hrMin:s.hrMin??null,hrMax:s.hrMax??null,pace:observed?.pace??null,avgHr:observed&&observed.hrCoverage>=.7?observed.avgHr:null,maxHr:observed&&observed.hrCoverage>=.7?observed.maxHr:null,zone, distance:observed?.distance??null});
 });
 if(result.blocks.length)result.notes.push(timed.length?"Historische Soll-Zeitfenster ab erstem Messpunkt, inklusive Pausen; tatsächliche Intervallstarts können abweichen.":"Soll-Streckenfenster aus kumulierter Distanz und verstrichener Zeit, inklusive Pausen; keine bestätigten Workout-Schrittgrenzen.");
 return result;
}

function analyze(activity,target,detail,feedback={}){
 const lines=[],segments=[];let caution=false,missing=false;
 if(target&&finite(activity.distanceKm)&&target.km>0){const diff=100*(activity.distanceKm-target.km)/target.km;lines.push({label:"Gesamtdistanz",goal:target.km.toLocaleString("de-DE")+" km",actual:activity.distanceKm.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})+" km ("+signed(diff,2)+" % · "+signed((activity.distanceKm-target.km)*1000,0)+" m)",status:Math.abs(diff)<=5?"ok":"check"});if(Math.abs(diff)>5)caution=true;}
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
 const detailed=detailedAnalysis(activity,target,detail);
 const pain=feedback.pain||"",rpe=feedback.rpe;
 let message;
 if(pain==="strong"||pain==="light")message="Bei Beschwerden keinen zusätzlichen Temporeiz setzen. Belastung reduzieren oder pausieren; bei anhaltenden, starken oder zunehmenden Beschwerden medizinisch abklären.";
 else if(finite(rpe)&&rpe>=8)message="Die subjektive Belastung war hoch. Regeneration priorisieren und das nächste Training nicht verschärfen.";
 else if(!target)message="Ordne den Lauf zuerst einer geplanten Einheit zu, damit ein Soll-Ist-Abgleich möglich ist.";
 else if(caution)message="Die Messwerte weichen vom Soll ab. Prüfe Strecke, Wetter, Pausen und Tagesform. Beim nächsten Lauf die geplante Intensität einhalten, nicht automatisch steigern.";
 else if(missing)message="Die vorhandenen Werte erlauben nur eine Teilbewertung. Keine Tempoerhöhung allein aus Durchschnittswerten ableiten.";
 else message="Die ausgewerteten Vorgaben wurden gut getroffen. Behalte den geplanten Trainingsreiz bei; kein zusätzlicher Umfang erforderlich.";
 return {lines,segments,caution,missing,message,detailed};
}
window.SuperPaulCoach={decodeFit,targetFor,zoneStats,timeAtDistance,analyze,detailedAnalysis,paceText,signed,windowStats};
})();