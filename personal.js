// Device-only presentation. The image is never part of the synced training state.
let localPhotoURL="";
function showStrengthGoal(day){
  const goal=document.getElementById("strengthGoal");
  goal.classList.toggle("stronger",day>="2027-01-01");
  if(day<"2027-01-01"){
    goal.innerHTML="<small>Ziel · 31. Dezember 2026</small><strong>356 Liegestütze</strong>3:00 min Plank";
    return;
  }
  goal.innerHTML='<div><small>Kraft &amp; Stabilität · 2027</small><strong>Getting Stronger</strong></div>';
  if(localPhotoURL){
    const img=document.createElement("img");
    img.alt="Persönliches Zielbild";img.src=localPhotoURL;
    goal.prepend(img);
  }
}
function goalStorage(action,value){
  return new Promise((resolve,reject)=>{
    const opening=indexedDB.open("superPaul.deviceOnly",1);
    opening.onupgradeneeded=()=>opening.result.createObjectStore("images");
    opening.onerror=()=>reject(opening.error);
    opening.onblocked=()=>reject(new Error("blocked"));
    opening.onsuccess=()=>{
      const db=opening.result;
      try{
        const tx=db.transaction("images",action==="get"?"readonly":"readwrite");
        const images=tx.objectStore("images");
        const req=action==="put"?images.put(value,"strength"):images[action]("strength");
        tx.oncomplete=()=>{db.close();resolve(req.result);};
        tx.onabort=()=>{db.close();reject(tx.error);};
      }catch(error){db.close();reject(error);}
    };
  });
}
async function configurePhoto(){
  const file=document.getElementById("localGoalFile"),preview=document.getElementById("localGoalPreview");
  const remove=document.getElementById("removeLocalGoal"),status=document.getElementById("localGoalStatus");
  function display(blob){
    if(localPhotoURL)URL.revokeObjectURL(localPhotoURL);
    localPhotoURL=blob?URL.createObjectURL(blob):"";
    if(blob)preview.src=localPhotoURL;else preview.removeAttribute("src");
    preview.hidden=remove.hidden=!blob;
    showStrengthGoal(todayKey());
  }
  file.disabled=true;
  try{display(await goalStorage("get"));}catch{status.textContent="Lokaler Bildspeicher nicht verfügbar.";}
  file.disabled=false;
  file.onchange=async()=>{
    const source=file.files[0];file.value="";
    if(!source)return;
    const blob=source.slice(0,source.size,source.type);
    const url=URL.createObjectURL(blob);
    remove.disabled=file.disabled=true;
    try{
      const probe=new Image();probe.src=url;await probe.decode();
      await goalStorage("put",blob);display(blob);
      status.textContent=todayKey()<"2027"?"Lokal gespeichert. Ab 1. Januar 2027 im Ziel sichtbar.":"Zielbild lokal gespeichert.";
    }catch{status.textContent="Bild konnte nicht gespeichert werden. Bitte JPEG oder PNG auswählen und freien Speicher prüfen.";}
    finally{URL.revokeObjectURL(url);remove.disabled=file.disabled=false;}
  };
  remove.onclick=async()=>{
    try{await goalStorage("delete");display(null);status.textContent="Lokales Zielbild entfernt.";}
    catch{status.textContent="Bild konnte nicht entfernt werden.";}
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
