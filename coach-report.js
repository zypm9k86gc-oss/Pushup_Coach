/* Super Paul: local, user-controlled coaching report. No AI API. */
(function(){
"use strict";
const finite=v=>typeof v==="number"&&Number.isFinite(v);
const fmt=(v,d=1)=>finite(v)?v.toLocaleString("de-DE",{maximumFractionDigits:d}):"nicht erfasst";
const km=v=>finite(v)?fmt(v,2)+" km":"nicht erfasst";
const sec=v=>finite(v)&&v>=0?Math.floor(Math.round(v)/60)+":"+String(Math.round(v)%60).padStart(2,"0"):"nicht erfasst";
const pace=v=>finite(v)&&v>0?sec(v)+" min/km":"nicht erfasst";
const hr=v=>finite(v)&&v>0?Math.round(v)+" bpm":"nicht erfasst";
const between=(d,a,b)=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>=a&&d<=b;
const clean=v=>String(v??"").replace(/[\r\n\t]+/g," ").slice(0,160);
function zoneSummary(detail,duration){
 const series=detail?.series||[],z=SuperPaulCoach.zoneStats(series,117,136);
 const coverage=finite(duration)&&duration>0?Math.min(1,z.observed/duration):null;
 if(!z.observed)return "HF-Zonenzeit nicht belegbar";
 return "Zone 2 (117–136 bpm): "+Math.round(z.share*100)+" % der auswertbaren HF-Messzeit ("+sec(z.observed)+" min; "+(coverage===null?"Abdeckung unbekannt":Math.round(coverage*100)+" % der Aktivitätsdauer")+")"+(coverage===null||coverage<.7?" · eingeschränkte Aussagekraft":"");
}
function volume(activities,start,end){
 const list=activities.filter(a=>between(a.date,start,end));
 const measured=list.filter(a=>finite(a.distanceKm)&&a.distanceKm>=0);
 return {count:list.length,measured:measured.length,km:measured.reduce((sum,a)=>sum+a.distanceKm,0)};
}
function reportText(ctx){
 const {today,start,days,activities,runs,strength,benchmarks,daysActual,details,detailState,actions,nextRuns,nextStrength}=ctx;
 const lines=["SUPER PAUL – TRAININGSBERICHT FÜR CHATGPT","Zeitraum: "+start+" bis "+today+" (inklusive, "+days+" Tage)","Ziel: Schliersee-Halbmarathon am 08.05.2027 in 1:40 h (ca. 4:44 min/km). Kraftziel: 356 Liegestütze/Tag und 3:00 min Plank bis 31.12.2026. Ab Januar 100 Liegestütze täglich, dynamischer Rumpf und wechselnde Kraftübungen.","Aktuell hinterlegte HF-Zonen: Z1 98–116, Z2 117–136, Z3 137–155, Z4 156–175, Z5 176–195 bpm (HFmax 195; nicht als medizinisch validiert voraussetzen).","Datenbasis: lokale App-Daten und bereits importierte Garmin-Daten. Keine automatische KI-Übertragung. Fehlende Werte sind keine Nullwerte. "+detailState,"","1. LAUFUMFANG (nur importierte Garmin-Aktivitäten)"];
 for(let offset=0;offset<days;offset+=7){
   const b=addDateKey(today,-offset),a=addDateKey(b,-6),v=volume(activities,a,b);
   lines.push(a+" bis "+b+": "+v.count+" importierte Läufe; "+(v.measured?km(v.km):"keine gemessene Distanz")+(v.measured<v.count?" ("+v.measured+"/"+v.count+" mit Distanz)":"")+".");
 }
 lines.push("Hinweis: Manuell markierte Läufe sind im Planstatus enthalten, nicht nochmals zum Garmin-Umfang addiert. Ohne vollständigen Import ist der Gesamtumfang unbekannt.","","2. SOLL-IST JE GEPLANTER EINHEIT");
 if(!runs.length)lines.push("Keine geplanten Läufe im Berichtszeitraum.");
 runs.forEach(r=>{
   const a=r.activity,d=a?details.get(a.id):null;
   lines.push(r.scheduledDate+" | "+clean(r.title)+" | "+r.status+" | Soll: "+km(r.target.km)+(r.moved?" (ursprünglich "+r.date+")":"")+(r.optional?" · optional":""));
   if(r.target.steps?.length){
     lines.push("  Soll-Abschnitte: "+r.target.steps.map(s=>({warmup:"Einlaufen",cooldown:"Auslaufen",easy:"locker",work:"Intervall",recovery:"Trabpause",test:"Test",stride:"Steigerung",race:"Wettkampf"}[s.kind]||s.kind)+" "+km(s.km)+(finite(s.paceMin)?" @ "+sec(s.paceMin)+"–"+sec(s.paceMax)+" min/km":finite(s.hrMin)?" @ "+s.hrMin+"–"+s.hrMax+" bpm":"")).join("; "));
   }else if(r.target.historical)lines.push("  Historischer zeitbasierter Plan: "+(r.target.timedSteps?.length?r.target.timedSteps.map(s=>s.kind+" "+sec(s.seconds)+" min"+(s.paceMin?" @ "+pace(s.paceMin)+"–"+pace(s.paceMax):s.hrMin?" @ "+s.hrMin+"–"+s.hrMax+" bpm":"")).join("; "):"nur ursprüngliche Soll-Distanz verfügbar.") );
   if(!a){lines.push("  Ist: "+(r.done?"manuell als erledigt markiert; erfasste Distanz "+km(r.manualKm)+" (nicht als Garmin-Messung verifiziert)":"kein verknüpfter Garmin-Lauf")+".");}
   else{
     lines.push("  Ist ("+a.date+"): "+km(a.distanceKm)+"; Dauer "+sec(a.durationSeconds)+" min; Ø Pace "+pace(a.paceSeconds)+"; Ø/Max HF "+hr(a.avgHr)+" / "+hr(a.maxHr)+"; Höhengewinn "+(finite(a.elevationGain)?fmt(a.elevationGain,0)+" m":"nicht erfasst")+".");
     if(d){
       lines.push("  "+zoneSummary(d,a.durationSeconds)+"; "+d.series.length+" Messpunkte, "+d.laps.length+" Originalrunden.");
       if(d.laps.length){lines.push("  Originalrunden (Distanz | Timerzeit min:sec | Ø Pace | Ø HF):");d.laps.slice(0,40).forEach((l,i)=>lines.push("    "+(i+1)+": "+SuperPaulCoach.sectionDistance(l.distanceMeters)+" | "+sec(l.timerSeconds)+" | "+pace(SuperPaulCoach.lapPace(l))+" | "+hr(l.avgHr)+(l.intensity?" | "+clean(l.intensity):"")));if(d.laps.length>40)lines.push("    Weitere "+(d.laps.length-40)+" Runden für Kompaktheit ausgelassen.");}
     }else lines.push("  Runden/Messreihen: nicht verfügbar oder nicht geladen; keine Intervall- oder Pulsdriftannahmen treffen.");
     const result=SuperPaulCoach.analyze(a,r.target,d,r.feedback);
     result.lines.forEach(x=>lines.push("  Abgleich "+x.label+": Soll "+x.goal+" | Ist "+x.actual));
     if(result.segments.length)lines.push("  Abschnittszuordnung: "+result.detailed.blockNote);
     result.segments.forEach((x,i)=>lines.push("  Intervall "+(i+1)+(x.lapNumbers.length?" ("+SuperPaulCoach.lapRef(x.lapNumbers)+")":"")+": Soll "+(finite(x.seconds)?sec(x.seconds)+" min":SuperPaulCoach.sectionDistance(finite(x.km)?x.km*1000:null))+" @ "+sec(x.goalMin)+"–"+sec(x.goalMax)+" min/km | Ist "+(x.lapNumbers.length?SuperPaulCoach.sectionDistance(x.distance)+" @ "+pace(x.pace)+"; Ø HF "+hr(x.avgHr):"nicht eindeutig zugeordnet")));
     if(d&&result.detailed){
       const x=result.detailed;
       x.metrics.forEach(m=>lines.push("  "+m.label+": "+m.value+" ("+m.note+")"));
       if(x.zones.length)lines.push("  HF-Zonen (gültige Messintervalle): "+x.zones.map(z=>z.name+" "+Math.round(z.share*100)+" %").join("; "));
       if(x.blocks.length&&!result.segments.length)lines.push("  Abschnittszuordnung: "+x.blockNote);
       x.blocks.forEach(b=>lines.push("  Soll-Abschnitt "+b.index+" "+b.kind+(b.lapNumbers.length?" ("+SuperPaulCoach.lapRef(b.lapNumbers)+")":"")+": Ist "+(b.lapNumbers.length?SuperPaulCoach.sectionDistance(b.distance)+" @ "+pace(b.pace)+"; Ø HF "+hr(b.avgHr)+"; Max HF "+hr(b.maxHr)+(b.zone!==null?"; "+Math.round(b.zone*100)+" % HF-Ziel (Messreihe)":""):"nicht eindeutig zugeordnet")));
       if(x.splits.length)lines.push("  Kilometer-Splits (verstrichene Zeit): "+x.splits.map(s=>"km "+s.km+" "+pace(s.pace)+" / "+hr(s.avgHr)).join("; "));
       x.notes.forEach(n=>lines.push("  Hinweis: "+n));
     }
     lines.push("  Regelcoach: "+result.message);
   }
   const f=r.feedback||{};lines.push("  Dehnen: "+r.stretch.count+"/"+r.stretch.total+" Übungen "+(r.stretch.complete?"erledigt":"erfasst")+". RPE: "+(finite(f.rpe)?f.rpe+"/10":"nicht erfasst")+"; Beschwerden: "+({none:"keine",light:"leicht",strong:"deutlich"}[f.pain]||"nicht erfasst")+".");
 });
 const linkedIds=new Set(runs.map(r=>r.activity?.id).filter(Boolean));
 const extra=activities.filter(a=>!linkedIds.has(a.id));
 if(extra.length){lines.push("","3. WEITERE GARMIN-LÄUFE (keiner Einheit dieses Berichts zugeordnet)");extra.forEach(a=>{const f=a.feedback||{},d=details.get(a.id);lines.push(a.date+": "+km(a.distanceKm)+"; "+sec(a.durationSeconds)+" min; Ø Pace "+pace(a.paceSeconds)+"; Ø/Max HF "+hr(a.avgHr)+" / "+hr(a.maxHr)+"; RPE "+(finite(f.rpe)?f.rpe+"/10":"nicht erfasst")+"; Beschwerden "+({none:"keine",light:"leicht",strong:"deutlich"}[f.pain]||"nicht erfasst")+(d?"; "+zoneSummary(d,a.durationSeconds):"; keine Detaildaten geladen")+".");});}
 lines.push("","4. KRAFT & STABILITÄT – PLANSTATUS");
 if(!strength.length)lines.push("Keine geplanten Krafteinheiten im Zeitraum.");
 strength.forEach(s=>lines.push(s.date+" | "+s.status+" | Liegestütze "+s.push+"/"+s.goalPush+"; Plank "+sec(s.plank)+"/"+sec(s.goalPlank)+" min; Beinsätze "+s.knee+"/"+s.goalKnee+(s.moved?" · ursprünglich "+s.sourceDate:"")+"."));
 lines.push("Tatsächlich erfasste Leistungen nach Durchführungstag (nicht zusätzlich zu den Soll-Ist-Werten summieren):");
 if(!daysActual.length)lines.push("Keine gespeicherten Kraft-/Stabilitätsleistungen.");
 daysActual.forEach(d=>lines.push(d.date+": "+d.push+" Liegestütze; Plank gesamt "+sec(d.plank)+" min; dokumentierte Beinsätze "+(d.knee===null?"nicht erfasst":d.knee)+"."));
 if(actions.length){lines.push("","5. ABGESAGTE / ERSETZTE EINHEITEN");actions.forEach(a=>lines.push(a.date+" | "+a.type+" | "+clean(a.title)+" | "+(a.replaced?"ersetzt":"abgesagt")));} 
 lines.push("","6. 5-KM-BESTANDSAUFNAHMEN (letzte bis zu 8 gespeicherte Tests; auch außerhalb des Berichtszeitraums)");
 if(!benchmarks.length)lines.push("Noch kein Test gespeichert.");
 benchmarks.forEach(b=>lines.push(b.date+": "+km(b.distanceKm)+" in "+sec(b.durationSeconds)+" min; Ø Pace "+pace(b.avgPaceSeconds)+"; Ø HF "+hr(b.avgHr)+"."));
 lines.push("","7. NÄCHSTE 7 TAGE (Plan, ab morgen)");
 if(!nextRuns.length&&!nextStrength.length)lines.push("Keine geplanten Einheiten erfasst.");
 nextRuns.forEach(s=>lines.push(s.scheduledDate+" | "+clean(s.title)+" | "+km(s.km)+" | "+clean(s.detail)+(s.optional?" · optional":"")));
 nextStrength.forEach(s=>lines.push(s.date+" | Kraft & Stabilität | "+s.pushups+" Liegestütze; Plank "+sec(s.plank)+" min; "+s.kneeTotal+" Beinsätze."));
 lines.push("","COACHING-AUFTRAG","Bitte analysiere den Trainingsstand nachvollziehbar anhand der tatsächlichen Daten. Bewerte Soll-Ist, Trainingsreiz, Belastungsentwicklung, Regeneration, Zusammenspiel mit Kraft/Stabilität und den Fortschritt zum Halbmarathonziel. Nenne fehlende Daten, unterscheide Messwerte und Hypothesen und leite keine Pulsdrift aus Durchschnittswerten ab. Gib konkrete, konservative Empfehlungen für die nächsten sieben Tage (Distanzen, Pace/HF und Erholung). Bei Beschwerden keine Steigerung empfehlen; bei starken, anhaltenden oder zunehmenden Beschwerden zur Abklärung raten. Planänderungen nur als Vorschläge, keine automatische Übernahme. Keine erfundenen Messwerte.");
 return lines.join("\n");
}
function snapshot(days,details,detailState){
 const today=todayKey(),start=addDateKey(today,1-days),end=addDateKey(today,7),tomorrow=addDateKey(today,1);
 const all=Object.values(state.garminRuns||{}).filter(a=>a&&typeof a.id==="string").map(a=>({...a,feedback:state.runCoachFeedback?.[a.id]||{}}));
 const activities=all.filter(a=>between(a.date,start,today)).sort((a,b)=>a.date.localeCompare(b.date));
 const runs=effectiveRunEntries().filter(s=>between(s.scheduledDate,start,today)||between(state.runDone?.[s.id]?.completedDate,start,today)).map(s=>{
   const done=state.runDone?.[s.id],a=all.find(x=>x.id===done?.garminId),p=runUnitProgress(s.id);
   return {...s,activity:a,target:SuperPaulCoach.targetFor(a||{date:done?.completedDate||s.scheduledDate},s,done?.plannedTarget),done:!!done?.done,manualKm:done?.km,stretch:p.stretch,status:p.done?"Einheit erledigt":p.runDone?"Lauf erledigt, Dehnen offen":"offen",feedback:a?.feedback||{}};
 });
 const strength=effectiveStrengthEntries().filter(s=>between(s.date,start,today)).map(s=>{const p=workoutProgress(s);return {...s,status:p.done?"erledigt":"offen",push:p.push,plank:p.plank,knee:p.kneeCompleted,goalPush:s.pushups,goalPlank:s.plank,goalKnee:p.kneeTotal};});
 const daysActual=historyDaySummaries().filter(d=>between(d.date,start,today)).map(d=>({date:d.date,push:d.pushups,plank:d.plank,knee:d.kneeRecords.length?d.kneeCompletedSets:null}));
 if(between(state.todayDate,start,today)&&(state.todayPushups||state.todayPlank)){let d=daysActual.find(x=>x.date===state.todayDate);if(!d){d={date:state.todayDate,push:0,plank:0,knee:null};daysActual.push(d);}d.push+=state.todayPushups||0;d.plank+=state.todayPlank||0;}
 daysActual.sort((a,b)=>a.date.localeCompare(b.date));
 const actions=Object.entries(state.sessionActions||{}).filter(([k,a])=>a?.status==="cancelled").map(([k,a])=>{const [type,id]=k.split(":");const s=type==="run"?RUN_SESSIONS.find(x=>x.id===id):null;return {date:a.replacedDate||s?.date||id,type:type==="run"?"Laufen":"Kraft & Stabilität",title:s?.title||"Kraft & Stabilität",replaced:!!a.replacedBy};}).filter(a=>between(a.date,start,today)).sort((a,b)=>a.date.localeCompare(b.date));
 const benchmarks=(state.runBenchmarks||[]).filter(b=>b&&b.date<=today).slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8).reverse();
 const nextRuns=effectiveRunEntries().filter(s=>between(s.scheduledDate,tomorrow,end)&&!runUnitProgress(s.id).done);
 const nextStrength=effectiveStrengthEntries().filter(s=>between(s.date,tomorrow,end)).map(s=>({...s,kneeTotal:combinedKneeProgress(s.sourceDate||s.date).total}));
 return {today,start,days,activities,runs,strength,benchmarks,daysActual,details,detailState,actions,nextRuns,nextStrength};
}
const el=id=>document.getElementById(id);
let generated="";
async function generate(){
 const button=el("coachReportGenerate"),status=el("coachReportStatus"),output=el("coachReportText");
 button.disabled=true;el("coachReportCopy").disabled=true;el("coachReportDownload").disabled=true;generated="";output.value="";output.hidden=true;
 status.textContent="Trainingsbericht wird erstellt …";
 try{
   if(!backupLoadOK)throw Error("Lokale Trainingsdaten konnten nicht gelesen werden. Bitte zunächst wiederherstellen.");
   const days=[7,14,28].includes(Number(el("coachReportDays").value))?Number(el("coachReportDays").value):14;
   let details=new Map(),detailState="Garmin-Detaildaten nicht angefordert.";
   const initial=snapshot(days,details,detailState);
   if(el("coachReportDetails").checked&&typeof window.readSuperPaulReportDetails==="function"){
     const ids=[...new Set([...initial.activities,...initial.runs.map(r=>r.activity).filter(Boolean)].map(a=>a.id))];
     if(ids.length){const result=await window.readSuperPaulReportDetails(ids);details=result.details;detailState=result.message;}
     else detailState="Keine importierten Garmin-Läufe für Detailabfrage vorhanden.";
   }
   generated=reportText(snapshot(days,details,detailState));output.value=generated;output.hidden=false;
   el("coachReportCopy").disabled=false;el("coachReportDownload").disabled=false;status.textContent="Bericht erstellt. Prüfe den Inhalt und kopiere ihn bei Bedarf nach ChatGPT. Es wurde nichts an ChatGPT gesendet.";
 }catch(e){status.textContent="Bericht nicht erstellt: "+(e.message||"Unbekannter Fehler");}
 finally{button.disabled=false;}
}
el("coachReportGenerate")?.addEventListener("click",generate);
el("coachReportCopy")?.addEventListener("click",async()=>{
 if(!generated)return;
 try{await navigator.clipboard.writeText(generated);el("coachReportStatus").textContent="Bericht kopiert. Öffne ChatGPT und füge ihn in einen Chat ein.";}
 catch(e){const output=el("coachReportText");output.focus();output.select();output.setSelectionRange(0,output.value.length);el("coachReportStatus").textContent="Automatisches Kopieren nicht verfügbar. Bitte den markierten Text manuell kopieren.";}
});
el("coachReportDownload")?.addEventListener("click",()=>{
 if(!generated)return;const url=URL.createObjectURL(new Blob([generated],{type:"text/plain;charset=utf-8"})),a=document.createElement("a");a.href=url;a.download="Super-Paul-Coaching-"+todayKey()+".txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
});
})();