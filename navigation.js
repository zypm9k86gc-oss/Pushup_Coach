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
   if(d.id==="fold-garmin-card")return "Aus Garmin importieren";
   if(d.id==="toGarmin")return "An Garmin senden";
   if(d.matches(".run-upcoming-detail"))return s.querySelector("strong").textContent+" · "+s.querySelector(".run-upcoming-date").textContent;
   if(d.matches(".run-stretch-history-detail"))return "Dehnen · "+s.querySelector("strong").textContent;
   return s.textContent.trim();
 };
 let page=rootPage(),path=[],current=null,restoring=false,finishTarget=null,anim=null;
 const snap=()=>({page:page.dataset.page,path,scroll:window.scrollY,
   workout:current?.id==="workoutPreview"?[current.dataset.kind,current.dataset.key]:null});
 const save=(value=snap(),push=false)=>{
   const state={...history.state,superPaulPage:value};
   if(push)history.pushState(state,"");else history.replaceState(state,"");
 };
 history.scrollRestoration="manual";
 function paint(d,dir=0){
   cancelSlide();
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
   document.title=d?title.textContent+" · SuperPaul":"SuperPaul";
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
   d.prepareView?.();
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
   if(event.detail&&performance.now()<blockClickUntil){event.preventDefault();event.stopImmediatePropagation();return;}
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
       if(child.id==="workoutPreview"){
         if(!state.workout)break;
         const [kind,key]=state.workout;
         child.dataset.kind=kind;child.dataset.key=key;
         prepareWorkoutPreview(kind,key);
       }
       child.prepareView?.();
       d=child;
     }
     paint(d,dir);
     window.scrollTo(0,state.scroll||0);
     if(finishTarget){
       byId(finishTarget)?.scrollIntoView({block:"center"});finishTarget=null;
     }else if(dir<0&&old?.isConnected)(byId(old.dataset.trigger)||menu(old))?.focus({preventScroll:true});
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

 // Only the two neighbouring views participate in a drag. Keep the tab bar still.
 const tabs=Array.from(main.querySelectorAll(".page-switcher-btn"),b=>byId("page-"+b.dataset.pageTarget));
 let drag=null,settling=null;
 const offset=x=>"translate3d("+x+"px,0,0)";
 function clearDrag(){
   const a=drag;
   drag=null;
   if(!a)return;
   if(a.frame)cancelAnimationFrame(a.frame);
   if(a.next){
     for(const view of [a.from,a.next]){
       view.classList.remove("sp-drag","sp-preview");
       for(const prop of ["--slide","--left","--top","--width"])view.style.removeProperty(prop);
     }
   }
 }
 function cancelSlide(){
   if(settling){
     for(const animation of settling)animation.cancel();
     settling=null;
   }
   clearDrag();
 }
 function drawDrag(){
   const a=drag;
   if(!a)return;
   a.frame=0;
   a.from.style.setProperty("--slide",offset(a.dx));
   a.next.style.setProperty("--slide",offset(a.dx+a.step*a.width));
 }
 // Register before the first touch. WebKit may deliver non-cancelable moves.
 let blockClickUntil=0;
 document.addEventListener("touchstart",e=>{
   blockClickUntil=0;
   if(settling)return;
   clearDrag();
   if(current||modal()||e.touches.length!==1||
      !(main.contains(e.target)||e.target===document.body||e.target===document.documentElement)||
      e.target.closest("input,textarea,select,[contenteditable],.weekly-bars,.backup-pair dd")||
      document.activeElement?.matches("input,textarea,select")||window.visualViewport?.scale>1.05)return;
   const t=e.touches[0];
   drag={from:page,x:t.clientX,y:t.clientY,time:e.timeStamp,width:innerWidth,dx:0};
 },{passive:true,capture:true});
 function moveTab(t,e){
   const a=drag;
   if(!a||settling)return;
   if(current||modal()||!t)return clearDrag();
   const x=t.clientX-a.x,y=Math.abs(t.clientY-a.y);
   if(!a.next){
     if(Math.max(Math.abs(x),y)<8)return;
     if(y>Math.abs(x)*1.12)return clearDrag();
     if(Math.abs(x)<y*1.12)return;
     a.step=x<0?1:-1;
     a.next=tabs[tabs.indexOf(page)+a.step];
     if(!a.next)return clearDrag();
     if(!reduced.matches){
       const box=page.getBoundingClientRect();
       a.next.style.setProperty("--width",box.width+"px");
       a.next.style.setProperty("--left",box.left+"px");
       a.next.style.setProperty("--top",box.top+scrollY+"px");
       a.next.classList.add("sp-preview","sp-drag");
       page.classList.add("sp-drag");
     }
   }
   if(e.cancelable)e.preventDefault();
   a.dx=-a.step*Math.max(0,Math.min(a.width,-a.step*x));
   if(!reduced.matches&&!a.frame)a.frame=requestAnimationFrame(drawDrag);
 }
 document.addEventListener("touchmove",e=>{
   if(!drag||settling)return;
   if(e.touches.length!==1)return clearDrag();
   moveTab(e.touches[0],e);
 },{capture:true,passive:false});
 document.addEventListener("touchend",e=>{
   const a=drag;
   if(!a||settling)return;
   if(e.touches.length||current||modal())return clearDrag();
   // A fast flick may provide its only useful coordinate on lift.
   moveTab(e.changedTouches[0],e);
   if(!drag||!a.next)return clearDrag();
   blockClickUntil=performance.now()+400;
   const distance=Math.abs(a.dx);
   const commit=distance>=Math.min(80,a.width*.17)||
     (distance>=34&&distance/Math.max(1,e.timeStamp-a.time)>.32);
   function finish(){
     const next=a.next.dataset.page;
     cancelSlide();
     if(commit)setActivePage(next);
   }
   if(reduced.matches||!page.animate)return finish();
   if(a.frame)cancelAnimationFrame(a.frame);
   drawDrag();
   const end=commit?-a.step*a.width:0;
   const opts={duration:Math.min(260,145+Math.abs(end-a.dx)*.4),easing:"cubic-bezier(.22,.75,.22,1)",fill:"forwards"};
   settling=[page,a.next].map((view,i)=>{
     const shift=i*a.step*a.width;
     return view.animate([{transform:offset(a.dx+shift)},{transform:offset(end+shift)}],opts);
   });
   settling[0].onfinish=()=>{if(drag===a)finish();};
 },{capture:true,passive:false});
 document.addEventListener("touchcancel",cancelSlide,{capture:true,passive:true});
 window.addEventListener("resize",()=>{if(drag&&drag.width!==innerWidth)cancelSlide();});
 window.addEventListener("pagehide",cancelSlide);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelSlide();});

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
 // Original 24-point symbols, with a continuous rounded tile and two-tone layers.
 const fill=d=>'<path fill="white" fill-rule="evenodd" stroke="none" d="'+d+'"/>';
 const line=(d,w=2)=>'<path d="'+d+'" stroke-width="'+w+'"/>';
 const disk=(r=10)=>'<circle cx="12" cy="12" r="'+r+'" fill="white" stroke="none"/>';
 const cut=(d,w=2)=>'<path d="'+d+'" stroke="currentColor" stroke-width="'+w+'"/>';
 const calendar=fill("M5 4h14q3 0 3 3v12q0 3-3 3H5q-3 0-3-3V7q0-3 3-3Z")+cut("M3 9h18 M7 3v3 M17 3v3 M7 13h.1 M12 13h.1 M17 13h.1 M7 17h.1 M12 17h.1",1.9);
 const pulse="M2.5 12h4.8l3.2-8 3.3 16 3.1-9 1.4 3H22";
 const arrow=up=>disk(10.6)+cut(up?"M12 18V6 M7 11l5-5 5 5":"M12 6v12 M7 13l5 5 5-5",2.35);
 const icons={
  reminderFold:["#ff6a63","#f21d45",fill("M12 1a1.6 1.6 0 0 1 1.6 1.6V3C21 5 17 13 22 17q.8 2-2 2H4q-2.8 0-2-2C7 13 3 5 10.4 3v-.4A1.6 1.6 0 0 1 12 1M9.3 20.3h5.4a2.8 2.8 0 0 1-5.4 0")],
  pushFold:["#52bdff","#0068f3",line("M8 3h8q2 0 2 2v14q0 2-2 2H8q-2 0-2-2V5q0-2 2-2 M10.5 18.5h3",1.8)+'<circle cx="17.5" cy="6" r="5" stroke="currentColor" fill="#ff453a" stroke-width="1.5"/>'],
  cloudFold:["#6ad5ff","#007aff",fill("M6 19a5.4 5.4 0 1 1-.2-10.8A6.8 6.8 0 0 1 19 9a5 5 0 1 1 0 10Z")],
  automaticFold:["#5eeb8d","#13af54",line("M4 10a8.6 8.6 0 1 1 .8 6.8 M3 4v6h6 M12 7v5l3 2",2.2)],
  localBackupsFold:["#aa89ff","#6340d8",fill("M4 8h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2v-9q0-2 2-2")+line("M5 5h14 M8 2h8",1.6)+cut("M9 12h6")],
  externalFold:["#50d5ff","#0088ed",line("M5 10H4q-1 0-1 2v7q0 2 2 2h14q2 0 2-2v-7q0-2-1-2h-1 M12 15V2 M7.5 6.5 12 2l4.5 4.5",2.25)],
  overdueFold:["#ffcd48","#ff8400",disk()+cut("M12 6v6l4 2.6",2.4)],
  strengthHistoryFold:["#ff678c","#ef1457",line("M2 10v4m20-4v4M5 7v10M8 5v14M16 5v14M19 7v10M8 12h8",2.45)],
  benchmarkFold:["#ffd33f","#ff7b05",line("M11 2h3 M12.5 2v3 M18.5 7l2-2",2.3)+fill("M21 13.5a9 9 0 1 1-18 0 9 9 0 1 1 18 0")+cut("M12 8v5.5l4-3",1.9)],
  garminHistoryFold:["#47bfff","#0064e9",line(pulse,2.4)],
  stretchHistoryFold:["#51e5b7","#00ac86",fill("M15 4a3 3 0 1 1-6 0 3 3 0 1 1 6 0")+line("M3 7l9 4 9-4 M12 10v5l-6 6 M12 15l6 6",2.9)],
  totalsFold:["#aa83ff","#6552e1",line("M5 19v-6 M12 19V5 M19 19V9",4.4)],
  checkpointsFold:["#ffb545","#ff6900",fill("M4 3Q8 1 13 3T21 3V15Q17 17 13 15T4 15Z")+line("M4 4v17",2.2)],
  weeklyFold:["#51befd","#0067e7",line("M3 4v16h18 M6 15l5-6 4 3 6-7",2.3)],
  toGarmin:["#52baff","#0065fa",arrow(true)],
  "fold-garmin-card":["#64e78e","#0cb151",arrow(false)],
  manualFold:["#ffcc42","#ff8500",fill("M3 21l1-5L16 4l4 4L8 20Z M17 3l1-1q1-1 2 0l2 2q1 1 0 2l-1 1Z")],
  analysisFold:["#9785ff","#5642d7",line(pulse,2.5)],
  "fold-coach-report-card":["#52dbea","#0397b5",fill("M16.6 6.5a4.6 4.6 0 1 1-9.2 0 4.6 4.6 0 1 1 9.2 0 M3 20q0-7 9-7t9 7q0 1.5-2 1.5H5Q3 21.5 3 20")],
  "fold-run-upcoming-card":["#4cb5ff","#0071f3",calendar],
  photoPage:["#ff719e","#df2467",line("M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2Z M3 17l6-6 5 5 3-3 4 4 M16 8h.1")],
  runGoalPage:["#ff6b85","#f4184c",disk(10.6)+cut("M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M12 12h.01",2.7)]
 };
 icons.manualStrength=icons.manualFold;
 icons.photoPage=icons.runGoalPage;
 for(const [id,[top,bottom,glyph]] of Object.entries(icons)){
   const host=byId(id);if(!host)continue;
   const row=menu(host);
   row.classList.add("sp-link");
   row.insertAdjacentHTML("afterbegin",'<svg aria-hidden="true" style="color:'+bottom+';background:linear-gradient(165deg,'+top+','+bottom+' 88%)" viewBox="0 0 24 24" fill="none" stroke="white" stroke-linejoin="round" stroke-linecap="round">'+glyph+'</svg>');
 }
 const prior=history.state?.superPaulPage;
 if(byId("cloudFold").open&&page.id==="page-settings"){byId("cloudFold").open=false;open("cloudFold");}
 else if(prior?.page===page.dataset.page&&prior.path.length)restore(prior,0);
 else save();
})();
