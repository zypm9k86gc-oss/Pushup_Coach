/* Super Paul: opt-in, versioned cloud backup. No secret/service-role key. */
(function(){
"use strict";
const URL="https://mifsmdwtzeyyahkrvhsv.supabase.co";
const KEY="sb_publishable_sptirg9hLhNkK4otj-sfXQ_DucVcuA3";
const SDK="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.117.1";
const META="superPaul.cloudMeta.v1";
let client=null,session=null,timer=null,busy=false,pending=false,decision=null,loading=null;
const RECOVERY_KEY="superPaul.passwordRecovery.v1";
let recovering=false;
try{recovering=new URLSearchParams(location.hash.slice(1)).get("type")==="recovery"||sessionStorage.getItem(RECOVERY_KEY)==="1";}catch(e){}
function setRecovery(value){
 recovering=value;
 try{if(value)sessionStorage.setItem(RECOVERY_KEY,"1");else sessionStorage.removeItem(RECOVERY_KEY);}catch(e){}
 if(value)clearTimeout(timer);
}
const el=id=>document.getElementById(id);
function meta(){try{return JSON.parse(localStorage.getItem(META)||"{}")||{};}catch(e){return {};}}
function setMeta(m){localStorage.setItem(META,JSON.stringify(m));}
function status(s){el("cloudStatus").textContent=s;}
function ui(){
 const signed=!!session,owner=meta().owner,wrong=signed&&owner&&owner!==session.user.id;
 el("cloudAccount").textContent=signed?(session.user.email||"Angemeldet"):"Nicht angemeldet";
 el("cloudAuthForm").hidden=signed||recovering;
 el("cloudSignedIn").hidden=!signed||recovering;
 el("cloudRecoveryForm").hidden=!recovering;
 el("cloudNewPassword").disabled=!signed;
 el("cloudNewPasswordConfirm").disabled=!signed;
 el("cloudUpdatePassword").disabled=!signed;
 el("cloudDecision").hidden=!(signed&&!wrong&&decision);
 el("cloudUseLocal").hidden=!decision;
 el("cloudUseRemote").hidden=!decision||!decision.remote;
 el("cloudDecisionText").textContent=decision?decision.message:"";
 el("cloudLastSync").textContent=meta().lastSync?backupDateLabel(meta().lastSync):"Noch nicht synchronisiert";
 el("cloudRevision").textContent=meta().revision?String(meta().revision):"–";
 ["cloudSyncNow","cloudUseLocal","cloudUseRemote","cloudSignOut"].forEach(id=>el(id).disabled=busy);
 el("cloudSyncNow").disabled=busy||!!wrong;
 if(wrong)status("Dieses Gerät ist bereits mit einem anderen Konto verbunden. Melde dich mit dem ursprünglichen Konto an. Es werden keine Trainingsdaten übertragen.");
}
function canonical(value){
 if(Array.isArray(value))return "["+value.map(canonical).join(",")+"]";
 if(value&&typeof value==="object")return "{"+Object.keys(value).sort().filter(k=>value[k]!==undefined).map(k=>JSON.stringify(k)+":"+canonical(value[k])).join(",")+"}";
 return JSON.stringify(value);
}
async function digest(value){
 const bytes=new TextEncoder().encode(canonical(value));
 const hash=await crypto.subtle.digest("SHA-256",bytes);
 return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
}
function meaningful(value){
 const maps=["kneeSets","kneeDone","sessionActions","runDone","runStretchDone","runStretchDoneAt","garminRuns","runCoachFeedback"];
 return !!(value.todayPushups||value.todayPlank||value.todayBestSinglePlank||value.records?.length||value.runBenchmarks?.length||maps.some(k=>Object.keys(value[k]||{}).length)||value.planControl?.paused||value.planControl?.resumeDate);
}
function syncPlan(m,localHash,remoteHash,remoteRevision,localHasData){
 if(!remoteRevision)return "initial";
 if(localHash===remoteHash)return "same";
 if(!m.revision)return localHasData?"conflict":"pull";
 if(m.revision===remoteRevision)return m.hash===localHash?"same":"push";
 if(m.hash===localHash)return "pull";
 return "conflict";
}
async function getClient(){
 if(client)return client;
 if(!navigator.onLine)throw Error("Offline");
 if(!loading)loading=(async()=>{
   if(!window.supabase?.createClient)await new Promise((resolve,reject)=>{
     const script=document.createElement("script");script.src=SDK;script.async=true;
     script.onload=resolve;script.onerror=()=>{script.remove();reject(Error("Anmeldedienst nicht erreichbar"));};document.head.append(script);
   });
   client=window.supabase.createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:"superPaul.cloudAuth.v1"}});
   client.auth.onAuthStateChange((event,next)=>{
     if(event==="PASSWORD_RECOVERY")setRecovery(true);
     const changed=session?.user.id!==next?.user.id;
     session=next;if(changed)decision=null;ui();
     if(recovering){setTimeout(()=>{setActivePage("settings");el("cloudRecoveryForm").scrollIntoView({block:"center"});status(session?"Lege jetzt ein neues Passwort fest.":"Der Wiederherstellungslink ist ungültig oder abgelaufen. Fordere einen neuen Link an.");},0);}
     else if(next)setTimeout(()=>schedule(0),0);
   });
   const result=await client.auth.getSession();if(result.error)throw result.error;session=result.data.session;ui();
   return client;
 })().catch(e=>{loading=null;throw e;});
 return loading;
}
function assertAccount(id){
 if(!session||session.user.id!==id||(meta().owner&&meta().owner!==id))throw Error("Konto gewechselt");
}
async function latest(id){
 const result=await client.from("training_snapshots").select("revision,data,created_at").eq("user_id",id).order("revision",{ascending:false}).limit(1).maybeSingle();
 if(result.error)throw result.error;
 if(result.data&&!validTrainingState(result.data.data))throw Error("Cloud-Daten sind ungültig");
 return result.data;
}
async function remember(id,row,hash){
 assertAccount(id);
 setMeta({owner:id,revision:row.revision,hash,lastSync:new Date().toISOString()});
 decision=null;status("Synchronisiert · Cloud-Version "+row.revision);ui();
}
async function upload(id,remote,snapshot,hash){
 assertAccount(id);
 const revision=(remote?.revision||0)+1;
 const result=await client.from("training_snapshots").insert({user_id:id,revision,data:snapshot}).select("revision,created_at").single();
 if(result.error){if(result.error.code==="23505"){pending=true;status("Neuer Cloud-Stand erkannt. Abgleich wird wiederholt.");return;}throw result.error;}
 await remember(id,result.data,hash);
 if(canonical(state)!==canonical(snapshot))pending=true;
}
async function adopt(id,remote,expectedLocal){
 assertAccount(id);
 if(canonical(state)!==expectedLocal){pending=true;return;}
 if(meaningful(state)){
   await backupQueue;
   await putLocalBackup(makeLocalBackupRecord(JSON.stringify(state),"restore"));
 }
 assertAccount(id);
 if(canonical(state)!==expectedLocal){pending=true;return;}
 const next={...initialTrainingState(),...JSON.parse(JSON.stringify(remote.data))};
 localStorage.setItem(STORAGE_KEY,JSON.stringify(next));
 state=next;backupLoadOK=true;backupHadPrimary=true;primarySaveError="";
 normalizeStretchState();ensurePlanControl();rollover();ensureRecordIds();save();
 const snapshot=JSON.parse(JSON.stringify(state)),hash=await digest(snapshot);
 await remember(id,remote,hash);
 render();renderKnee();renderRunning();refreshBackupPanel();
 if(canonical(state)!==canonical(snapshot))pending=true;
}
async function run(choice=null){
 if(recovering)return;
 if(busy){pending=true;return;}
 if(!navigator.onLine){status("Offline · Änderungen bleiben lokal gespeichert.");return;}
 if(!session){status("Bitte anmelden, um die Cloud-Sicherung zu aktivieren.");return;}
 const id=session.user.id,m=meta();
 if(m.owner&&m.owner!==id){ui();return;}
 busy=true;pending=false;ui();status("Cloud-Abgleich läuft …");
 try{
   const remote=await latest(id);assertAccount(id);
   const snapshot=JSON.parse(JSON.stringify(state)),serialized=canonical(snapshot);
   const localHash=await digest(snapshot),remoteHash=remote?await digest(remote.data):null;
   assertAccount(id);
   if(!backupLoadOK&&choice!=="remote"){
     decision=remote?{remote,message:"Lokale Daten sind nicht lesbar. Übernimm den gesicherten Cloud-Stand."}:null;
     status("Lokaler Speicher ist nicht lesbar. Kein automatischer Upload.");return;
   }
   if(canonical(state)!==serialized){pending=true;return;}
   if(choice&&decision&&(decision.remote?.revision||0)!==(remote?.revision||0)){
     decision={remote,message:"Der Cloud-Stand hat sich inzwischen geändert. Bitte erneut entscheiden."};return;
   }
   if(choice==="local"){
     if(!backupLoadOK)throw Error("Lokaler Speicher nicht lesbar");
     await upload(id,remote,snapshot,localHash);return;
   }
   if(choice==="remote"&&remote){await adopt(id,remote,serialized);return;}
   const plan=syncPlan(m,localHash,remoteHash,remote?.revision||0,meaningful(snapshot));
   if(plan==="same"){await remember(id,remote,localHash);return;}
   if(plan==="push"){await upload(id,remote,snapshot,localHash);return;}
   if(plan==="pull"){await adopt(id,remote,serialized);return;}
   decision={remote,message:plan==="initial"?"Noch kein Cloud-Backup. Sichere jetzt die Trainingsdaten dieses Geräts.":"Lokaler und Cloud-Stand unterscheiden sich. Wähle bewusst, welcher Stand übernommen wird; die andere Version bleibt gesichert."};
   status(plan==="initial"?"Erstsicherung erforderlich.":"Synchronisation wartet auf deine Entscheidung.");
 }catch(e){console.warn("Super Paul Cloud",e);status("Cloud-Sicherung nicht möglich: "+(e.message||"Verbindung prüfen")+". Lokale Daten bleiben erhalten.");}
 finally{busy=false;ui();renderGarmin();if(pending)schedule(1000);else fetchGarmin(true);}
}
function schedule(delay=2000){
 clearTimeout(timer);
 if(!session||recovering)return;
 timer=setTimeout(()=>run(),delay);
}
window.scheduleSuperPaulCloudSync=()=>schedule();
async function auth(mode){
 const email=el("cloudEmail").value.trim(),password=el("cloudPassword").value;
 if(!email||password.length<8){status("Bitte E-Mail und ein Passwort mit mindestens 8 Zeichen eingeben.");return;}
 el("cloudLogin").disabled=el("cloudRegister").disabled=true;
 try{
   const c=await getClient();
   const result=mode==="register"?await c.auth.signUp({email,password,options:{emailRedirectTo:"https://zypm9k86gc-oss.github.io/Pushup_Coach/"}}):await c.auth.signInWithPassword({email,password});
   if(result.error)throw result.error;
   el("cloudPassword").value="";
   if(result.data.session){session=result.data.session;ui();schedule(0);}
   else status("Registrierung angefragt. Bestätige deine E-Mail und melde dich danach hier an.");
 }catch(e){status(e.message==="Invalid login credentials"?"E-Mail oder Passwort stimmt nicht überein. Nutze bei Bedarf „Passwort vergessen“ (keine neue Registrierung nötig).":"Anmeldung fehlgeschlagen: "+(e.message||"Verbindung prüfen"));}
 finally{el("cloudLogin").disabled=el("cloudRegister").disabled=false;}
}
el("cloudAuthForm").addEventListener("submit",e=>{e.preventDefault();auth("login");});
el("cloudRegister").addEventListener("click",()=>auth("register"));
el("cloudForgotPassword").addEventListener("click",async()=>{
 const input=el("cloudEmail"),email=input.value.trim();
 if(!email||!input.checkValidity()){input.reportValidity();status("Bitte zuerst deine registrierte E-Mail-Adresse eingeben.");return;}
 el("cloudForgotPassword").disabled=true;
 try{
   const c=await getClient();
   const result=await c.auth.resetPasswordForEmail(email,{redirectTo:"https://zypm9k86gc-oss.github.io/Pushup_Coach/"});
   if(result.error)throw result.error;
   status("Falls das Konto existiert, wurde ein Link zum Zurücksetzen angefordert. Prüfe deinen Posteingang und Spam-Ordner.");
 }catch(e){status("Passwort-Link konnte nicht angefordert werden: "+(e.message||"Verbindung prüfen"));}
 finally{el("cloudForgotPassword").disabled=false;}
});
el("cloudRecoveryForm").addEventListener("submit",async e=>{
 e.preventDefault();
 if(!recovering||!session){status("Bitte zuerst einen gültigen Wiederherstellungslink öffnen.");return;}
 const password=el("cloudNewPassword").value;
 if(password.length<8||password!==el("cloudNewPasswordConfirm").value){status("Mindestens 8 Zeichen verwenden und beide Passwörter identisch eingeben.");return;}
 el("cloudUpdatePassword").disabled=true;
 try{
   const c=await getClient();
   const result=await c.auth.updateUser({password});
   if(result.error)throw result.error;
   const out=await c.auth.signOut({scope:"local"});
   if(out.error){status("Passwort geändert. Abmeldung fehlgeschlagen; bitte diese Ansicht schließen und erneut anmelden.");return;}
   session=null;decision=null;setRecovery(false);el("cloudRecoveryForm").reset();el("cloudPassword").value="";
   ui();status("Passwort erfolgreich geändert. Melde dich auf deinem iPhone jetzt mit dem neuen Passwort an.");
 }catch(e){status("Passwort konnte nicht geändert werden: "+(e.message||"Verbindung prüfen"));}
 finally{ui();}
});
el("cloudCancelRecovery").addEventListener("click",async()=>{
 try{if(session){const r=await client.auth.signOut({scope:"local"});if(r.error)throw r.error;}session=null;decision=null;setRecovery(false);el("cloudRecoveryForm").reset();ui();status("Passwort-Wiederherstellung beendet. Du kannst einen neuen Link anfordern.");}catch(e){status("Abmeldung fehlgeschlagen. Bitte erneut versuchen.");}
});
el("cloudSyncNow").addEventListener("click",()=>run());
el("cloudUseLocal").addEventListener("click",()=>{if(confirm("Den lokalen Trainingsstand als neue Cloud-Version sichern? Frühere Cloud-Versionen bleiben erhalten."))run("local");});
el("cloudUseRemote").addEventListener("click",()=>{if(confirm("Den Cloud-Stand auf diesem Gerät übernehmen? Der bisherige lokale Stand wird vorher gesichert."))run("remote");});
el("cloudSignOut").addEventListener("click",async()=>{
 if(!confirm("Abmelden? Deine lokalen Trainingsdaten bleiben auf diesem Gerät."))return;
 try{await client.auth.signOut({scope:"local"});session=null;decision=null;status("Abgemeldet · lokale Speicherung bleibt aktiv.");ui();}catch(e){status("Abmeldung fehlgeschlagen.");}
});
window.addEventListener("online",()=>{getClient().then(()=>schedule(0)).catch(()=>status("Cloud nicht erreichbar."));});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){if(session)schedule(0);else getClient().catch(()=>{});}});
setInterval(()=>{if(document.visibilityState==="visible"&&session&&!decision)schedule(0);},60000);

let garminBusy=false,garminLastAttempt=0;
const GARMIN_PREF="superPaul.garminAuto.v1";
const detailCache=new Map();let detailOwner=null,detailBusy=false;
function cachedDetail(id){return session&&detailOwner===session.user.id?detailCache.get(id):null;}
window.readSuperPaulReportDetails=async function(ids){
 const details=new Map(),requested=[...new Set(ids.filter(id=>typeof id==="string"&&/^\d{1,24}$/.test(id)))],limited=requested.slice(0,40);
 if(!session||!garminAllowed()||!navigator.onLine)return {details,message:"Garmin-Detaildaten nicht geladen: Cloud offline, nicht angemeldet oder Abgleich offen."};
 const owner=session.user.id;let errors=0;
 for(const id of limited){
   try{
     assertAccount(owner);
     const cached=cachedDetail(id);
     const row=cached?null:await client.from("garmin_run_details").select("data").eq("user_id",owner).eq("activity_id",id).maybeSingle();
     assertAccount(owner);
     if(row?.error)throw row.error;
     const data=cached||row?.data?.data;
     if(data&&Array.isArray(data.series)&&Array.isArray(data.laps))details.set(id,data);
   }catch(e){errors++;if(session?.user.id!==owner){details.clear();break;}}
 }
 return {details,message:"Gespeicherte Garmin-Detaildaten geladen: "+details.size+"/"+requested.length+" Läufen."+(errors?" "+errors+" Abfragen fehlgeschlagen.":"")+(requested.length>40?" Maximal 40 Detailabfragen pro Bericht.":"")+" Kein neuer Garmin-Abruf ausgelöst."};
};
async function loadGarminDetail(a,automatic=false){
 if(detailBusy||!garminAllowed()||!navigator.onLine)return;
 const owner=session.user.id;if(detailOwner!==owner){detailCache.clear();detailOwner=owner;}
 detailBusy=true;
 try{
   const stored=await client.from("garmin_run_details").select("data").eq("user_id",owner).eq("activity_id",a.id).maybeSingle();
   if(stored.error)throw stored.error;
   assertAccount(owner);
   let detail=stored.data?.data;
   if(!detail){
     if(!automatic)garminStatus("Originale FIT-Datei und Messreihen werden geladen …");
     const auth=await client.auth.getSession();if(auth.error||!auth.data.session)throw Error("Bitte erneut anmelden.");
     const response=await fetch(URL+"/functions/v1/garmin-runs",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+auth.data.session.access_token,"Content-Type":"application/json"},body:JSON.stringify({activityId:a.id}),cache:"no-store"});
     if(!response.ok){const err=await response.json().catch(()=>({}));throw Error(err.error||"FIT-Abruf fehlgeschlagen.");}
     detail=await SuperPaulCoach.decodeFit(new Uint8Array(await response.arrayBuffer()));
     assertAccount(owner);
     const saved=await client.from("garmin_run_details").upsert({user_id:owner,activity_id:a.id,data:detail,updated_at:new Date().toISOString()},{onConflict:"user_id,activity_id"});
     if(saved.error)throw saved.error;
   }
   assertAccount(owner);detailCache.set(a.id,detail);garminStatus("Detaildaten gespeichert · "+detail.laps.length+" Runden · "+detail.series.length+" Messpunkte.");
 }catch(e){garminStatus("Garmin-Detaildaten: "+(e.message||"Abruf fehlgeschlagen")+". Bisherige Daten bleiben erhalten.");}
 finally{detailBusy=false;renderGarmin();}
}
const node=(tag,text,className)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(className)e.className=className;return e;};
function detailPlot(series,col,caption,unit,convert){
 const data=series.filter(p=>Number.isFinite(p[0])&&Number.isFinite(p[col])&&p[col]>0).map(p=>[p[0],convert(p[col])]).filter(p=>Number.isFinite(p[1]));
 if(data.length<2)return null;
 const stride=Math.ceil(data.length/180),sample=data.filter((_,i)=>i%stride===0||i===data.length-1);
 const lo=Math.min(...sample.map(p=>p[1])),hi=Math.max(...sample.map(p=>p[1])),duration=sample.at(-1)[0]-sample[0][0]||1;
 const box=node("div",undefined,"coach-chart");box.append(node("strong",caption),node("small","Skala: "+lo.toFixed(1)+"–"+hi.toFixed(1)+" "+unit+" · Zeitverlauf, zur Darstellung ausgedünnt"));
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 320 90");svg.setAttribute("role","img");svg.setAttribute("aria-label",caption);
 const path=document.createElementNS(svg.namespaceURI,"polyline");path.setAttribute("points",sample.map(p=>(5+310*(p[0]-sample[0][0])/duration).toFixed(1)+","+(82-74*(p[1]-lo)/(hi-lo||1)).toFixed(1)).join(" "));path.setAttribute("fill","none");path.setAttribute("stroke","currentColor");path.setAttribute("stroke-width","2");svg.append(path);box.append(svg);return box;
}
function coachPanel(a,linked){
 const box=node("details",undefined,"garmin-coach");box.append(node("summary","Laufcoach · Soll-Ist & Messdaten"));
 const body=node("div",undefined,"coach-body"),detail=cachedDetail(a.id),sessionPlan=linked?RUN_SESSIONS.find(s=>s.id===linked[0]):null,target=sessionPlan?SuperPaulCoach.targetFor(a,sessionPlan,linked[1].plannedTarget):null;
 const feedback=state.runCoachFeedback?.[a.id]||{},analysis=SuperPaulCoach.analyze(a,target,detail,feedback);
 if(target)body.append(node("strong",target.title+(target.historical?" · ursprünglicher Plan":"")),node("small","Soll-Distanz "+formatRunKm(target.km)));
 analysis.lines.forEach(row=>{const line=node("div",undefined,"coach-line "+row.status);line.append(node("strong",row.label),node("small","Soll: "+row.goal),node("span","Ist: "+row.actual));body.append(line);});
 if(analysis.segments.length){body.append(node("strong","Schnelle Soll-Abschnitte"),node("small","Pace aus Distanzgrenzen und verstrichener Zeit (inkl. Pausen). Kein Nachweis tatsächlich gestarteter Intervalle."));analysis.segments.forEach(s=>body.append(node("div","Abschnitt "+s.index+" · "+formatRunKm(s.km)+" · Soll "+formatRunClock(s.goalMin)+"–"+formatRunClock(s.goalMax)+"/km · Ist "+(s.pace===null?"–":formatRunClock(s.pace)+"/km"),"coach-line "+s.status)));}
 body.append(node("p",analysis.message,"coach-feedback"));
 if(target?.historical)body.append(node("small","Vor dem 07.12.2026 geplante Zeiteinheiten werden nicht gegen die neuen Streckenintervalle bewertet."));
 const rpe=node("select");rpe.setAttribute("aria-label","Subjektive Belastung");rpe.append(new Option("Belastung (RPE) auswählen",""));for(let i=1;i<=10;i++)rpe.append(new Option(i+"/10",String(i)));rpe.value=String(feedback.rpe??"");
 const pain=node("select");pain.setAttribute("aria-label","Beschwerden");[["","Beschwerden auswählen"],["none","Keine Beschwerden"],["light","Leichte Beschwerden"],["strong","Deutliche Beschwerden"]].forEach(([v,l])=>pain.append(new Option(l,v)));pain.value=feedback.pain||"";
 function store(){if(!backupLoadOK)return;state.runCoachFeedback=state.runCoachFeedback||{};state.runCoachFeedback[a.id]={rpe:rpe.value?Number(rpe.value):null,pain:pain.value};save();body.querySelector(".coach-feedback").textContent=SuperPaulCoach.analyze(a,target,detail,state.runCoachFeedback[a.id]).message;}
 rpe.addEventListener("change",store);pain.addEventListener("change",store);body.append(node("strong","Dein Gefühl nach dem Lauf"),rpe,pain);
 if(detail){
   body.append(node("small",detail.series.length+" aufgezeichnete Messpunkte · "+detail.laps.length+" originale FIT-Runden · in deiner privaten Cloud gespeichert"));
   const hr=detailPlot(detail.series,2,"Herzfrequenz","bpm",v=>v),speed=detailPlot(detail.series,3,"Geschwindigkeit","km/h",v=>v*3.6);if(hr)body.append(hr);if(speed)body.append(speed);
   if(detail.laps.length){body.append(node("strong","Originalrunden"));detail.laps.forEach((l,i)=>body.append(node("div",(i+1)+". "+(Number.isFinite(l.distanceMeters)?formatRunKm(l.distanceMeters/1000):"–")+" · "+garminDuration(l.timerSeconds)+" · Ø Pace "+(l.avgSpeed>0?formatRunClock(1000/l.avgSpeed)+"/km":"–")+" · Ø Puls "+(Number.isFinite(l.avgHr)?Math.round(l.avgHr)+" bpm":"–"),"coach-line")));}
 }else{const b=node("button","Runden & Messreihen laden","secondary-button wide");b.type="button";b.disabled=detailBusy;b.addEventListener("click",()=>loadGarminDetail(a));body.append(b,node("small","Detailanalyse erst nach erfolgreichem Garmin-FIT-Import verfügbar."));}
 box.append(body);return box;
}

function garminAuto(){try{return localStorage.getItem(GARMIN_PREF)==="1";}catch(e){return false;}}
function garminStatus(message){el("garminStatus").textContent=message;}
function garminDuration(seconds){
 if(!Number.isFinite(seconds))return "–";
 const n=Math.round(seconds),h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=String(n%60).padStart(2,"0");
 return h?h+":"+String(m).padStart(2,"0")+":"+s:m+":"+s;
}
function garminAllowed(){
 return !!session&&!recovering&&!decision&&!busy&&backupLoadOK&&meta().owner===session.user.id&&!!meta().revision;
}
function garminCard(a){
 const article=document.createElement("article");article.className="garmin-run";
 const title=document.createElement("strong");title.textContent=a.name||"Lauf";
 const date=document.createElement("small");date.textContent=fmtDateDE(a.date);
 const metrics=document.createElement("div");metrics.className="garmin-metrics";
 const entries=[["Distanz",Number.isFinite(a.distanceKm)?a.distanceKm.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})+" km":"–"],["Zeit",garminDuration(a.durationSeconds)],["Ø Pace",Number.isFinite(a.paceSeconds)?garminDuration(a.paceSeconds)+"/km":"–"],["Ø Puls",Number.isFinite(a.avgHr)?Math.round(a.avgHr)+" bpm":"–"],["Max. Puls",Number.isFinite(a.maxHr)?Math.round(a.maxHr)+" bpm":"–"],["Schrittfrequenz",Number.isFinite(a.cadence)?Math.round(a.cadence)+" spm":"–"]];
 entries.forEach(([name,value])=>{const box=document.createElement("div"),v=document.createElement("strong"),l=document.createElement("small");v.textContent=value;l.textContent=name;box.append(v,l);metrics.append(box);});
 article.append(title,date,metrics);
 const linked=Object.entries(state.runDone||{}).find(([,v])=>v?.garminId===a.id);
 if(linked){const note=document.createElement("small");note.textContent="✓ Mit geplantem Lauf verknüpft";article.append(note);}
 else{
   const candidates=effectiveRunEntries().filter(s=>s.scheduledDate===a.date&&!s.race&&!state.runDone?.[s.id]?.garminId);
   if(candidates.length){
     const select=document.createElement("select");select.setAttribute("aria-label","Geplanten Lauf auswählen");select.className="garmin-select";
     candidates.forEach(s=>{const o=document.createElement("option");o.value=s.id;o.textContent=s.title+" · "+formatRunKm(s.km);select.append(o);});
     const button=document.createElement("button");button.type="button";button.className="secondary-button wide";button.textContent="Diesem Training zuordnen";
     button.addEventListener("click",()=>{
       if(!garminAllowed()||!backupLoadOK){garminStatus("Bitte zuerst den Cloud-Stand abgleichen.");return;}
       const target=effectiveRunEntries().find(s=>s.id===select.value&&s.scheduledDate===a.date&&!s.race);
       if(!target||state.runDone?.[target.id]?.garminId||Object.values(state.runDone||{}).some(v=>v?.garminId===a.id))return;
       if(!confirm("Garmin-Lauf dem Training „"+target.title+"“ zuordnen und als erledigt speichern?"))return;
       state.runDone=state.runDone||{};state.runDone[target.id]={...state.runDone[target.id],done:true,completedDate:a.date,km:a.distanceKm??target.km,garminId:a.id,plannedTarget:SuperPaulCoach.targetFor(a,target,null)};if(a.date===todayKey()&&!runUnitProgress(target.id).done)state.activeRunSessionId=target.id;
       save();renderRunning();renderCalendar();renderOverdueHistory();renderGarmin();
     });article.append(select,button);
   }
 }
 article.append(coachPanel(a,linked));
 return article;
}
function renderGarmin(){
 const list=Object.values(state.garminRuns||{}).filter(a=>a&&typeof a.id==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(a.date)).sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));
 ["garminRecentRuns","garminHistory"].forEach((id,index)=>{const box=el(id);const openIds=new Set([...box.querySelectorAll("article")].filter(x=>x.querySelector("details[open]")).map(x=>x.dataset.activityId));box.replaceChildren();if(!list.length){box.textContent="Noch keine Garmin-Läufe importiert.";return;}list.slice(0,index===0?5:100).forEach(a=>{const card=garminCard(a);card.dataset.activityId=a.id;card.querySelector("details").open=openIds.has(a.id);box.append(card);});});
 el("garminAuto").checked=garminAuto();
 el("garminSync").disabled=garminBusy;
}
function validGarminActivity(a){return a&&typeof a.id==="string"&&/^\d+$/.test(a.id)&&/^\d{4}-\d{2}-\d{2}$/.test(a.date)&&typeof a.name==="string"&&typeof a.type==="string"&&a.type.includes("running");}
async function fetchGarmin(automatic=false){
 if(garminBusy||!navigator.onLine)return;
 if(!garminAllowed()){if(!automatic)garminStatus("Melde dich zuerst unter Einstellungen → Datensicherheit an und synchronisiere deine Trainingsdaten.");return;}
 if(automatic&&(!garminAuto()||Date.now()-garminLastAttempt<15*60000))return;
 garminLastAttempt=Date.now();garminBusy=true;renderGarmin();garminStatus("Garmin-Läufe werden abgerufen …");
 const owner=session.user.id;
 try{
   const auth=await client.auth.getSession();if(auth.error||!auth.data.session)throw Error("Bitte erneut anmelden.");
   const response=await fetch(URL+"/functions/v1/garmin-runs",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+auth.data.session.access_token,"Content-Type":"application/json"},body:"{}",cache:"no-store"});
   const data=await response.json();
   if(!response.ok)throw Error(typeof data.error==="string"?data.error:"Garmin-Verbindung fehlgeschlagen.");
   assertAccount(owner);
   if(!garminAllowed())throw Error("Cloud-Abgleich läuft. Bitte erneut versuchen.");
   if(!Array.isArray(data.activities))throw Error("Garmin-Datenformat nicht erkannt.");
   let changed=0;state.garminRuns=state.garminRuns||{};
   data.activities.filter(validGarminActivity).forEach(a=>{
     if(canonical(state.garminRuns[a.id])!==canonical(a)){state.garminRuns[a.id]=a;changed++;}
   });
   if(changed)save();
   garminStatus("Garmin verbunden · "+data.activities.length+" Läufe abgerufen · "+changed+" neu oder aktualisiert.");
 }catch(e){garminStatus("Garmin: "+(e.message||"Abruf fehlgeschlagen")+". Bisherige Daten bleiben erhalten.");}
 finally{garminBusy=false;renderGarmin();}
 if(garminAllowed()){const next=Object.values(state.garminRuns||{}).filter(validGarminActivity).sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id)).find(a=>!cachedDetail(a.id));if(next)loadGarminDetail(next,true);}
}
el("garminSync").addEventListener("click",()=>fetchGarmin());
el("garminAuto").addEventListener("change",()=>{localStorage.setItem(GARMIN_PREF,el("garminAuto").checked?"1":"0");if(garminAuto())fetchGarmin();});
setInterval(()=>{if(document.visibilityState==="visible"){renderGarmin();fetchGarmin(true);}},60000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){renderGarmin();fetchGarmin(true);}});
window.addEventListener("online",()=>fetchGarmin(true));
renderGarmin();

ui();
getClient().then(()=>{if(recovering){setActivePage("settings");el("cloudRecoveryForm").scrollIntoView({block:"center"});status(session?"Lege jetzt ein neues Passwort fest.":"Der Wiederherstellungslink ist ungültig oder abgelaufen. Fordere einen neuen Link an.");}else if(session)schedule(0);else status("Melde dich an oder registriere dich, um Cloud-Backups zu aktivieren.");}).catch(()=>status("Cloud nicht erreichbar · lokale Speicherung bleibt aktiv."));
})();