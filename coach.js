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
// A lap's displayed pace is the same value used for the interval comparison.
function lapPace(l){return finite(l?.avgSpeed)&&l.avgSpeed>0?1000/l.avgSpeed:finite(l?.timerSeconds)&&l.timerSeconds>0&&finite(l?.distanceMeters)&&l.distanceMeters>0?1000*l.timerSeconds/l.distanceMeters:null;}
function sectionDistance(m){return !finite(m)||m<0?"–":m<1000?Math.round(m).toLocaleString("de-DE")+" m":(m/1000).toLocaleString("de-DE",{maximumFractionDigits:3})+" km";}
function lapRef(numbers){return !numbers?.length?"":(numbers.length===1?"Runde ":"Runden ")+numbers[0]+(numbers.length===1?"":"–"+numbers.at(-1));}
function targetSteps(target){return target?.timedSteps?.length?target.timedSteps:target?.steps||[];}
const nonnegative=v=>finite(v)&&v>=0;
const total=(laps,field)=>laps.every(l=>nonnegative(l[field]))?laps.reduce((sum,l)=>sum+l[field],0):null;
function groupLaps(laps,first,last){
 const group=laps.slice(first,last),distance=total(group,"distanceMeters"),timer=total(group,"timerSeconds");
 return {first,last,lapNumbers:Array.from({length:last-first},(_,i)=>first+i+1),distance,timer,
   pace:group.length===1?lapPace(group[0]):timer>0&&distance>0?1000*timer/distance:null,
   avgHr:group.length===1?(finite(group[0].avgHr)&&group[0].avgHr>0?group[0].avgHr:null):timer>0&&group.every(l=>finite(l.avgHr)&&l.avgHr>0&&nonnegative(l.timerSeconds))?group.reduce((sum,l)=>sum+l.avgHr*l.timerSeconds,0)/timer:null,
   maxHr:group.every(l=>finite(l.maxHr)&&l.maxHr>0)?Math.max(...group.map(l=>l.maxHr)):null};
}
function roleOfLap(l){
 const key=String(l?.intensity||"").toLowerCase();
 return ({warmup:"warmup",cooldown:"cooldown",rest:"recovery",recovery:"recovery",active:"work"})[key]||null;
}
function contiguousGroups(laps,key){
 const groups=[];
 for(let i=0;i<laps.length;i++){
   const value=key(laps[i]);if(value===null||value===undefined)return null;
   if(groups.length&&groups.at(-1).value===value)groups.at(-1).last=i+1;
   else groups.push({value,first:i,last:i+1});
 }
 return groups;
}
function lapRoleFits(l,step){const role=roleOfLap(l);return !role||role===step.kind||(role==="work"&&["test","race","stride","easy"].includes(step.kind));}
function compatibleGroup(g,s){
 const planned=finite(s.seconds)&&s.seconds>0?s.seconds:finite(s.km)&&s.km>0?s.km*1000:null;
 const actual=finite(s.seconds)&&s.seconds>0?g.timer:g.distance;
 if(!planned||!finite(actual)||actual<=0)return false;
 const edge=s.kind==="warmup"||s.kind==="cooldown";
 // Wide bounds allow real deviations. They are not the criteria for pace success.
 return actual/planned>=(edge ? .30 : .55)&&actual/planned<=(edge ? 2 : 1.65);
}
function mapLaps(target,detail){
 const steps=targetSteps(target),laps=detail?.laps||[];
 const missing={source:"unmatched",groups:[],note:"Keine eindeutige Zuordnung der Originalrunden zum Trainingsplan. Daher keine geschätzte Ist-Pace für einzelne Intervalle; die Originalrunden bleiben sichtbar."};
 if(!steps.length)return {source:"none",groups:[],note:""};
 if(!laps.length||laps.length>200||laps.some(l=>!l||typeof l!=="object"))return {...missing,note:"Keine auswertbaren Originalrunden für die Abschnittszuordnung."};
 // Preserve recorded order, never sort by speed. Reject clearly disordered laps.
 for(let i=1;i<laps.length;i++)if(finite(laps[i-1].startSeconds)&&finite(laps[i].startSeconds)&&laps[i].startSeconds<laps[i-1].startSeconds)return missing;
 if(steps.length===1){
   return {source:"whole-run",groups:[groupLaps(laps,0,laps.length)],note:"Ein durchgehender Soll-Abschnitt: Ist-Werte aus allen aufgezeichneten Garmin-Runden zusammen (Timerzeit und tatsächliche Distanz)."};
 }
 // A complete, sequential FIT workout-step index mapping is stronger than a guess.
 const indexed=contiguousGroups(laps,l=>Number.isInteger(l.workoutStepIndex)&&l.workoutStepIndex>=0?l.workoutStepIndex:null);
 if(indexed?.length===steps.length&&indexed.every((g,i)=>g.value===i&&laps.slice(g.first,g.last).every(l=>lapRoleFits(l,steps[i])))){
   return {source:"fit-step",groups:indexed.map(g=>groupLaps(laps,g.first,g.last)),note:"Zuordnung über die im FIT gespeicherten Workout-Schritt-IDs. Pace und HF stammen aus den Originalrunden."};
 }
 const byRole=contiguousGroups(laps,roleOfLap);
 if(byRole?.length===steps.length&&byRole.every((g,i)=>laps.slice(g.first,g.last).every(l=>lapRoleFits(l,steps[i])))){
   return {source:"fit-role",groups:byRole.map(g=>groupLaps(laps,g.first,g.last)),note:"Zuordnung über die im FIT gespeicherten Abschnittsarten. Pace und HF stammen aus den Originalrunden."};
 }
 // Without step metadata, only infer a complete alternating interval sequence
 // if exactly one chronological partition fits the lap structure. Never match by
 // being close to the target pace or select the fastest available rounds.
 const middle=steps.slice(1,-1);
 if(steps[0].kind!=="warmup"||steps.at(-1).kind!=="cooldown"||middle.length<3||middle.length%2!==1||!middle.every((s,i)=>s.kind===(i%2===0?"work":"recovery"))||laps.length<steps.length)return missing;
 let explored=0,overflow=false;const solutions=[];
 function search(si,first,groups){
   if(++explored>12000){overflow=true;return;}
   if(solutions.length>1||overflow)return;
   if(si===steps.length){if(first===laps.length)solutions.push(groups);return;}
   const remain=steps.length-si-1,max=si===steps.length-1?laps.length:laps.length-remain;
   const min=si===steps.length-1?laps.length:first+1;
   for(let last=min;last<=max;last++){
     const g=groupLaps(laps,first,last);
     if(!compatibleGroup(g,steps[si])||!laps.slice(first,last).every(l=>lapRoleFits(l,steps[si])))continue;
     search(si+1,last,[...groups,g]);if(solutions.length>1||overflow)return;
   }
 }
 search(0,0,[]);
 if(overflow||solutions.length!==1)return missing;
 const groups=solutions[0],inner=groups.slice(1,-1);
 // Ordinary kilometre/mile autolaps alone are not evidence of actual interval starts.
 const boundaryEvidence=inner.filter(g=>{
   const l=laps[g.last-1],d=l.distanceMeters;
   return roleOfLap(l)!==null||(finite(d)&&d>0&&Math.abs(d-1000)>50&&Math.abs(d-1609.344)>80);
 }).length;
 if(boundaryEvidence<Math.ceil(inner.length/2))return missing;
 // Sanity check on the uniquely matched sequence, not used to choose rounds.
 let comparisons=0,contrasts=0;
 for(let i=1;i<groups.length-1;i+=2){
   for(const neighbor of [i-1,i+1]){
     const a=groups[i].pace,b=groups[neighbor].pace;
     if(a>0&&b>0){comparisons++;if(b-a>=Math.max(8,a*.03))contrasts++;}
   }
 }
 if(comparisons<2||contrasts/comparisons<.7)return missing;
 return {source:"lap-pattern",groups,note:"Automatische Zuordnung anhand der aufgezeichneten Rundenfolge (keine Workout-Schritt-ID). Ist-Pace und HF aus den Originalrunden, nicht aus Soll-Distanzfenstern."};
}
function lapZoneShare(series,laps,g,step){
 if(!g||!step.hrMin||!step.hrMax||series.length<2)return null;
 let observed=0,inside=0,expected=0;
 for(const l of laps.slice(g.first,g.last)){
   if(!finite(l.startSeconds)||!finite(l.elapsedSeconds)||l.elapsedSeconds<=0||!finite(l.timerSeconds)||Math.abs(l.elapsedSeconds-l.timerSeconds)>2)return null;
   const a=l.startSeconds,b=a+l.elapsedSeconds;expected+=l.timerSeconds;
   for(let j=1;j<series.length;j++){
     const p=series[j-1],q=series[j],dt=q[0]-p[0],overlap=Math.min(b,q[0])-Math.max(a,p[0]);
     if(dt<=0||dt>15||overlap<=0||!finite(p[2])||p[2]<=0||!finite(q[2])||q[2]<=0)continue;
     observed+=overlap;if(p[2]>=step.hrMin&&p[2]<=step.hrMax)inside+=overlap;
   }
 }
 return expected>0&&observed/expected>=.7?inside/observed:null;
}
function sectionAnalysis(target,detail){
 const steps=targetSteps(target),mapping=mapLaps(target,detail),series=detail?.series||[],laps=detail?.laps||[];
 return {source:mapping.source,note:mapping.note,blocks:steps.map((s,i)=>{
   const g=mapping.groups[i];
   return {index:i+1,kind:s.kind,km:s.km??null,seconds:s.seconds??null,paceMin:s.paceMin??null,paceMax:s.paceMax??null,hrMin:s.hrMin??null,hrMax:s.hrMax??null,pace:g?.pace??null,avgHr:g?.avgHr??null,maxHr:g?.maxHr??null,zone:lapZoneShare(series,laps,g,s),distance:g?.distance??null,timer:g?.timer??null,lapNumbers:g?.lapNumbers||[],source:mapping.source};
 })};
}
function detailedAnalysis(activity,target,detail){
 const series=detail?.series||[],sections=sectionAnalysis(target,detail),result={zones:[],splits:[],blocks:sections.blocks,blockSource:sections.source,blockNote:sections.note,metrics:[],notes:[]};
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

 return result;
}

function analyze(activity,target,detail,feedback={}){
 const lines=[],segments=[],detailed=detailedAnalysis(activity,target,detail);let caution=false,missing=false;
 if(target&&finite(activity.distanceKm)&&target.km>0){const diff=100*(activity.distanceKm-target.km)/target.km;lines.push({label:"Gesamtdistanz",goal:target.km.toLocaleString("de-DE")+" km",actual:activity.distanceKm.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})+" km ("+signed(diff,2)+" % · "+signed((activity.distanceKm-target.km)*1000,0)+" m)",status:Math.abs(diff)<=5?"ok":"check"});if(Math.abs(diff)>5)caution=true;}
 else if(target)missing=true;
 const series=detail?.series||[],steps=targetSteps(target);
 if(steps.length===1&&steps[0].hrMin&&steps[0].hrMax){
   const s=steps[0],z=zoneStats(series,s.hrMin,s.hrMax),coverage=z.observed/(activity.durationSeconds||Infinity);
   if(z.share!==null&&coverage>=.7){lines.push({label:"Zeit im Zielpuls (Messintervalle)",goal:s.hrMin+"–"+s.hrMax+" bpm · überwiegend",actual:Math.round(100*z.share)+" %",status:z.share>=.8?"ok":"check"});if(z.share<.8)caution=true;}
   else{missing=true;lines.push({label:"Durchschnittspuls",goal:s.hrMin+"–"+s.hrMax+" bpm",actual:finite(activity.avgHr)?Math.round(activity.avgHr)+" bpm · Zonenzeit nicht belegbar":"Nicht erfasst",status:"info"});if(finite(activity.avgHr)&&activity.avgHr>s.hrMax)caution=true;}
 }else if(steps.length>1){
   detailed.blocks.filter(s=>s.kind==="work"&&finite(s.paceMin)&&finite(s.paceMax)).forEach(s=>{
     const pace=s.pace,ok=pace!==null&&pace>=s.paceMin-5&&pace<=s.paceMax+5;
     if(pace===null)missing=true;else if(!ok)caution=true;
     segments.push({index:s.index,km:s.km,seconds:s.seconds,goalMin:s.paceMin,goalMax:s.paceMax,pace,distance:s.distance,timer:s.timer,avgHr:s.avgHr,lapNumbers:s.lapNumbers,source:s.source,status:pace===null?"info":ok?"ok":"check"});
   });
   if(detailed.blockSource==="unmatched"||!series.length)missing=true;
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
 return {lines,segments,caution,missing,message,detailed};
}
window.SuperPaulCoach={decodeFit,targetFor,zoneStats,timeAtDistance,analyze,detailedAnalysis,paceText,signed,windowStats,lapPace,sectionDistance,lapRef,mapLaps};
})();