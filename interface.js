(()=>{
 const $=s=>document.querySelector(s);
 const shapes={
 overview:'<rect x="3" y="5" width="18" height="16" rx="4"/><path d="M7.5 3v4m9-4v4M3 10h18m-13 5h.3m3.7 0h.3m3.7 0h.3"/>',
 strength:'<path d="M3 9v6m18-6v6M1 12h2m18 0h2M8 12h8"/><rect x="4" y="6" width="4" height="12" rx="1.6"/><rect x="16" y="6" width="4" height="12" rx="1.6"/>',
 running:'<circle cx="15.5" cy="4" r="1.6" fill="currentColor"/><path d="m5 10 3-3 5 .6 3.2 4H21M13 8l-3 6 5 2.5.8 5m-6-8-3.1 4.7H2"/>',
 history:'<path d="M4 20v-6m5 6V9m6 11V4m5 16V8" stroke-width="3.1"/>',
 settings:'<circle cx="12" cy="12" r="3.5"/><path d="m9.7 4 .5-2h3.6l.5 2 2.1.9 1.8-1 2.3 2.5-1 1.8.8 2 1.8.4v3l-1.9.5-.8 2 1 1.8-2.4 2.4-1.8-1-2 .8-.5 2H10l-.5-2-2-.8-1.8 1-2.4-2.5 1-1.8-.8-2-1.6-.4v-3.3l1.8-.4.8-2-1-1.8L6 3.8l1.7 1Z"/>',
 moon:'<path d="M20 15.3A9 9 0 0 1 8.7 4a8.6 8.6 0 1 0 11.3 11.3Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'
 };
 const icon=k=>'<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">'+shapes[k]+'</svg>';
 document.querySelectorAll("[data-page-target]").forEach(b=>{b.querySelector(".nav-icon").innerHTML=icon(b.dataset.pageTarget);});
 function theme(){
   const dark=document.documentElement.dataset.theme==="dark";
   $("#themeBtn").innerHTML=icon(dark?"sun":"moon");
   $('meta[name="theme-color"]').content=dark?"#000000":"#f2f2f7";
 }
 theme();$("#themeBtn").addEventListener("click",theme);
 const dialog=$("#guide"),body=$("#guideBody");
 function present(title,...content){
   $("#guideTitle").textContent=title;
   body.replaceChildren(...content);body.scrollTop=0;
   if(!dialog.open)dialog.showModal();
   $("#guideClose").focus({preventScroll:true});
 }
 $("#guideClose").onclick=()=>dialog.close();
 dialog.addEventListener("close",()=>body.replaceChildren());
 dialog.addEventListener("click",e=>{
   const b=dialog.getBoundingClientRect();
   if(e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dialog.close();
 });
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
   const back=tag("button","Alle Übungen");back.type="button";back.onclick=library;content.push(back);
   present(name,...content);
 }
 function library(){
   const list=tag("div","");list.className="move-list";
   const seen=new Set();
   for(const [id,m] of Object.entries(moves).sort((a,b)=>a[1].name.localeCompare(b[1].name,"de"))){
     const key=aliases[id]||id;if(seen.has(key)&&id!=="clock-reach"&&id!=="star-reach")continue;
     seen.add(key);
     const button=tag("button",m.name);button.type="button";button.dataset.move=id;list.append(button);
   }
   present("Übungen",tag("p","Kraft & Stabilität · 2026 und 2027. Fotos werden beim Öffnen von externen Seiten geladen."),list);
 }
 $("#allMoves").onclick=library;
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
   const row=tag("div",txt);row.className="info-row";note.before(row);explain(row,[note],txt);
 }
 for(const fold of document.querySelectorAll(".fold")){
   const key="sp.fold."+fold.id;
   try{if(!fold.open)fold.open=localStorage.getItem(key)==="1";}catch{}
   fold.addEventListener("toggle",()=>{try{localStorage.setItem(key,fold.open?"1":"0");}catch{}});
 }
})();
