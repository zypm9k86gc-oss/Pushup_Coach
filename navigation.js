// Keep the original controls mounted, including form values and event listeners.
(()=>{
 "use strict";
 const byId=id=>document.getElementById(id);
 const main=document.querySelector("main.app"),bar=byId("subBar"),title=byId("subTitle");
 const history=window.history, reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const key=d=>d.id||d.dataset.route;
 const rootPage=()=>main.querySelector(".page-view:not([hidden])");
 const menu=d=>d.querySelector(":scope > summary");
 const ancestors=d=>{
   const items=[];
   for(let p=d;p;p=p.parentElement?.closest("details"))items.unshift(p);
   return items;
 };
 const find=(page,k)=>Array.from(page.querySelectorAll("details")).find(d=>key(d)===k);
 const label=d=>{
   const s=menu(d);
   if(d.matches(".run-upcoming-detail"))return s.querySelector("strong").textContent+" · "+s.querySelector(".run-upcoming-date").textContent;
   if(d.matches(".run-stretch-history-detail"))return "Dehnen · "+s.querySelector("strong").textContent;
   return s.textContent.trim();
 };
 let page=rootPage(),path=[],current=null,restoring=false,finishTarget=null,anim=null;
 const snap=()=>({page:page.dataset.page,path,scroll:window.scrollY});
 const save=(value=snap(),push=false)=>{
   const state={...history.state,superPaulPage:value};
   if(push)history.pushState(state,"");else history.replaceState(state,"");
 };
 history.scrollRestoration="manual";
 function paint(d,dir=0){
   observer.disconnect();
   anim?.cancel();
   for(const el of main.querySelectorAll(".sp-trail,.sp-screen")){
     el.classList.remove("sp-trail","sp-screen");
     if(el.tagName==="DETAILS"&&(!d||!el.contains(d)))el.open=false;
   }
   current=d;
   path=d?ancestors(d).map(key):[];
   main.classList.toggle("sp-deep",!!d);
   bar.hidden=title.hidden=!d;
   if(d){
     for(let p=d;p&&p!==main;p=p.parentElement){
       p.classList.add(p===d?"sp-screen":"sp-trail");
       if(p.tagName==="DETAILS")p.open=true;
     }
     observer.observe(page,{subtree:true,childList:true,attributes:true,attributeFilter:["hidden"]});
     const parent=d.parentElement.closest("details");
     byId("subParent").textContent=parent?label(parent):page.querySelector("h1").textContent;
     title.textContent=label(d);
     const activity=d.closest(".garmin-run");
     if(activity)title.textContent+=" · "+activity.querySelector("small").textContent;
   }
   document.title=d?title.textContent+" · Super Paul":"Super Paul";
   if(dir&&!reduced.matches&&page.animate){
     anim=page.animate([{transform:"translateX("+(dir>0?"36%":"-15%")+")",opacity:.25},
       {transform:"translateX(0)",opacity:1}],{duration:245,easing:"cubic-bezier(.2,.8,.25,1)"});
   }
 }
 function root(next){
   if(restoring)return;
   paint(null);
   page=byId("page-"+next);
   save({...snap(),scroll:0});
 }
 function open(id){
   const d=typeof id==="string"?byId(id):id;
   if(!d||d===current||!page.contains(d))return;
   save();
   // An action can link directly to a nested form. Give every parent a back entry.
   const chain=ancestors(d);
   for(let i=path.length;i<chain.length-1;i++)
     save({page:page.dataset.page,path:chain.slice(0,i+1).map(key),scroll:0},true);
   paint(d,1);
   window.scrollTo(0,0);
   save(snap(),true);
   title.focus({preventScroll:true});
 }
 function back(){
   if(current)history.back();
 }
 function finish(id){
   if(!current){byId(id)?.scrollIntoView({block:"center"});return;}
   finishTarget=id;
   back();
 }
 window.spPages={root,open,finish};
 main.addEventListener("click",event=>{
   const summary=event.target.closest(".page-view details > summary");
   if(!summary||event.target.closest("button,a,input,select"))return;
   event.preventDefault();
   open(summary.parentElement);
 },true);
 byId("subBack").onclick=back;
 const modal=()=>document.querySelector("dialog[open]");
 document.addEventListener("keydown",event=>{
   if(event.key==="Escape"&&current&&!modal()&&!event.defaultPrevented)back();
 });
 function restore(state,dir){
   const old=current;
   restoring=true;
   try{
     if(page.dataset.page!==state.page){
       setActivePage(state.page,{scroll:false});
       page=rootPage();
     }
     let d=null;
     for(const k of state.path){
       const child=find(d||page,k);
       if(!child||child.closest("[hidden]"))break;
       d=child;
     }
     paint(d,dir);
     window.scrollTo(0,state.scroll||0);
     if(finishTarget){
       byId(finishTarget)?.scrollIntoView({block:"center"});finishTarget=null;
     }else if(dir<0&&old?.isConnected)menu(old)?.focus({preventScroll:true});
     else if(d)title.focus({preventScroll:true});
   }finally{restoring=false;}
 }
 window.addEventListener("popstate",e=>{
   const state=e.state?.superPaulPage;
   if(state)restore(state,state.path.length<path.length?-1:1);
 });
 // Reconnect only when an active dynamic row is replaced by a render.
 const observer=new MutationObserver(()=>{
   if(!current||current.isConnected&&!current.closest("[hidden]"))return;
   const state=snap();
   restore(state,0);save();
 });

 // Safari's own edge navigation cancels touch tracking. The fallback handles
 // standalone mode and browsers without a native back gesture.
 let start=null;
 function clearGesture(){
   start=null;
   document.removeEventListener("touchmove",track);
 }
 document.addEventListener("touchstart",e=>{
   clearGesture();
   const t=e.touches[0];
   start=current&&!modal()&&e.touches.length===1&&t.clientX<=32?
     {x:t.clientX,y:t.clientY,view:current}:null;
   if(start)document.addEventListener("touchmove",track,{passive:false});
 },{passive:true});
 function track(e){
   if(!start)return;
   const t=e.touches[0],x=t.clientX-start.x,y=Math.abs(t.clientY-start.y);
   if(e.touches.length!==1||x< -6||y>Math.max(14,x*.65)){start=null;return;}
   if(x>12&&e.cancelable)e.preventDefault();
 }
 document.addEventListener("touchcancel",clearGesture,{passive:true});
 document.addEventListener("touchend",e=>{
   const a=start;clearGesture();
   if(!a||current!==a.view||modal())return;
   const t=e.changedTouches[0],x=t.clientX-a.x;
   if(x>Math.min(96,innerWidth*.22)&&Math.abs(t.clientY-a.y)<x*.55)back();
 },{passive:true});
 // Coloured menu glyphs are decorative. Text remains the accessible name.
 const icons={
  reminderFold:["#ff3b4e","M5 10a7 7 0 0 1 14 0v5l2 3H3l2-3z M10 21h4"],
  pushFold:["#007aff","M9 3h6v18H9z M5 7q-4 5 0 10 M19 7q4 5 0 10"],
  cloudFold:["#1685ed","M7 18a5 5 0 0 1-1-10 6 6 0 0 1 12 1 4.5 4.5 0 0 1 0 9Z"],
  automaticFold:["#30af60","M4 10a8 8 0 1 1 1 7 M4 4v6h6 M12 7v5l3 2"],
  localBackupsFold:["#7260da","M4 9h16v11H4z M6 5h12 M9 13h6"],
  externalFold:["#009fcc","M4 12v8h16v-8 M12 15V3 M7 8l5-5 5 5"],
  overdueFold:["#ef8519","M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v5l4 2"],
  strengthHistoryFold:["#ec3861","M2 12h20 M5 7v10 M8 5v14 M16 5v14 M19 7v10"],
  benchmarkFold:["#ff8b14","M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M10 2h4 M12 2v4 M18 8l2-2 M12 14l3-4"],
  garminHistoryFold:["#007aff","M3 13h4l3-9 4 16 3-10 2 3h2"],
  stretchHistoryFold:["#24aa71","M14 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M3 7l9 4 9-4 M12 11v4l-6 6 M12 15l6 6"],
  totalsFold:["#6255d9","M5 20V10h3v10z M11 20V4h3v16z M17 20v-7h3v7z"],
  checkpointsFold:["#f58314","M5 21V4q4-2 7 0t7 0v10q-4 2-7 0t-7 0"],
  weeklyFold:["#1286dd","M3 4v16h18 M6 15l5-6 4 3 6-7"],
  toGarmin:["#007aff","M12 20V4 M5 11l7-7 7 7"],
  "fold-garmin-card":["#23ad69","M12 4v16 M5 13l7 7 7-7"],
  manualFold:["#ef8519","M4 16 16 4l4 4L8 20H4z M13 7l4 4"],
  analysisFold:["#6255da","M3 13h4l3-9 4 16 3-10 2 3h2"],
  "fold-coach-report-card":["#0f99b5","M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21q0-7 8-7t8 7z"],
  "fold-run-upcoming-card":["#007aff","M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M8 15h3"],
  photoPage:["#df3d70","M3 4h18v16H3z M3 17l6-6 5 5 3-3 4 4 M16 8h1"],
  runGoalPage:["#ec3861","M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0"]
 };
 for(const [id,[color,shape]] of Object.entries(icons)){
   const host=byId(id);if(!host)continue;
   const row=menu(host);
   row.classList.add("sp-link");
   row.insertAdjacentHTML("afterbegin",'<svg aria-hidden="true" style="background:'+color+'" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="'+shape+'"/></svg>');
 }
 const prior=history.state?.superPaulPage;
 if(byId("cloudFold").open&&page.id==="page-settings"){byId("cloudFold").open=false;open("cloudFold");}
 else if(prior?.page===page.dataset.page&&prior.path.length)restore(prior,0);
 else save();
})();
