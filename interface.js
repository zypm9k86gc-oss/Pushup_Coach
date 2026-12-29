(()=>{
 const $=s=>document.querySelector(s);
 const shapes={
 overview:'<rect x="2.5" y="4.3" width="19" height="17.2" rx="3.6"/><path d="M7.5 2.5V6m9-3.5V6M3 9h18"/><path stroke-width="2.4" d="M7.5 13h.05m4.45 0h.05m4.45 0h.05m-9.05 4h.05m4.45 0h.05"/>',
 strength:'<g fill="currentColor" stroke="none"><rect x=".6" y="10.6" width="22.8" height="2.8" rx="1.4"/><rect x="2.4" y="7" width="2.7" height="10" rx="1.35"/><rect x="18.9" y="7" width="2.7" height="10" rx="1.35"/></g><rect x="6.4" y="5" width="2.4" height="14" rx="1.2"/><rect x="15.2" y="5" width="2.4" height="14" rx="1.2"/>',
 running:'<circle cx="15.5" cy="3.2" r="2.1" fill="currentColor" stroke="none"/><path stroke-width="2.3" d="M5 10.5 8 7l4.8.2 3.4 4.2 4.2-.4M10 13.3l4.9 2.5 1.1 5.5m-6-8-3.4 4.6L2 17.6"/><path d="m12.9 7.6-3 5.5" stroke-width="3.6"/>',
 history:'<path d="M4.5 19v-6m5 6V7m5 12V3.5m5 15.5v-9" stroke-width="3.4"/>',
 settings:'<circle cx="12" cy="12" r="8.1"/><circle cx="12" cy="12" r="3.3"/><g stroke-width="2.8">'+Array.from({length:10},(_,i)=>'<path transform="rotate('+i*36+' 12 12)" d="M12 2v1.7"/>').join("")+'</g>',
 moon:'<path d="M20 15.3A9 9 0 0 1 8.7 4a8.6 8.6 0 1 0 11.3 11.3Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'
 };
 const icon=k=>'<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">'+shapes[k]+'</svg>';
 document.querySelectorAll("[data-page-target]").forEach(b=>{b.querySelector(".nav-icon").innerHTML=icon(b.dataset.pageTarget);});
 // Store the tab symbol on the card so it survives a change of training year.
 for(const sport of ["strength","running"]){
   const svg=icon(sport).replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" ');
   $("#page-"+sport+" .season-goal").style.setProperty("--goal-icon",'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');
 }
 function theme(){
   const dark=document.documentElement.dataset.theme==="dark";
   $("#themeBtn").innerHTML=icon(dark?"sun":"moon");
   $('meta[name="theme-color"]').content=dark?"#000000":"#f2f2f7";
 }
 theme();$("#themeBtn").addEventListener("click",theme);
 function popup(id,titleId,contentId,closeId){
   const dialog=$(id),body=$(contentId),close=$(closeId);
   close.onclick=()=>dialog.close();
   dialog.addEventListener("close",()=>{if(!dialog.open)body.replaceChildren();});
   dialog.addEventListener("click",e=>{
     const r=dialog.getBoundingClientRect();
     if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
   });
   return (title,...content)=>{
     $(titleId).textContent=title;
     body.replaceChildren(...content);
     if(!dialog.open)dialog.showModal();
     body.scrollTop=0;
   };
 }
 const present=popup("#guide","#guideTitle","#guideBody","#guideClose");
 const exercise=popup("#exerciseDialog","#exerciseTitle","#exerciseBody","#exerciseClose");
 function tag(name,txt){
   const el=document.createElement(name);el.textContent=txt;return el;
 }
 const aliases={"clock-reach":"star-reach","step-down":"step","reverse-lunge":"split","calf-single":"calf","split-squat":"lunge","rdl-single-light":"rdl-single","jump-single-place":"jump-double","jump-single-side":"step-stick"};
 const moves={
   pushups:{name:"Liegestütze",description:"Hände etwas weiter als schulterbreit aufsetzen. Körper in einer Linie halten, Brust kontrolliert absenken und wieder hochdrücken."},
   plank:{name:"Plank",description:"Unterarme aufstützen, Ellenbogen unter den Schultern. Bauch und Gesäß anspannen, ruhig atmen und die Hüfte in einer Linie mit Schultern und Fersen halten."},
   ...KNEE_LIBRARY
 };
 for(let i=1;i<=21;i++)for(const ex of circuit("2027-01-"+String(i).padStart(2,"0")).exercises)moves[ex.id]=ex;
 function showMove(key,btn){
   const item=moves[key],name=item?.name||btn.getAttribute("aria-label").replace(/ erklären$/,"");
   const desc=btn.closest(".exercise-battery-card")?.querySelector("template")?.content.textContent||item?.description;
   const content=[tag("p",desc||"")],images=movementPhotos[aliases[key]||key];
   if(images){
     const img=document.createElement("img"),link=tag("a","Fotoquelle"),fig=tag("figure","");
     img.referrerPolicy="no-referrer";img.alt=name+" · Beispiel zur Ausführung";
     link.rel="noopener noreferrer";link.target="_blank";
     fig.append(img,link);
     function load(n){
       const [url,src]=images[n];link.href=src;link.textContent="Foto · "+new URL(src).hostname.replace(/^www\./,"")+" ↗";
       img.onerror=()=>{if(n+1<images.length)load(n+1);else{img.remove();link.textContent="Foto extern öffnen ↗";}};
       img.src=url;
     }
     load(0);content.unshift(fig);
   }
   exercise(name,...content);
 }
 function library(){
   const list=tag("div","");list.className="move-list";
   const seen=new Set();
   for(const [id,m] of Object.entries(moves).sort((a,b)=>a[1].name.localeCompare(b[1].name,"de"))){
     const key=aliases[id]||id;if(seen.has(key)&&id!=="clock-reach"&&id!=="star-reach")continue;
     seen.add(key);
     const button=tag("button",m.name);button.type="button";button.dataset.move=id;list.append(button);
   }
   $("#movesPage").append(tag("p","Kraft & Stabilität · 2026 und 2027. Fotos werden beim Öffnen von externen Seiten geladen."),list);
 }
 library();
 $("#allMoves").onclick=()=>window.spPages.open("movesPage");
 function runningLibrary(){
   const list=tag("div","");list.className="move-list run-library";
   const types=["Lockere Dauerläufe","Tempo & Intervalle","Lange Läufe","Ausdauer-Tests","Wettkampf"];
   const groups=types.map(()=>new Map());
   for(const run of RUN_SESSIONS){
     const idx=run.race?4:run.benchmark?3:run.kind==="long"?2:run.kind==="easy"||run.steps.every(x=>x.kind==="easy")?0:1;
     const key=JSON.stringify([run.title,run.km,run.detail,run.steps]);
     if(!groups[idx].has(key))groups[idx].set(key,{run,weeks:[]});
     groups[idx].get(key).weeks.push(run.week);
   }
   groups.forEach((group,i)=>{
     if(!group.size)return;
     list.append(tag("h3",types[i]));
     for(const {run,weeks} of [...group.values()].sort((a,b)=>a.run.km-b.run.km)){
       const btn=tag("button",""),label=tag("span","");
       btn.type="button";btn.dataset.runGuide=run.id;
       const dates=(weeks.length>1?"Wochen ":"Woche ")+weeks.join(", ");
       label.append(tag("strong",run.title),tag("small",formatRunKm(run.km)+(run.optional?" · optional":"")+" · "+(weeks.length>1?weeks.length+" Termine":dates)));
       btn.append(label);
       btn.onclick=()=>{
         const steps=tag("ol","");steps.className="run-steps";
         for(const step of run.steps)steps.append(tag("li",describeStep(step)));
         exercise(run.title,tag("strong",formatRunKm(run.km)+" · "+dates),tag("p",run.detail),steps);
       };
       list.append(btn);
     }
   });
   $("#runsPage").append(tag("p","Lauftrainings aus allen 24 Wochen. Gleiche Einheiten sind zusammengefasst."),list);
 }
 runningLibrary();
 $("#allRuns").onclick=()=>window.spPages.open("runsPage");
 document.addEventListener("click",e=>{const btn=e.target.closest("[data-move]");if(btn)showMove(btn.dataset.move,btn);});
 function explain(heading,notes,title){
   if(!heading||!notes.length)return;
   const b=tag("button","");b.type="button";b.className="info";
   const name=title||heading.textContent.trim();
   b.setAttribute("aria-label","Info zu "+name);
   b.onclick=()=>present(name,...notes.map(n=>{
     const x=tag("p","");x.append(...Array.from(n.childNodes,a=>a.cloneNode(true)));return x;
   }));
   notes.forEach(n=>{n.hidden=true;n.classList.add("info-hidden");});
   heading.append(b);
 }
 for(const page of document.querySelectorAll(".page-heading")){
   explain(page.querySelector("h1"),Array.from(page.querySelectorAll(":scope > p")));
 }
 explain($(".plan-control-card .label"),[$("#planControlDetail")],"Trainingsplan");
 for(const node of document.querySelectorAll(".card > .entry-heading,.backup-section > .entry-heading")){
   const p=node.nextElementSibling||node.parentElement.nextElementSibling;
   if(p?.matches("p.entry-note:not([id]):not([role]), p.history-help")&&!p.textContent.startsWith("Wichtig"))explain(node,[p]);
 }
 explain($(".yearNotes strong"),[$(".yearNotes p")]);
 for(const [selector,heading,txt] of [
   ["#reminderFold > p.entry-note","#reminderFold","Zeitplan"],
   ["#cloudFold > p.entry-note","#cloudFold","Konto und Geräte"],
   ["#automaticFold > p.entry-note","#automaticFold","Speicherung"],
   ["#localBackupsFold > p.entry-note","#localBackupsFold","Wiederherstellung"],
   ["#externalFold > p.entry-note","#externalFold","Export und Import"],
   ["#toGarmin > p.entry-note","#toGarmin","Übertragung zum Mac"],
   ["#fold-garmin-card > p.entry-note:not([id])","#fold-garmin-card","Garmin-Import"],
   ["#fold-coach-report-card > p:first-of-type","#fold-coach-report-card","Trainingsbericht"],
   ["#exportFit + p","#exportFit","FIT-Datei"]
 ]){
   const note=$(selector);if(!note)continue;
   const row=tag("div",txt);row.className="info-row";note.before(row);
   const notes=heading==="#reminderFold"?[note,...document.querySelectorAll("#reminderFold .reminder-setting-help,#reminderFold .push-device-help")]:[note];
   explain(row,notes,txt);
 }
})();

// Let each value use the space left by its own label.
for(const list of document.querySelectorAll("#cloudFold .backup-metadata,#automaticFold .backup-metadata")){
 for(const label of list.querySelectorAll("dt")){
   const value=label.nextElementSibling,row=document.createElement("div");
   row.className="backup-pair";
   label.before(row);
   row.append(label,value);
 }
}
