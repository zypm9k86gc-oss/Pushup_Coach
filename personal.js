// The activation code is used in memory only. Only the authenticated image is
// persisted, in device storage separate from training state and backups.
let localPhotoURL="";
const goalCaption="Der Ranzen muss weg und der Bizeps muss brennen Junge!";
function showStrengthGoal(day){
  const goal=document.getElementById("strengthGoal");
  goal.classList.toggle("stronger",day>="2027-01-01");
  if(day<"2027-01-01"){
    goal.innerHTML="<small>Kraft &amp; Stabilität · 2026</small><strong>356 Liegestütze</strong>3:00 min Plank<br>Bis 31. Dezember";
    return;
  }
  goal.innerHTML='<small>Kraft &amp; Stabilität · 2027</small><strong>Getting Stronger</strong>100 Liegestütze<br>Mo, Mi und Fr';
  if(localPhotoURL){
    const img=document.createElement("img");
    img.alt="Persönliches Zielbild";img.src=localPhotoURL;
    const preview=document.createElement("button");
    preview.type="button";preview.className="goalThumb";
    preview.setAttribute("aria-label","Zielbild öffnen");
    preview.onclick=()=>window.spPages.open("photoPage");
    preview.append(img);goal.append(preview);
  }
}
function goalStorage(value){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open("superPaul.deviceOnly",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("images");
    req.onerror=req.onblocked=()=>reject(new Error("storage"));
    req.onsuccess=()=>{
      const db=req.result;
      try{
        const tx=db.transaction("images",value?"readwrite":"readonly");
        const images=tx.objectStore("images");
        const operation=value?images.put(value,"goal81"):images.get("goal81");
        tx.oncomplete=()=>{db.close();resolve(operation.result);};
        tx.onabort=()=>{db.close();reject(tx.error);};
      }catch(error){db.close();reject(error);}
    };
  });
}
async function configurePhoto(){
  const form=document.getElementById("goalActivation"),input=document.getElementById("goalCode");
  const status=document.getElementById("goalStatus"),preview=document.getElementById("goalPreview");
  function display(blob){
    localPhotoURL=URL.createObjectURL(blob);
    preview.querySelector("img").src=localPhotoURL;
    preview.querySelector("figcaption").textContent=goalCaption;
    preview.hidden=false;form.hidden=true;
    showStrengthGoal(todayKey());
  }
  try{
    const blob=await goalStorage();
    if(blob){display(blob);return;}
  }catch{status.textContent="Lokaler Speicher ist nicht verfügbar.";}
  form.hidden=false;
  form.onsubmit=async event=>{
    event.preventDefault();
    const hex=input.value.replace(/[-\s]/g,"");
    input.value="";
    if(!/^[a-f0-9]{32}$/i.test(hex)){status.textContent="Bitte den vollständigen Freischaltcode eingeben.";return;}
    const button=form.querySelector("button");
    button.disabled=true;
    status.textContent="Zielbild wird geladen …";
    try{
      const response=await fetch("./goal81.txt");
      if(!response.ok)throw Error();
      const bytes=Uint8Array.from(atob(await response.text()),s=>s.charCodeAt(0));
      const key=await crypto.subtle.importKey("raw",Uint8Array.from(hex.match(/../g),v=>parseInt(v,16)),"AES-GCM",false,["decrypt"]);
      const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.slice(0,12)},key,bytes.slice(12));
      const blob=new Blob([plain],{type:"image/webp"});
      display(blob);
      try{await goalStorage(blob);status.textContent="Auf diesem Gerät freigeschaltet.";}
      catch{status.textContent="Nur für diese Sitzung aktiv. Gerätespeicher prüfen.";}
    }catch(error){status.textContent=error.name==="OperationError"?"Code stimmt nicht. Bitte erneut eingeben.":"Zielbild konnte nicht geladen werden. Verbindung prüfen.";}
    finally{button.disabled=false;}
  };
}
document.addEventListener("DOMContentLoaded",configurePhoto);

function bestValue(values,label,format,lower=false){
  const valid=values.filter(x=>Number.isFinite(x.n)&&x.n>0&&/^\d{4}-\d{2}-\d{2}$/.test(x.day));
  if(!valid.length)return null;
  valid.sort((a,b)=>(lower?a.n-b.n:b.n-a.n)||a.day.localeCompare(b.day));
  const top=valid[0];
  return {label,value:format(top.n),day:top.day,fresh:top.day===todayKey()&&valid.some(x=>x.day<top.day)};
}
function strengthBests(s){
  const days=new Map();
  function add(r){
    const day=r.date;
    if(!day||r.type==="knee")return;
    const row=days.get(day)||{day,push:0,plank:0,single:0};
    row.push+=Number(r.pushups)||0;row.plank+=Number(r.plank)||0;
    row.single=Math.max(row.single,Number(r.bestSinglePlank)||0);
    days.set(day,row);
  }
  s.records.forEach(add);
  add({date:s.todayDate,pushups:s.todayPushups,plank:s.todayPlank,bestSinglePlank:s.todayBestSinglePlank});
  const list=[...days.values()];
  const series=k=>list.map(x=>({day:x.day,n:x[k]}));
  const weeks=new Map();
  for(const x of list){
    if(!x.push)continue;
    const key=mondayKeyFor(x.day),w=weeks.get(key)||{n:0,day:x.day};
    w.n+=x.push;if(x.day>w.day)w.day=x.day;weeks.set(key,w);
  }
  const count=n=>n.toLocaleString("de-DE");
  return [
    bestValue(series("push"),"Liegestütze an einem Tag",count),
    bestValue([...weeks.values()],"Liegestütze in einer Kalenderwoche",count),
    bestValue(series("single"),"Längste einzelne Plank",durationLabel),
    bestValue(series("plank"),"Plank-Zeit an einem Tag",durationLabel)
  ].filter(Boolean);
}
function runningBests(runs,split){
  const rows=runs.map(r=>({day:r.date,km:r.km,time:r.time}));
  const km=n=>n.toLocaleString("de-DE",{maximumFractionDigits:2})+" km";
  const pace=n=>clockText(n)+" min/km";
  return [
    split&&{label:"Schnellster voller km · geladene FIT-Daten",value:pace(split.seconds),day:split.date,note:"km "+split.km+" inkl. Pausen"},
    bestValue(rows.map(r=>({day:r.day,n:r.km})),"Weitester Lauf",km),
    bestValue(rows.filter(r=>r.km>=1).map(r=>({day:r.day,n:r.time/r.km})),"Beste Ø-Pace · Läufe ab 1 km",pace,true),
    bestValue(rows.map(r=>({day:r.day,n:r.time})),"Längste Laufzeit",n=>durationLabel(Math.round(n)))
  ].filter(Boolean);
}
const recordViews=new Map();
function showRecords(id,items){
  const box=document.getElementById(id);
  if(!box)return;
  const previous=recordViews.get(id);
  const day=todayKey();
  const first=items.findIndex(x=>x.fresh);
  const current=previous?.day===day?items.findIndex(x=>x.label===previous.label):-1;
  const updated=items.findIndex(x=>x.fresh&&previous?.values?.get(x.label)!==x.value);
  let index=updated>=0?updated:current>=0?current:first>=0?first:Math.floor(Date.parse(day)/86400000)%Math.max(items.length,1);
  box.hidden=false;
  box.disabled=items.length<2;
  if(!items.length){
    box.innerHTML='<span>Persönlicher Bestwert</span><strong>–</strong><small>Dein erstes erfasstes Training setzt die Marke.</small>';
    box.onclick=null;return;
  }
  function draw(){
    const x=items[index];recordViews.set(id,{label:x.label,day,values:new Map(items.map(item=>[item.label,item.value]))});
    box.innerHTML='<span>'+(x.fresh?"Neuer Bestwert":"Persönlicher Bestwert")+'</span><strong>'+x.value+'</strong><b>'+x.label+'</b><small>'+formatRunShortDate(x.day)+' '+x.day.slice(0,4)+(x.note?" · "+x.note:"")+'</small>'+(items.length>1?'<em>Weiter · '+(index+1)+'/'+items.length+' ›</em>':"");
  }
  box.onclick=()=>{index=(index+1)%items.length;draw();};
  draw();
}
document.addEventListener("click",event=>{
  const page=event.target.closest("[data-page-target]")?.dataset.pageTarget;
  const id=page==="strength"?"strengthRecord":page==="running"?"runningRecord":null;
  if(id&&recordViews.has(id))document.getElementById(id).click();
});
