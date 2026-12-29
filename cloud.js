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
 if(el("queueWindow"))exportSelection();
 const signed=!!session,owner=meta().owner,wrong=signed&&owner&&owner!==session.user.id;
 el("cloudAccount").textContent=signed?(session.user.email||"Angemeldet"):"Nicht angemeldet";
 el("cloudAuthForm").hidden=signed||recovering;
 el("cloudSignedIn").hidden=!signed||recovering;
 el("cloudRecoveryForm").hidden=!recovering;
 el("cloudNewPassword").disabled=!signed;
 el("cloudNewPasswordConfirm").disabled=!signed;
 el("cloudUpdatePassword").disabled=!signed;
 el("cloudFold").classList.toggle("needs-attention",!!(signed&&!wrong&&decision));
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
 return digestText(canonical(value));
}
async function digestText(text){
 const bytes=new TextEncoder().encode(text);
 const hash=await crypto.subtle.digest("SHA-256",bytes);
 return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
}
function meaningful(value){
 const maps=["kneeSets","kneeDone","sessionActions","runDone","runStretchDone","runStretchDoneAt","garminRuns","runCoachFeedback"];
 return !!(value.todayPushups||value.todayPlank||value.todayBestSinglePlank||value.records?.length||value.freeRuns?.length||value.runBenchmarks?.length||maps.some(k=>Object.keys(value[k]||{}).length)||value.planControl?.paused||value.planControl?.resumeDate);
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
     const fail=()=>{clearTimeout(timeout);script.remove();reject(Error("Anmeldedienst nicht erreichbar. Bitte Verbindung prüfen und erneut versuchen."));};
     const timeout=setTimeout(fail,15000);
     script.onload=()=>{clearTimeout(timeout);if(window.supabase?.createClient)resolve();else fail();};
     script.onerror=fail;document.head.append(script);
   });
   client=window.supabase.createClient(URL,KEY,{global:{fetch:(input,init={})=>{
     if(init.signal)return fetch(input,init);
     const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),30000);
     return fetch(input,{...init,signal:abort.signal}).finally(()=>clearTimeout(timeout));
   }},auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:"superPaul.cloudAuth.v1"}});
   client.auth.onAuthStateChange((event,next)=>{
     if(event==="PASSWORD_RECOVERY")setRecovery(true);
     const changed=session?.user.id!==next?.user.id;
     session=next;if(changed){decision=null;clearTimeout(idleCheck);renderGarmin();}ui();
     if(recovering){setTimeout(()=>{setActivePage("settings");if(window.spPages)window.spPages.open("cloudFold");else el("cloudFold").open=true;el("cloudRecoveryForm").scrollIntoView({block:"center"});status(session?"Lege jetzt ein neues Passwort fest.":"Der Wiederherstellungslink ist ungültig oder abgelaufen. Fordere einen neuen Link an.");},0);}
     else if(next&&changed)setTimeout(()=>schedule(0),0);
   });
   const result=await client.auth.getSession();if(result.error)throw result.error;session=result.data.session;ui();
   return client;
 })().catch(e=>{loading=null;throw e;});
 return loading;
}
function assertAccount(id){
 if(!session||session.user.id!==id||(meta().owner&&meta().owner!==id))throw Error("Konto gewechselt");
}
async function latest(id,known){
 // Snapshots are append-only. A changed revision always requires the complete record.
 if(known){
   const head=await client.from("training_snapshots").select("revision").eq("user_id",id).order("revision",{ascending:false}).limit(1).maybeSingle();
   assertAccount(id);
   if(head.error)throw head.error;
   if(head.data?.revision===known)return head.data;
 }

 const result=await client.from("training_snapshots").select("revision,data,created_at").eq("user_id",id).order("revision",{ascending:false}).limit(1).maybeSingle();
 if(result.error)throw result.error;
 if(result.data&&!validTrainingState(result.data.data))throw Error("Cloud-Daten sind ungültig");
 return result.data;
}
async function remember(id,row,hash){
 assertAccount(id);
 setMeta({owner:id,revision:row.revision,hash,lastSync:new Date().toISOString()});
 decision=null;status("Synchronisiert · Cloud-Version "+row.revision);ui();refreshMac();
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
 render();renderGarmin();refreshBackupPanel();updateReminderCalendar();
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
   const known=!choice&&!decision&&backupLoadOK&&m.owner===id&&m.hash&&m.revision;
   const remote=await latest(id,known);assertAccount(id);
   const snapshot=JSON.parse(JSON.stringify(state)),serialized=canonical(snapshot);
   const localHash=await digestText(serialized);
   const remoteHash=remote?(remote.data?await digest(remote.data):m.hash):null;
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
 finally{busy=false;armCheck();ui();renderConnection();if(pending)schedule(1000);else refreshGarmin();}
}
function schedule(delay=2000){
 clearTimeout(timer);
 if(!session||recovering)return;
 timer=setTimeout(()=>run(),delay);
}
window.scheduleSuperPaulCloudSync=()=>{
 // Local edits or a restored backup may change available matches before the next sync.
 for(const [,id] of runLists)delete el(id).dataset.ready;
 schedule();
};
async function auth(mode){
 const email=el("cloudEmail").value.trim(),password=el("cloudPassword").value;
 if(!email||!password){status("Bitte E-Mail und Passwort eingeben.");return;}
 if(mode==="register"&&password.length<8){status("Für ein neues Konto mindestens 8 Zeichen verwenden.");return;}
 status(mode==="register"?"Konto wird erstellt …":"Anmeldung läuft …");
 el("cloudLogin").disabled=el("cloudRegister").disabled=true;
 try{
   const c=await getClient();
   const result=mode==="register"?await c.auth.signUp({email,password,options:{emailRedirectTo:"https://zypm9k86gc-oss.github.io/Pushup_Coach/"}}):await c.auth.signInWithPassword({email,password});
   if(result.error)throw result.error;
   el("cloudPassword").value="";
   if(result.data.session){session=result.data.session;ui();schedule(0);}
   else status("Registrierung angefragt. Bestätige deine E-Mail und melde dich danach hier an.");
 }catch(e){status(e.name==="AbortError"||/fetch|load failed|network/i.test(e.message||"")?"Cloud antwortet nicht. Bitte später erneut anmelden. Lokale Daten bleiben erhalten.":e.message==="Invalid login credentials"?"E-Mail oder Passwort stimmt nicht überein. Nutze bei Bedarf „Passwort vergessen“ (keine neue Registrierung nötig).":"Anmeldung fehlgeschlagen: "+(e.message||"Verbindung prüfen"));}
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
function needsClient(){
 try{return recovering||session||client||localStorage.getItem("superPaul.cloudAuth.v1")||/[?#&](access_token|code|error_description)=/.test(location.href);}
 catch{return true;}
}
window.addEventListener("online",()=>{if(needsClient())getClient().then(()=>schedule(0)).catch(()=>status("Cloud nicht erreichbar."));});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){if(session)schedule(0);else if(needsClient())getClient().catch(()=>{});}});
// Edits retain their 2 s debounce. Stop periodic checks while hidden or offline.
let idleCheck;
function armCheck(){
 clearTimeout(idleCheck);
 if(!session||recovering||decision||document.hidden||!navigator.onLine)return;
 const waiting=Object.keys(localJobs(session.user.id)).length||macRows.some(j=>j.scope!=="report"||j.payload?.reason==="working");
 idleCheck=setTimeout(()=>{
   if(!document.hidden&&navigator.onLine&&!busy&&!decision)schedule(0);
 },waiting?60000:300000);
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)clearTimeout(idleCheck);});
window.addEventListener("offline",()=>clearTimeout(idleCheck));

// Persistent Mac requests are independent of activity imports and backup history.
const macReasons={
 login:"Garmin-Anmeldung abgelaufen oder Schlüsselbund gesperrt. Am Mac neu verbinden.",
 calendar:"Garmin-Termin nicht eindeutig. Bitte den Garmin-Kalender prüfen.",
 backup:"Noch keine Cloud-Sicherung. Zuerst den Trainingsplan sichern.",
 paused:"Der Trainingsplan ist pausiert.",
 limit:"Garmin begrenzt die Anfragen. Neuer Versuch beim nächsten Abgleich.",
 garmin:"Garmin hat die Übertragung nicht bestätigt. Verbindung und Kalender prüfen.",
 cloud:"Der Mac konnte den Cloud-Abgleich nicht abschließen."
};
let macRows=[],macOwner="",macRead=false,macError="",macBusy=false,macLastRead=0;
function localJobs(owner){
 try{return JSON.parse(localStorage.getItem("superPaul.macQueue."+owner)||"{}")||{};}catch{return {};}
}
function putJobs(owner,items){
 localStorage.setItem("superPaul.macQueue."+owner,JSON.stringify(items));
}
function macStamp(s){
 return new Date(s).toLocaleString("de-DE",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
}
function macView(rows,local,problem){
 const info=rows.find(j=>j.scope==="report")?.payload;
 const jobs=rows.filter(j=>j.scope!=="report");
 const today=todayKey(),until=addDateKey(today,55),days=info?.days||{};
 const runs=effectiveRunEntries().filter(r=>r.scheduledDate>=today&&!state.runDone[r.id]?.done);
 const active=runs.filter(r=>r.scheduledDate<=until);
 const changed=active.filter(r=>days[r.id]!==r.scheduledDate).length+
   Object.entries(days).filter(([id,d])=>d>=today&&!state.runDone[id]?.done&&!active.some(r=>r.id===id)&&runs.find(r=>r.id===id)?.scheduledDate!==d).length;
 const count=active.length-active.filter(r=>days[r.id]!==r.scheduledDate).length;
 const stats=info?.last?"Letzter erfolgreicher Abgleich · "+macStamp(info.last)+" · "+count+" von "+active.length+" Läufen bestätigt"+(info.until?" · geprüft bis "+formatRunShortDate(info.until):""):"Nächste 8 Wochen · "+active.length+" offene Läufe";
 const queued=[...Object.values(local),...jobs].map(j=>j.payload.at).filter(Boolean).sort()[0];
 const label="Ausstehend"+(queued?" seit "+macStamp(queued):"");
 let reason=problem;
 if(!reason&&isPlanPaused())reason=macReasons.paused;
 if(!reason&&info?.reason==="working")reason=Date.now()-Date.parse(info.checked)<600000?"Der Mac überträgt die Läufe.":"Keine Abschlussmeldung vom Mac. Bitte SuperPaul Sync öffnen.";
 if(!reason&&info?.reason)reason=macReasons[info.reason]||"Bitte den Abgleich am Mac prüfen.";
 if(!reason&&(jobs.length||changed)&&!!info)reason="Der Mac hat den Abgleich noch nicht bestätigt. Er ist möglicherweise offline, im Ruhezustand oder wartet auf den nächsten Start.";
 if(!reason&&info&&!info.last)reason="Der Mac hat noch keinen vollständigen Abgleich bestätigt.";
 if(!reason&&!info)reason="Noch keine Rückmeldung vom Mac. Er ist möglicherweise offline oder SuperPaul Sync ist noch nicht eingerichtet.";
 const title=reason?(queued||info?label:"Noch nicht verbunden"):"Synchronisiert";
 const pending=!!(queued||jobs.length||changed&&info||info?.reason==="working"||info&&!info.last);
 const failed=!!(info?.reason&&info.reason!=="working");
 return {title,reason,stats,ready:!reason,pending,failed};
}
function renderConnection(){
 const send=el("sendStatus").dataset.phase;
 const m=garminMeta();
 function show(id,phase,symbol,label){
   const badge=el(id);
   badge.dataset.phase=phase;
   badge.textContent=symbol;
   badge.title=label;
   badge.setAttribute("aria-label",label);
 }
 if(send==="ready")show("syncBadge","ready","✓","Trainingsplan synchronisiert");
 else if(send==="pending"||send==="checking")show("syncBadge","pending","⏳","Synchronisation ausstehend");
 else show("syncBadge","error","✕","Nicht synchronisiert");
 if(garminBusy)show("importBadge","pending","⏳","Abruf läuft");
 else if(m.failed&&(!m.lastSuccess||Number(m.lastAttempt)>Date.parse(m.lastSuccess)))show("importBadge","warning","!","Letzter Abruf fehlgeschlagen");
 else if(m.lastSuccess)show("importBadge","ready","✓","Letzter Abruf erfolgreich");
 else show("importBadge","idle","–","Noch kein Abruf");
}
function exportSelection(){
 const owner=session?.user.id||meta().owner;
 if(owner!==macOwner){
   macOwner=owner;macRows=[];macRead=false;macError="";macLastRead=0;
 }
 const current=effectiveRunEntries().find(r=>r.id===el("exportRun").value);
 el("sendGarmin").disabled=!current||current.scheduledDate<todayKey()||!!state.runDone[current.id]?.done;
 const local=owner?localJobs(owner):{};
 const problem=!owner?"Bitte zuerst die SuperPaul-Cloud einrichten.":
 !navigator.onLine?"Dieses Gerät ist offline. Die App prüft den Stand wieder bei Verbindung.":
 !session||recovering?"Bitte wieder in der SuperPaul-Cloud anmelden.":
 decision||meta().owner!==owner?"Bitte den Cloud-Konflikt in den Einstellungen klären.":
 macError||(Object.keys(local).length?"Lokal vorgemerkt. Wartet auf die Cloud-Sicherung.":!macRead?"Cloud-Status wird geprüft …":"");
 const view=macView(macRows,local,problem);
 el("sendStatus").textContent=view.failed?"Nicht synchronisiert · "+view.title:view.title;
 el("sendStatus").dataset.ready=String(view.ready);
 const checking=!!(session&&navigator.onLine&&!decision&&!recovering&&!macRead&&!macError&&owner===meta().owner);
 const blocked=!!(macError||decision||recovering||(!session&&navigator.onLine));
 el("sendStatus").dataset.phase=view.failed||blocked?"error":view.ready?"ready":view.pending?"pending":checking?"checking":macRead&&navigator.onLine&&session&&!macRows.length?"unpaired":"error";
 renderConnection();
 el("macReason").textContent=view.reason;
 el("macStats").textContent=view.stats;
}
async function refreshMac(force=false){
 const owner=session?.user.id;
 exportSelection();
 if(!owner||recovering||decision||!navigator.onLine||meta().owner!==owner||!client||macBusy)return;
 const queue=localJobs(owner),items=Object.values(queue);
 if(!force&&!items.length&&Date.now()-macLastRead<55000)return;
 macBusy=true;
 try{
   if(items.length){
     if(!backupLoadOK||!meta().revision)return;
     if(await digest(state)!==meta().hash){schedule(1000);return;}
     assertAccount(owner);
     const write=await client.from("garmin_mac_sync").upsert(items.map(j=>({...j,user_id:owner})),{onConflict:"user_id,scope"});
     if(write.error)throw write.error;
     const remaining=localJobs(owner);
     for(const j of items)if(remaining[j.scope]?.ticket===j.ticket)delete remaining[j.scope];
     putJobs(owner,remaining);
   }
   const result=await client.from("garmin_mac_sync").select("scope,ticket,payload");
   assertAccount(owner);
   if(result.error)throw result.error;
   macRows=result.data||[];macRead=true;macLastRead=Date.now();macError="";
 }catch(e){if(owner===macOwner)macError="Cloud nicht erreichbar. Status und Anmeldung prüfen.";}
 finally{macBusy=false;exportSelection();armCheck();}
}
function queueMac(scope){
 const owner=meta().owner;
 if(!owner||recovering||(session&&session.user.id!==owner)){
   el("macReason").textContent="Bitte zuerst mit dem richtigen Cloud-Konto anmelden und sichern.";return;
 }
 const run=effectiveRunEntries().find(r=>r.id===scope);
 if(scope!=="window"&&(!run||run.scheduledDate<todayKey()||state.runDone[scope]?.done))return;
 const what=run?run.title+" am "+fmtDateDE(run.scheduledDate):"Die nächsten acht Wochen";
 if(!confirm(what+" für den nächsten Mac-Abgleich vormerken? Der Mac gleicht dabei auch Änderungen und Absagen im Acht-Wochen-Plan ab."))return;
 try{
   const jobs=localJobs(owner);
   jobs[scope]={scope,ticket:crypto.randomUUID(),payload:{at:new Date().toISOString()}};
   putJobs(owner,jobs);macError="";
 }catch{el("macReason").textContent="Vormerken fehlgeschlagen. Lokalen Speicher prüfen.";return;}
 exportSelection();schedule(0);
}
el("queueWindow").onclick=()=>queueMac("window");
el("sendGarmin").onclick=()=>queueMac(el("exportRun").value);
el("refreshMac").onclick=()=>{refreshMac(true);};
document.addEventListener("superpaul-export",exportSelection);
window.addEventListener("offline",exportSelection);

let garminBusy=false;
const GARMIN_PREF="superPaul.garminAuto.v1",GARMIN_SYNC_META="superPaul.garminSync.v2",GARMIN_INTERVAL=15*60000;
const detailCache=new Map(),detailCheckedAt=new Map(),detailMessages=new Map();
let detailOwner=null,detailBusy=false,detailActivityId=null,detailHydration=null;
let garminMetaMemory={};
function garminMeta(owner=session?.user.id){
 if(!owner)return {};
 let stored={};try{stored=JSON.parse(localStorage.getItem(GARMIN_SYNC_META)||"{}")||{};}catch(e){}
 return garminMetaMemory.owner===owner?garminMetaMemory:stored.owner===owner?stored:{};
}
function setGarminMeta(owner,values){
 const next={...garminMeta(owner),...values,owner};
 garminMetaMemory=next;
 try{localStorage.setItem(GARMIN_SYNC_META,JSON.stringify(next));}catch(e){}
}
function resetDetailOwner(owner){
 if(detailOwner!==owner){detailCache.clear();detailCheckedAt.clear();detailMessages.clear();detailOwner=owner;}
}
function validDetail(d){return !!d&&Array.isArray(d.laps)&&Array.isArray(d.series)&&(d.laps.length>0||d.series.length>0);}
function cachedDetail(id){return session&&detailOwner===session.user.id?detailCache.get(id):null;}
function recentGarminRuns(){return Object.values(state.garminRuns||{}).filter(validGarminActivity).sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));}
function detailCount(d){return d.laps.length+" originale FIT-Runden · "+d.series.length.toLocaleString("de-DE")+" Messpunkte";}
async function storedGarminDetail(owner,id){
 const stored=await client.from("garmin_run_details").select("data").eq("user_id",owner).eq("activity_id",id).maybeSingle();
 assertAccount(owner);
 if(stored.error)throw stored.error;
 const d=stored.data?.data;
 if(d&&!validDetail(d))throw Error("Gespeicherte FIT-Daten sind nicht lesbar.");
 return d||null;
}
// Only read saved details. Never contact Garmin or change list status here.
async function hydrateGarminDetails(){
 if(detailHydration)return detailHydration;
 if(!garminAllowed()||!navigator.onLine)return;
 const owner=session.user.id;resetDetailOwner(owner);
 const ids=recentGarminRuns().slice(0,5).map(a=>a.id).filter(id=>!cachedDetail(id)&&Date.now()-(detailCheckedAt.get(id)||0)>=GARMIN_INTERVAL);
 if(!ids.length)return;
 detailHydration=(async()=>{
   try{
     const result=await client.from("garmin_run_details").select("activity_id,data").eq("user_id",owner).in("activity_id",ids);
     assertAccount(owner);if(result.error)throw result.error;
     for(const row of result.data||[]){
       if(ids.includes(row.activity_id)&&validDetail(row.data)&&!cachedDetail(row.activity_id)){
         detailCache.set(row.activity_id,row.data);detailMessages.delete(row.activity_id);
       }
     }
     ids.forEach(id=>detailCheckedAt.set(id,Date.now()));
   }catch(e){if(session?.user.id===owner)ids.forEach(id=>detailCheckedAt.set(id,Date.now()));}
   finally{detailHydration=null;renderGarmin();}
 })();
 return detailHydration;
}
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
 if(detailBusy||!validGarminActivity(a)||!garminAllowed()||!navigator.onLine||cachedDetail(a.id))return;
 const owner=session.user.id;resetDetailOwner(owner);
 detailBusy=true;detailActivityId=a.id;detailMessages.delete(a.id);renderGarmin();
 try{
   let detail=await storedGarminDetail(owner,a.id);
   if(!detail){
     const auth=await client.auth.getSession();assertAccount(owner);
     if(auth.error||auth.data.session?.user.id!==owner)throw Error("Bitte erneut anmelden.");
     const response=await fetch(URL+"/functions/v1/garmin-runs",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+auth.data.session.access_token,"Content-Type":"application/json"},body:JSON.stringify({activityId:a.id}),cache:"no-store",signal:AbortSignal.timeout(60000)});
     if(!response.ok){const err=await response.json().catch(()=>({}));throw Error(err.error||"FIT-Abruf fehlgeschlagen.");}
     const candidate=await SuperPaulCoach.decodeFit(new Uint8Array(await response.arrayBuffer()));
     if(!validDetail(candidate))throw Error("Keine gültigen FIT-Detaildaten erhalten.");
     assertAccount(owner);
     // The first successful import wins, even on concurrent devices.
     const saved=await client.from("garmin_run_details").upsert({user_id:owner,activity_id:a.id,data:candidate,updated_at:new Date().toISOString()},{onConflict:"user_id,activity_id",ignoreDuplicates:true});
     if(saved.error)throw saved.error;
     detail=await storedGarminDetail(owner,a.id);
     if(!detail)throw Error("Die FIT-Daten konnten nicht bestätigt werden.");
   }
   assertAccount(owner);detailCache.set(a.id,detail);detailCheckedAt.set(a.id,Date.now());detailMessages.delete(a.id);
 }catch(e){if(session?.user.id===owner&&detailOwner===owner&&!cachedDetail(a.id))detailMessages.set(a.id,"FIT-Abruf: "+(e.message||"Abruf fehlgeschlagen")+". Bereits gespeicherte Daten bleiben erhalten.");}
 finally{detailBusy=false;detailActivityId=null;renderGarmin();}
}
const node=(tag,text,className)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(className)e.className=className;return e;};
function detailPlot(series,col,caption,unit,convert,isPace=false){
 const data=series.filter(p=>Number.isFinite(p[0])&&Number.isFinite(p[col])&&p[col]>0).map(p=>[p[0],convert(p[col])]).filter(p=>Number.isFinite(p[1])&&(!isPace||p[1]>=120&&p[1]<=1200));
 if(data.length<2)return null;
 const stride=Math.ceil(data.length/300),sample=data.filter((_,i)=>i%stride===0||i===data.length-1);
 const min=Math.min(...data.map(p=>p[1])),max=Math.max(...data.map(p=>p[1])),step=isPace?60:20;
 const lo=Math.floor(min/step)*step,hi=Math.max(lo+step,Math.ceil(max/step)*step),t0=series[0][0],duration=series.at(-1)[0]-t0||1;
 const box=node("div",undefined,"coach-chart");box.append(node("strong",caption),node("small",isPace?"Momentanpace · schneller oben · Werte außerhalb 2:00–20:00/km und Stillstand nicht dargestellt":"Zeitverlauf der gemessenen Herzfrequenz"));
 if(isPace){const legend=node("div",undefined,"pace-legend");legend.append(node("span","● Schnell ≤ 5:15/km","pace-fast"),node("span","● Mittel 6:00/km","pace-middle"),node("span","● Langsam ≥ 6:45/km","pace-slow"));box.append(legend);}
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 350 155");svg.setAttribute("role","img");svg.setAttribute("aria-label",caption);
 const add=(tag,attrs,text)=>{const e=document.createElementNS(svg.namespaceURI,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,String(v)));if(text!==undefined)e.textContent=text;svg.append(e);return e;};
 const x=t=>42+300*(t-t0)/duration,y=v=>isPace?10+116*(v-lo)/(hi-lo):126-116*(v-lo)/(hi-lo);
 for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4,yy=y(v);add("line",{x1:42,y1:yy,x2:342,y2:yy,stroke:"currentColor","stroke-opacity":.18,"stroke-dasharray":"3 3"});add("text",{x:1,y:yy+3,fill:"currentColor","font-size":9},isPace?SuperPaulCoach.paceText(v).replace("/km",""):Math.round(v));}
 for(let i=0;i<=4;i++){const t=duration*i/4;add("text",{x:x(t0+t),y:145,fill:"currentColor","font-size":9,"text-anchor":i===0?"start":i===4?"end":"middle"},Math.round(t/60)+"m");}
 function color(p){const ratio=Math.max(0,Math.min(1,(p-315)/90));const a=ratio<.5?[255,74,89]:[232,191,102],b=ratio<.5?[232,191,102]:[62,151,255],q=ratio<.5?ratio*2:(ratio-.5)*2;return "rgb("+a.map((v,i)=>Math.round(v+(b[i]-v)*q)).join(",")+")";}
 for(let i=1;i<sample.length;i++){const a=sample[i-1],b=sample[i];if(b[0]-a[0]>Math.max(15,stride*5))continue;add("line",{x1:x(a[0]),y1:y(a[1]),x2:x(b[0]),y2:y(b[1]),stroke:isPace?color((a[1]+b[1])/2):"#52b9ee","stroke-width":2.1,"stroke-linecap":"round"});}
 box.append(svg);return box;
}
function plannedSectionText(s){return Number.isFinite(s.seconds)?garminDuration(s.seconds)+" min":SuperPaulCoach.sectionDistance(Number.isFinite(s.km)?1000*s.km:null);}
function actualSectionText(s){return s.lapNumbers?.length?"Ist: "+SuperPaulCoach.sectionDistance(s.distance)+" · "+SuperPaulCoach.paceText(s.pace):"Ist: nicht eindeutig zugeordnet";}
function detailedCoachPanel(result){
 const d=result.detailed,box=node("div",undefined,"coach-body");
 if(!d)return box;
 if(d.metrics.length){box.append(node("strong","Pace & HF · Analyse"));d.metrics.forEach(m=>{const line=node("div",undefined,"coach-line");line.append(node("small",m.label),node("strong",m.value),node("small",m.note));box.append(line);});}
 if(d.zones.length){box.append(node("strong","Herzfrequenz-Zonen"),node("small","Anteil an auswertbarer HF-Messzeit · persönliche HFmax 195 bpm"));const colors=["#7890aa","#69b7ff","#73cb71","#e0c65c","#f69b4d","#f35963","#b5519b"];d.zones.forEach((z,i)=>{const row=node("div",undefined,"zone-report-row"),label=node("div",undefined,"zone-report-label");label.append(node("span",z.name+" · "+z.range+" bpm"),node("strong",Math.round(100*z.share)+" % · "+garminDuration(z.seconds)));const track=node("div",undefined,"zone-report-track"),bar=node("div",undefined,"zone-report-bar");bar.style.width=(100*z.share)+"%";bar.style.background=colors[i];track.append(bar);row.append(label,track);box.append(row);});}
 if(d.blocks.length){
   const sub=node("details",undefined,"coach-subdetail");
   sub.append(node("summary","Soll-Abschnitte · Pace & HF"),node("small",d.blockNote));
   const names={warmup:"Einlaufen",work:"Intervall",recovery:"Trabpause",cooldown:"Auslaufen",easy:"Locker",test:"Test",race:"Wettkampf",stride:"Steigerung"};
   d.blocks.forEach(b=>{
     const line=node("div",undefined,"coach-line"),ref=SuperPaulCoach.lapRef(b.lapNumbers);
     line.append(node("strong",b.index+". "+(names[b.kind]||b.kind)+(ref?" · "+ref:"")),
       node("small","Soll: "+plannedSectionText(b)+" · "+(b.paceMin?SuperPaulCoach.paceText(b.paceMin)+"–"+SuperPaulCoach.paceText(b.paceMax):b.hrMin?b.hrMin+"–"+b.hrMax+" bpm":"kein fester Zielbereich")),
       node("span",actualSectionText(b)+(ref?" · Ø HF "+(Number.isFinite(b.avgHr)?Math.round(b.avgHr)+" bpm":"–")+" · Max HF "+(Number.isFinite(b.maxHr)?Math.round(b.maxHr)+" bpm":"–")+(b.zone!==null?" · "+Math.round(b.zone*100)+" % im HF-Ziel (Messreihe)":""):"")));
     sub.append(line);
   });
   box.append(sub);
 }
 if(d.splits.length){const sub=node("details",undefined,"coach-subdetail");sub.append(node("summary","Kilometer-Splits · Pace & HF"),node("small","Volle Kilometer ab Start; verstrichene Zeit inkl. Pausen, keine Garmin-Runden."));d.splits.forEach(s=>sub.append(node("div","km "+s.km+" · "+SuperPaulCoach.paceText(s.pace)+" · Ø HF "+(Number.isFinite(s.avgHr)?Math.round(s.avgHr)+" bpm":"–"),"coach-line")));box.append(sub);}
 d.notes.filter(n=>!n.startsWith("Historische")&&!n.startsWith("Soll-Strecken")).forEach(n=>box.append(node("small",n)));return box;
}
function coachPanel(a,linked){
 const box=node("details",undefined,"garmin-coach");box.append(node("summary","Laufcoach · Soll-Ist & Messdaten"));
 box.prepareView=()=>{
   if(box.querySelector(".coach-body"))return;
   const body=node("div",undefined,"coach-body"),detail=cachedDetail(a.id),sessionPlan=linked?RUN_SESSIONS.find(s=>s.id===linked[0]):null,target=sessionPlan?SuperPaulCoach.targetFor(a,sessionPlan,linked[1].plannedTarget):null;
   const feedback=state.runCoachFeedback?.[a.id]||{},analysis=SuperPaulCoach.analyze(a,target,detail,feedback);
   if(target)body.append(node("strong",target.title+(target.historical?" · ursprünglicher Plan":"")),node("small","Soll-Distanz "+formatRunKm(target.km)));
   analysis.lines.forEach(row=>{const line=node("div",undefined,"coach-line "+row.status);line.append(node("strong",row.label),node("small","Soll: "+row.goal),node("span","Ist: "+row.actual));body.append(line);});
   if(analysis.segments.length){
     body.append(node("strong","Schnelle Abschnitte · Soll & Ist"),node("small",analysis.detailed.blockNote));
     analysis.segments.forEach((s,i)=>{
       const line=node("div",undefined,"coach-line "+s.status),ref=SuperPaulCoach.lapRef(s.lapNumbers);
       line.append(node("strong","Intervall "+(i+1)+(ref?" · "+ref:"")),
         node("small","Soll: "+plannedSectionText(s)+" · "+formatRunClock(s.goalMin)+"–"+formatRunClock(s.goalMax)+"/km"),
         node("span",actualSectionText(s)+(ref&&Number.isFinite(s.avgHr)?" · Ø HF "+Math.round(s.avgHr)+" bpm":"")));
       body.append(line);
     });
   }
   body.append(node("p",analysis.message,"coach-feedback"));
   if(target?.historical)body.append(node("small","Historische Einheit: ursprüngliche Zeitvorgaben; die neuen Streckenintervalle werden nicht rückwirkend angewendet."));
   const rpe=node("select");rpe.setAttribute("aria-label","Subjektive Belastung");rpe.append(new Option("Belastung (RPE) auswählen",""));for(let i=1;i<=10;i++)rpe.append(new Option(i+"/10",String(i)));rpe.value=String(feedback.rpe??"");
   const pain=node("select");pain.setAttribute("aria-label","Beschwerden");[["","Beschwerden auswählen"],["none","Keine Beschwerden"],["light","Leichte Beschwerden"],["strong","Deutliche Beschwerden"]].forEach(([v,l])=>pain.append(new Option(l,v)));pain.value=feedback.pain||"";
   function store(){if(!backupLoadOK)return;state.runCoachFeedback=state.runCoachFeedback||{};state.runCoachFeedback[a.id]={rpe:rpe.value?Number(rpe.value):null,pain:pain.value};save();body.querySelector(".coach-feedback").textContent=SuperPaulCoach.analyze(a,target,detail,state.runCoachFeedback[a.id]).message;renderRecentAnalysis();}
   rpe.addEventListener("change",store);pain.addEventListener("change",store);body.append(node("strong","Dein Gefühl nach dem Lauf"),rpe,pain);
   if(detail){

     const hr=detailPlot(detail.series,2,"Herzfrequenz","bpm",v=>v),pace=detailPlot(detail.series,3,"Pace","min/km",v=>1000/v,true);if(hr)body.append(hr);if(pace)body.append(pace);body.append(detailedCoachPanel(analysis));
     if(detail.laps.length){body.append(node("strong","Originalrunden"));detail.laps.forEach((l,i)=>body.append(node("div",(i+1)+". "+SuperPaulCoach.sectionDistance(l.distanceMeters)+" · "+garminDuration(l.timerSeconds)+" · Ø Pace "+SuperPaulCoach.paceText(SuperPaulCoach.lapPace(l))+" · Ø Puls "+(Number.isFinite(l.avgHr)?Math.round(l.avgHr)+" bpm":"–"),"coach-line")));}
   }else{const b=node("button",detailBusy&&detailActivityId===a.id?"FIT-Details werden geladen …":"Runden & Messreihen laden","secondary-button wide");b.type="button";b.disabled=detailBusy;b.addEventListener("click",()=>loadGarminDetail(a));body.append(b,node("small","Detailanalyse erst nach erfolgreichem Garmin-FIT-Import verfügbar."));}
   box.append(body);
 };
 return box;
}

function garminAuto(){try{return localStorage.getItem(GARMIN_PREF)==="1";}catch(e){return false;}}
window.latestGarminFeedback=(a,id)=>{
 const plan=id&&RUN_SESSIONS.find(s=>s.id===id);
 const target=plan?SuperPaulCoach.targetFor(a,plan,state.runDone[id].plannedTarget):null;
 return SuperPaulCoach.analyze(a,target,cachedDetail(a.id),state.runCoachFeedback?.[a.id]||{}).message;
};
function garminStatus(message){el("garminStatus").textContent=message;}
function renderGarminLastSuccess(){
 const m=garminMeta();
 if(!garminBusy&&m.message)garminStatus(m.message);
 el("garminLastSuccess").textContent=m.lastSuccess?"Letzter erfolgreicher Garmin-Abruf: "+backupDateLabel(m.lastSuccess):"Letzter erfolgreicher Garmin-Abruf: noch nicht erfasst";
}
function garminDuration(seconds){
 if(!Number.isFinite(seconds))return "–";
 const n=Math.round(seconds),h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=String(n%60).padStart(2,"0");
 return h?h+":"+String(m).padStart(2,"0")+":"+s:m+":"+s;
}
function garminAllowed(){
 return !!session&&!recovering&&!decision&&!busy&&backupLoadOK&&meta().owner===session.user.id&&!!meta().revision;
}
// Build only the list being viewed, including on browser history restoration.
const runLists=[["analysisFold","garminRecentRuns",5],["garminHistoryFold","garminHistory",100]];
for(const [fold,id,limit] of runLists){
 const host=el(fold),box=el(id);
 host.prepareView=()=>{
   if(box.dataset.ready)return;
   const list=recentGarminRuns().slice(0,limit);
   const entries=effectiveRunEntries();
   const cards=list.map(a=>{
     const card=garminCard(a,entries);
     card.dataset.activityId=a.id;
     for(const d of card.querySelectorAll("details"))d.dataset.route=id+"-"+a.id+"-"+d.querySelector("summary").textContent;
     return card;
   });
   box.replaceChildren(...cards);
   if(!cards.length)box.textContent="Noch keine Garmin-Läufe importiert.";
   box.dataset.ready="1";
 };
}
function garminCard(a,plans){
 const article=document.createElement("article");article.className="garmin-run";
 const title=document.createElement("strong");title.textContent=a.name||"Lauf";
 const date=document.createElement("small");date.textContent=fmtDateDE(a.date);
 const metrics=document.createElement("div");metrics.className="garmin-metrics";
 const entries=[["Distanz",Number.isFinite(a.distanceKm)?a.distanceKm.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})+" km":"–"],["Zeit",garminDuration(a.durationSeconds)],["Ø Pace",Number.isFinite(a.paceSeconds)?garminDuration(a.paceSeconds)+"/km":"–"],["Ø Puls",Number.isFinite(a.avgHr)?Math.round(a.avgHr)+" bpm":"–"],["Max. Puls",Number.isFinite(a.maxHr)?Math.round(a.maxHr)+" bpm":"–"],["Schrittfrequenz",Number.isFinite(a.cadence)?Math.round(a.cadence)+" spm":"–"]];
 entries.forEach(([name,value])=>{const box=document.createElement("div"),v=document.createElement("strong"),l=document.createElement("small");v.textContent=value;l.textContent=name;box.append(v,l);metrics.append(box);});
 article.append(title,date,metrics);
 const detail=cachedDetail(a.id);
 if(detail)article.append(node("small",detailCount(detail)+" · gespeichert"));
 else if(detailOwner===session?.user.id&&detailMessages.has(a.id))article.append(node("small",detailMessages.get(a.id)));
 else if(detailOwner===session?.user.id&&detailActivityId===a.id)article.append(node("small","FIT-Details werden geladen …"));
 const linked=Object.entries(state.runDone||{}).find(([,v])=>v?.garminId===a.id);
 if(linked){const note=document.createElement("small");note.textContent="✓ Mit geplantem Lauf verknüpft";article.append(note);}
 else{
   const candidates=plans.filter(s=>s.scheduledDate===a.date&&!state.runDone?.[s.id]?.garminId);
   if(candidates.length){
     const select=document.createElement("select");select.setAttribute("aria-label","Geplanten Lauf auswählen");select.className="garmin-select";
     candidates.forEach(s=>{const o=document.createElement("option");o.value=s.id;o.textContent=s.title+" · "+formatRunKm(s.km);select.append(o);});
     const button=document.createElement("button");button.type="button";button.className="secondary-button wide";button.textContent="Diesem Training zuordnen";
     button.addEventListener("click",()=>{
       if(!garminAllowed()||!backupLoadOK){garminStatus("Bitte zuerst den Cloud-Stand abgleichen.");return;}
       const target=effectiveRunEntries().find(s=>s.id===select.value&&s.scheduledDate===a.date);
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
// Include only full, measured kilometre splits from currently loaded FIT files.
const bestSplits=new WeakMap();
window.loadedRunBest=function(){
 let best=null;
 for(const a of recentGarminRuns()){
   const detail=cachedDetail(a.id);
   if(!detail)continue;
   if(!bestSplits.has(detail)){
     let fastest=null;
     try{
       const series=detail.series;
       const km=Math.min(100,Math.floor((series[series.length-1]?.[1]||0)/1000));
       let start=SuperPaulCoach.timeAtDistance(series,0);
       for(let i=1;i<=km;i++){
         const end=SuperPaulCoach.timeAtDistance(series,i*1000);
         const split=SuperPaulCoach.windowStats(series,start,end);
         if(split?.coverage>=.99&&split.distance>=999&&split.distance<=1001&&split.duration>=100&&(!fastest||split.duration<fastest.seconds)){
           fastest={seconds:split.duration,km:i,date:a.date};
         }
         start=end;
       }
     }catch{continue;}
     bestSplits.set(detail,fastest);
   }
   const candidate=bestSplits.get(detail);
   if(candidate&&(!best||candidate.seconds<best.seconds))best=candidate;
 }
 return best;
};
function renderGarmin(){
 renderRecentAnalysis();
 for(const [fold,id] of runLists){
   const host=el(fold),box=el(id);
   delete box.dataset.ready;
   if(host.open)host.prepareView();
   else if(box.childNodes.length)box.replaceChildren();
 }
 el("garminAuto").checked=garminAuto();
 el("garminSync").disabled=garminBusy;
 renderGarminLastSuccess();
 renderConnection();
}
function validGarminActivity(a){return a&&typeof a.id==="string"&&/^\d+$/.test(a.id)&&/^\d{4}-\d{2}-\d{2}$/.test(a.date)&&typeof a.name==="string"&&typeof a.type==="string"&&a.type.includes("running");}
async function fetchGarmin(automatic=false){
 if(garminBusy||!navigator.onLine){if(!automatic&&!navigator.onLine)garminStatus("Offline · gespeicherte Läufe bleiben erhalten.");return;}
 if(!garminAllowed()){if(!automatic)garminStatus("Melde dich zuerst unter Einstellungen → Datensicherheit an und synchronisiere deine Trainingsdaten.");return;}
 const owner=session.user.id,previous=garminMeta(owner);
 if(automatic&&(!garminAuto()||Date.now()-(previous.lastAttempt||0)<GARMIN_INTERVAL)){
   if(previous.message&&!garminBusy)garminStatus(previous.message);
   return;
 }
 setGarminMeta(owner,{lastAttempt:Date.now()});garminBusy=true;renderGarmin();garminStatus("Garmin Connect wird abgerufen …");
 let success=false;
 try{
   const auth=await client.auth.getSession();assertAccount(owner);
   if(auth.error||auth.data.session?.user.id!==owner)throw Error("Bitte erneut anmelden.");
   const response=await fetch(URL+"/functions/v1/garmin-runs",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+auth.data.session.access_token,"Content-Type":"application/json"},body:"{}",cache:"no-store",signal:AbortSignal.timeout(60000)});
   const data=await response.json().catch(()=>({}));
   if(!response.ok)throw Error(typeof data.error==="string"?data.error:"Garmin-Verbindung fehlgeschlagen (HTTP "+response.status+").");
   assertAccount(owner);
   if(!garminAllowed())throw Error("Cloud-Abgleich läuft. Bitte erneut versuchen.");
   if(!Array.isArray(data.activities))throw Error("Garmin-Datenformat nicht erkannt.");
   const activities=[...new Map(data.activities.filter(validGarminActivity).map(a=>[a.id,a])).values()];
   let changed=0;state.garminRuns=state.garminRuns||{};
   activities.forEach(a=>{
     if(canonical(state.garminRuns[a.id])!==canonical(a)){state.garminRuns[a.id]=a;changed++;}
   });
   if(changed)save();
   const message="Garmin verbunden · "+activities.length+" Läufe abgerufen · "+changed+" neu oder aktualisiert.";
   setGarminMeta(owner,{lastSuccess:new Date().toISOString(),message,failed:false});garminStatus(message);success=true;
 }catch(e){
   if(session?.user.id===owner){
     const message="Garmin: "+(e.message||"Abruf fehlgeschlagen")+". Bisherige Daten bleiben erhalten.";
     setGarminMeta(owner,{message,failed:true});garminStatus(message);
   }
 }
 finally{garminBusy=false;renderGarmin();}
 // Never request a FIT from Garmin after a failed list request. Read saved cloud details separately.
 await hydrateGarminDetails();
 if(success&&session?.user.id===owner&&garminAllowed()){
   const next=recentGarminRuns().slice(0,5).find(a=>!cachedDetail(a.id));
   if(next)await loadGarminDetail(next,true);
 }
}
function refreshGarmin(){
 if(document.hidden||!garminAllowed()||!navigator.onLine)return;
 hydrateGarminDetails();fetchGarmin(true);
}
el("garminSync").addEventListener("click",()=>fetchGarmin());
el("garminAuto").addEventListener("change",()=>{localStorage.setItem(GARMIN_PREF,el("garminAuto").checked?"1":"0");if(garminAuto())fetchGarmin();});




ui();
try{renderGarmin();}catch(e){garminStatus("Laufdaten konnten nicht angezeigt werden.");}
if(needsClient())getClient().then(()=>{if(recovering){setActivePage("settings");if(window.spPages)window.spPages.open("cloudFold");else el("cloudFold").open=true;el("cloudRecoveryForm").scrollIntoView({block:"center"});status(session?"Lege jetzt ein neues Passwort fest.":"Der Wiederherstellungslink ist ungültig oder abgelaufen. Fordere einen neuen Link an.");}else if(session)schedule(0);else status("Melde dich an oder registriere dich, um Cloud-Backups zu aktivieren.");}).catch(()=>status("Cloud nicht erreichbar · lokale Speicherung bleibt aktiv."));
else status("Melde dich an oder registriere dich, um Cloud-Backups zu aktivieren.");
})();
