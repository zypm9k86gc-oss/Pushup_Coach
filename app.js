
const PLAN_START = new Date("2026-08-17T00:00:00");
const GOAL_DATE = new Date("2026-12-31T23:59:59");
const PLAN_RESET_EFFECTIVE = "2026-11-01";
const PLAN_RESET_DATE = "2026-11-02";
const PLAN_GOAL_DATE = "2026-12-31";
const PLAN_RESET_PUSHUPS = 216;
const PLAN_RESET_PLANK = 173;
const PLAN_GOAL_PUSHUPS = 356;
const PLAN_GOAL_PLANK = 180;
const PLAN_CONTROL_VERSION = 33;

const targets = [
  {pushups:80, plank:70},
  {pushups:120, plank:105},
  {pushups:160, plank:135},
  {pushups:188, plank:159},
  {pushups:216, plank:173},
  {pushups:250, plank:189},
  {pushups:283, plank:205},
  {pushups:313, plank:219},
  {pushups:340, plank:232},
  {pushups:356, plank:180}
];

const checkpoints = [
  ["30.08.2026","90 Liegestütze / 80 s Plank"],
  ["20.09.2026","140 Liegestütze / 120 s Plank"],
  ["02.10.2026","216 Liegestütze / 2:53 Plank"],
  ["02.11.2026","Neustart auf Stand Anfang Oktober: 216 / 2:53"],
  ["13.11.2026","243 Liegestütze / 3:06 Plank"],
  ["27.11.2026","275 Liegestütze / 2:54 Plank"],
  ["11.12.2026","308 Liegestütze / 2:56 Plank"],
  ["25.12.2026","340 Liegestütze / 2:59 Plank"],
  ["31.12.2026","356 Liegestütze / 3:00 Plank"]
];

const RUN_WEEK_PLAN=[{"easyKm":5,"qualityKm":7,"qualityTitle":"Schwellenintervalle","qualityDetail":"2 km Einlaufen in HF-Zone 1–2. Danach 4 × 700 m bei 5:30–5:40 min/km; dazwischen je 300 m sehr locker in HF-Zone 1–2. Anschließend 1,3 km Auslaufen in HF-Zone 1–2.","longKm":10,"longDetail":"10 km durchgehend in deiner persönlichen HF-Zone 2. 6:00 min/km ist dein aktueller Referenzwert, aber die Herzfrequenz steuert die Einheit.","qualitySteps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":0.7,"paceMin":330,"paceMax":340},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.7,"paceMin":330,"paceMax":340},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.7,"paceMin":330,"paceMax":340},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.7,"paceMin":330,"paceMax":340},{"kind":"cooldown","km":1.3,"hrMin":98,"hrMax":136}]},{"easyKm":6,"qualityKm":7.8,"qualityTitle":"Längere Schwellenblöcke","qualityDetail":"2 km Einlaufen in HF-Zone 1–2. Danach 3 × 1 km bei 5:30–5:40 min/km; dazwischen je 400 m sehr locker in HF-Zone 1–2. Anschließend 2 km Auslaufen in HF-Zone 1–2.","longKm":12,"longDetail":"12 km in HF-Zone 2. Möglichst gleichmäßige Herzfrequenz; bei Anstiegen Tempo reduzieren statt die Zone zu verlassen.","qualitySteps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":330,"paceMax":340},{"kind":"recovery","km":0.4,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":330,"paceMax":340},{"kind":"recovery","km":0.4,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":330,"paceMax":340},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"easyKm":6.5,"qualityKm":6,"qualityTitle":"Lockerer Lauf vor dem 5-km-Test","qualityDetail":"2 km Einlaufen in HF-Zone 1–2 (98–136 bpm). Danach 3 km locker in HF-Zone 2 (117–136 bpm). Anschließend 1 km Auslaufen in HF-Zone 1–2. Keine Intervalle vor dem Sonntagstest.","longKm":9,"longTitle":"Bestandsaufnahme (5 km)","longDetail":"9 km Gesamtdistanz. Standardisierter 5-km-Test: 2 km Einlaufen in HF-Zone 1–2 (98–136 bpm); anschließend 5 km Testlauf auf derselben flachen, möglichst exakt vermessenen Strecke, gleichmäßig zügig und möglichst konstant. Die ersten 1–2 km kontrolliert anlaufen und nicht sprinten; wenn die Pace stabil ist, im letzten Kilometer leicht steigern. Danach 2 km Auslaufen in HF-Zone 1–2 (98–136 bpm). Gesamt: 9 km. Ergebnis mit Gesamtzeit über 5 km, Distanz 5,00 km, Durchschnittspuls und Ø-Pace erfassen. Möglichst gleiche Strecke, Tageszeit und ähnliche Bedingungen verwenden. Der Test ersetzt an diesem Sonntag den Longrun.","benchmark":true,"qualitySteps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"easy","km":3,"hrMin":117,"hrMax":136},{"kind":"cooldown","km":1,"hrMin":98,"hrMax":136}]},{"easyKm":5,"qualityKm":6.6,"qualityTitle":"Entlastung mit kurzen Intervallen","qualityDetail":"2 km Einlaufen in HF-Zone 1–2. Danach 6 × 350 m bei 5:20–5:30 min/km; dazwischen je 300 m sehr locker in HF-Zone 1–2. Anschließend 1 km Auslaufen in HF-Zone 1–2.","longKm":10,"longDetail":"10 km sehr locker in HF-Zone 2. Entlastungswoche: den Umfang reduzieren und keine zusätzlichen schnellen Abschnitte ergänzen.","qualitySteps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"cooldown","km":1,"hrMin":98,"hrMax":136}]},{"easyKm":6.5,"qualityKm":6,"qualityTitle":"Lockerer Lauf vor dem 5-km-Test","qualityDetail":"2 km Einlaufen in HF-Zone 1–2 (98–136 bpm). Danach 3 km locker in HF-Zone 2 (117–136 bpm). Anschließend 1 km Auslaufen in HF-Zone 1–2. Keine Intervalle vor dem Sonntagstest.","longKm":9,"longDetail":"9 km Gesamtdistanz. Standardisierter 5-km-Test: 2 km Einlaufen in HF-Zone 1–2 (98–136 bpm); anschließend 5 km Testlauf auf derselben flachen, möglichst exakt vermessenen Strecke, gleichmäßig zügig und möglichst konstant. Die ersten 1–2 km kontrolliert anlaufen und nicht sprinten; wenn die Pace stabil ist, im letzten Kilometer leicht steigern. Danach 2 km Auslaufen in HF-Zone 1–2 (98–136 bpm). Gesamt: 9 km. Ergebnis mit Gesamtzeit über 5 km, Distanz 5,00 km, Durchschnittspuls und Ø-Pace erfassen. Möglichst gleiche Strecke, Tageszeit und ähnliche Bedingungen verwenden. Der Test ersetzt an diesem Sonntag den Longrun.","benchmark":true,"longTitle":"Bestandsaufnahme (5 km)","qualitySteps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"easy","km":3,"hrMin":117,"hrMax":136},{"kind":"cooldown","km":1,"hrMin":98,"hrMax":136}]},{"easyKm":7,"qualityKm":9.3,"qualityTitle":"800-Meter-Intervalle","qualityDetail":"2 km Einlaufen in HF-Zone 1–2. Danach 6 × 800 m bei 5:00–5:10 min/km; dazwischen je 300 m sehr locker in HF-Zone 1–2. Anschließend 1 km Auslaufen in HF-Zone 1–2.","longKm":15,"longDetail":"15 km in HF-Zone 2. Keine Tempoverschärfung am Ende; die Einheit dient dem aeroben Umfang.","qualitySteps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"cooldown","km":1,"hrMin":98,"hrMax":136}]}];
seasonRuns(RUN_WEEK_PLAN);
const RUN_PLAN_WEEK_START="2026-11-23";
const RUN_PLAN_GOAL_DATE="2027-05-08";
const RUN_BENCHMARK_DATES=["2026-12-13","2026-12-27","2027-01-10","2027-01-24","2027-02-07","2027-02-21","2027-03-07","2027-03-21","2027-04-04","2027-04-18","2027-05-02"];

const RUN_TARGET_PACE_SECONDS=284;
const RUN_HR_MAX=195;
const RUN_HR_ZONES=[
  {name:"Zone 1",percent:"50 bis &lt;60 %",min:98,max:116},
  {name:"Zone 2",percent:"60 bis &lt;70 %",min:117,max:136},
  {name:"Zone 3",percent:"70 bis &lt;80 %",min:137,max:155},
  {name:"Zone 4",percent:"80 bis &lt;90 %",min:156,max:175},
  {name:"Zone 5",percent:"90 bis 100 %",min:176,max:195}
];
function renderRunHeartRateZones(){
  const heading=document.querySelector("#runningHeartRateHeading");
  const box=document.querySelector("#runningHeartRateZones");
  if(heading)heading.textContent="HF-Zonen · HFmax "+RUN_HR_MAX+" bpm";
  if(!box)return;
  box.innerHTML=RUN_HR_ZONES.map(function(zone){
    return '<div class="run-hr-zone"><span>'+zone.name+'</span><small>'+zone.percent+' HFmax</small><strong>'+zone.min+'–'+zone.max+' bpm</strong></div>';
  }).join("");
}
function buildRunPlan(){
  const monday=new Date(RUN_PLAN_WEEK_START+"T12:00:00");
  const dayNames=["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"];
  return RUN_WEEK_PLAN.flatMap(function(week,index){
    const items=[
      {offset:1,kind:"easy",km:week.easyKm,title:"Zone-2-Dauerlauf",detail:"Optionaler dritter Lauf: "+week.easyKm+" km ausschließlich in deiner persönlichen Herzfrequenzzone 2. 6:00 min/km ist nur dein aktueller Pace-Referenzwert; maßgeblich ist die Pulszone deiner Uhr."},
      {offset:3,kind:"quality",km:week.qualityKm,title:week.qualityTitle,detail:week.qualityDetail+" Gesamtumfang: "+week.qualityKm+" km."},
      {offset:index===23?5:6,kind:"long",km:week.longKm,title:week.longTitle||(index===23?"Halbmarathon-Wettkampf":"Langer Lauf"),detail:week.longDetail,benchmark:week.benchmark===true}
    ];
    return items.map(function(item){
      const d=new Date(monday);d.setDate(d.getDate()+index*7+item.offset);
      return Object.assign({},item,{
        id:"run-w"+String(index+1).padStart(2,"0")+"-"+item.kind,
        week:index+1,date:dateKeyFromDate(d),dayName:dayNames[d.getDay()],
        optional:item.kind==="easy",race:index===23&&item.kind==="long",steps:item.kind==="quality"?week.qualitySteps:item.benchmark?[{kind:"warmup",km:2,hrMin:98,hrMax:136},{kind:"test",km:5},{kind:"cooldown",km:2,hrMin:98,hrMax:136}]:index===23&&item.kind==="long"?[{kind:"race",km:21.0975,paceMin:282,paceMax:286}]:[{kind:"easy",km:item.km,hrMin:117,hrMax:136}]
      });
    });
  });
}
const RUN_SESSIONS=buildRunPlan();
const RUN_STRETCHES=[
  {
    "id": "hip-flexor",
    "name": "Hüftbeuger im Ausfallschritt",
    "detail": "Becken leicht nach hinten kippen, Hüfte sanft nach vorn schieben · 30 Sekunden je Seite",
    "image": "https://images.pexels.com/photos/4803713/pexels-photo-4803713.jpeg?auto=compress&cs=tinysrgb&w=800",
    "source": "https://www.pexels.com/photo/4803713/",
    "credit": "Pexels · Foto 4803713"
  },
  {
    "id": "quadriceps",
    "name": "Quadrizeps im Stand",
    "detail": "Ferse Richtung Gesäß führen, Knie nebeneinander halten · 30 Sekunden je Seite",
    "image": "https://images.pexels.com/photos/7879934/pexels-photo-7879934.jpeg?auto=compress&cs=tinysrgb&w=800",
    "source": "https://www.pexels.com/photo/7879934/",
    "credit": "Pexels · Foto 7879934"
  },
  {
    "id": "hamstring",
    "name": "Beinrückseite",
    "detail": "Ein Bein leicht gestreckt nach vorn, Hüfte nach hinten schieben · 30 Sekunden je Seite",
    "image": "https://images.pexels.com/photos/6926025/pexels-photo-6926025.jpeg?auto=compress&cs=tinysrgb&w=800",
    "source": "https://www.pexels.com/photo/6926025/",
    "credit": "Pexels · Foto 6926025"
  },
  {
    "id": "glute",
    "name": "Gesäß / Figure-4",
    "detail": "Im Liegen Knöchel über das andere Knie legen und das Bein sanft heranziehen · 30 Sekunden je Seite",
    "image": "https://images.pexels.com/photos/8172911/pexels-photo-8172911.jpeg?auto=compress&cs=tinysrgb&w=800",
    "source": "https://www.pexels.com/photo/8172911/",
    "credit": "Pexels · Foto 8172911"
  },
  {
    "id": "calf",
    "name": "Wade an der Wand",
    "detail": "Hinteres Bein gestreckt halten, Ferse am Boden lassen; danach leicht gebeugtes Knie · 30 Sekunden je Variante",
    "image": "https://images.pexels.com/photos/4853031/pexels-photo-4853031.jpeg?auto=compress&cs=tinysrgb&w=800",
    "source": "https://www.pexels.com/photo/4853031/",
    "credit": "Pexels · Foto 4853031"
  },
  {
    "id": "adductors",
    "name": "Oberschenkelinnenseite / Schmetterling",
    "detail": "Im Sitzen Fußsohlen zusammenbringen, Knie entspannt nach außen sinken lassen. Nicht auf die Knie drücken · 30 Sekunden",
    "image": "https://images.pexels.com/photos/7593065/pexels-photo-7593065.jpeg?auto=compress&cs=tinysrgb&w=800",
    "source": "https://www.pexels.com/photo/cheerful-asian-woman-in-activewear-sitting-on-floor-7593065/",
    "credit": "Miriam Alonso · Pexels"
  },
  {
    "id": "hip-rotation",
    "name": "Hüftrotation im 90/90-Sitz",
    "detail": "Beide Knie bequem anwinkeln, ein Bein vorn und eines seitlich. Oberkörper sanft über das vordere Bein neigen · 30 Sekunden je Seite",
    "image": "https://api.army.mil/e2/c/images/2021/06/28/18c85d47/original.jpg",
    "source": "https://www.army.mil/article/247924/aj_maste_yoga_tips_for_a_healthy_deployment",
    "credit": "Staff Sgt. Daisy Broker · U.S. Army (amtliches Foto)"
  },
  {
    "id": "foot-sole",
    "name": "Fußsohle und Zehen",
    "detail": "Im Sitzen einen Fuß auf das andere Knie legen. Zehen sanft zum Schienbein ziehen, bis die Fußsohle leicht gedehnt wird · 20–30 Sekunden je Fuß",
    "image": "https://pub.mdpi-res.com/biomedicines/biomedicines-12-01729/article_deploy/html/images/biomedicines-12-01729-g001.png",
    "fallbackImage": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11351923/bin/biomedicines-12-01729-g001.jpg",
    "source": "https://doi.org/10.3390/biomedicines12081729",
    "credit": "Biomedicines 2024, 12, 1729 · Abb. 1d · CC BY 4.0",
    "photoNote": "Foto d (ganz rechts) zeigt die Fußsohlendehnung."
  },
  {
    "id": "lateral-trunk",
    "name": "Seitliche Rumpfmuskulatur",
    "detail": "Im Stand einen Arm über den Kopf führen und den Oberkörper leicht zur Gegenseite neigen. Becken ruhig halten · 30 Sekunden je Seite",
    "image": "https://images.pexels.com/photos/6551228/pexels-photo-6551228.jpeg?auto=compress&cs=tinysrgb&w=800",
    "source": "https://www.pexels.com/photo/happy-young-multiracial-friends-stretching-body-before-training-on-street-6551228/",
    "credit": "Pexels · Overhead Side Reach"
  },
  {
    "id": "chest",
    "name": "Brust und Schultervorderseite",
    "detail": "Unterarm locker an einen Türrahmen legen, Oberkörper sanft wegdrehen. Schulter nicht hochziehen · 30 Sekunden je Seite",
    "image": "https://pub.mdpi-res.com/diagnostics/diagnostics-07-00046/article_deploy/html/images/diagnostics-07-00046-g007.png",
    "fallbackImage": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5617946/bin/diagnostics-07-00046-g007.jpg",
    "source": "https://doi.org/10.3390/diagnostics7030046",
    "credit": "Sanders & Annest · Diagnostics 2017, 7, 46 · Abb. 7 · CC BY 4.0",
    "photoNote": "Das Foto zeigt die beidarmige Variante am Türrahmen. Du kannst auch wie beschrieben einseitig dehnen."
  }
];
const LEGACY_STRETCH_COUNT=5;
function normalizeStretchState(){
  state.runStretchDone=state.runStretchDone||{};
  state.runStretchDoneAt=state.runStretchDoneAt||{};
  state.runStretchUpdatedAt=state.runStretchUpdatedAt||{};
  state.runStretchRoutineSize=state.runStretchRoutineSize||{};
  RUN_SESSIONS.forEach(function(session){
    const id=session.id,values=state.runStretchDone[id]||{};
    const legacyComplete=RUN_STRETCHES.slice(0,LEGACY_STRETCH_COUNT).every(function(x){return values[x.id]===true;});
    if(!state.runStretchRoutineSize[id]&&legacyComplete&&state.runStretchDoneAt[id])state.runStretchRoutineSize[id]=LEGACY_STRETCH_COUNT;
    if(!state.runStretchRoutineSize[id]&&legacyComplete&&!RUN_STRETCHES.slice(LEGACY_STRETCH_COUNT).some(function(x){return values[x.id]===true;})){
      state.runStretchRoutineSize[id]=LEGACY_STRETCH_COUNT;
      state.runStretchDoneAt[id]=state.runStretchDoneAt[id]||(state.runDone&&state.runDone[id]&&state.runDone[id].completedDate)||session.date;
    }
  });
}
function stretchRoutineItems(id){
  const count=state.runStretchRoutineSize&&state.runStretchRoutineSize[id];
  return count===LEGACY_STRETCH_COUNT?RUN_STRETCHES.slice(0,LEGACY_STRETCH_COUNT):RUN_STRETCHES;
}
function stretchProgress(id){
  const items=stretchRoutineItems(id),values=(state.runStretchDone||{})[id]||{};
  const checked=items.filter(function(x){return values[x.id]===true;});
  return {items:items,checked:checked,count:checked.length,total:items.length,complete:checked.length===items.length};
}
// Existing completed runs without a stretching record remain historical completions.
const COMBINED_RUN_START="2026-12-06";
function runUnitProgress(id){
  const run=state.runDone?.[id],stretch=stretchProgress(id),runDone=!!run?.done;
  const legacy=runDone&&!!run.completedDate&&run.completedDate<COMBINED_RUN_START&&stretch.count===0;
  return {runDone,stretch,legacy,done:runDone&&(stretch.complete||legacy)};
}
function selectRunUnit(entries,today,activeId){
  const open=entries.filter(s=>!runUnitProgress(s.id).done);
  const due=open.filter(s=>s.scheduledDate<=today||runUnitProgress(s.id).runDone);
  const active=due.find(s=>s.id===activeId);
  const selected=active||due.find(s=>s.scheduledDate===today)||due.find(s=>runUnitProgress(s.id).runDone)||null;
  return {selected,open,due,next:open.find(s=>s.scheduledDate>today&&!runUnitProgress(s.id).runDone)||null};
}
function runUnitDetail(id){
  const p=runUnitProgress(id);
  return p.legacy?"Lauf erledigt · keine Dehnroutine erfasst":(p.runDone?"Lauf ✓":"Lauf offen")+" · Dehnen "+p.stretch.count+"/"+p.stretch.total+(p.stretch.complete?" ✓":"");
}
function storeStretchProgress(id,exerciseId,checked,date){
  normalizeStretchState();
  if(!RUN_SESSIONS.some(function(s){return s.id===id;})||!stretchRoutineItems(id).some(function(x){return x.id===exerciseId;}))return false;
  state.runStretchRoutineSize[id]=stretchRoutineItems(id).length;
  state.runStretchDone[id]=state.runStretchDone[id]||{};
  state.runStretchDone[id][exerciseId]=checked;
  state.runStretchUpdatedAt[id]=date;
  const progress=stretchProgress(id);
  if(progress.complete)state.runStretchDoneAt[id]=state.runStretchDoneAt[id]||date;
  else delete state.runStretchDoneAt[id];
  return true;
}
function addDateKey(key,days){const d=new Date(key+"T12:00:00");d.setDate(d.getDate()+days);return dateKeyFromDate(d);}
function getSessionAction(type,key){return (state.sessionActions||{})[type+":"+key]||null;}
function effectiveStrengthEntries(entries=activePlanEntries()){
  return entries.map(function(item){
    const sourceDate=item.date,action=getSessionAction("strength",sourceDate);
    if(action&&action.status==="cancelled")return null;
    return Object.assign({},item,{sourceDate:sourceDate,date:action&&action.status==="moved"?action.newDate:sourceDate,moved:!!(action&&action.status==="moved")});
  }).filter(Boolean).sort(function(a,b){return a.date.localeCompare(b.date);});
}
function effectiveRunEntries(){
  return RUN_SESSIONS.map(function(item){
    const action=getSessionAction("run",item.id);
    if(action&&action.status==="cancelled")return null;
    return Object.assign({},item,{scheduledDate:action&&action.status==="moved"?action.newDate:item.date,moved:!!(action&&action.status==="moved")});
  }).filter(Boolean).sort(function(a,b){return a.scheduledDate.localeCompare(b.scheduledDate);});
}
function sessionActionButtons(type,key){

  const run=type==="run"?RUN_SESSIONS.find(function(s){return s.id===key;}):null;
  const move=run&&run.race?"":'<button type="button" class="secondary-button" data-session-action="move" data-session-type="'+type+'" data-session-key="'+key+'">Verschieben</button>';
  return '<div class="session-action-buttons">'+move+'<button type="button" class="danger" data-session-action="cancel" data-session-type="'+type+'" data-session-key="'+key+'">Absagen</button></div>';
}
function formatRunKm(km){return Number(km).toLocaleString("de-DE",{maximumFractionDigits:1})+" km";}
const shortRunDate=new Intl.DateTimeFormat("de-DE",{weekday:"short",day:"2-digit",month:"2-digit"});
function formatRunShortDate(key){const p=key.split("-").map(Number);return shortRunDate.format(new Date(p[0],p[1]-1,p[2]));}
let calendarMonthKey=todayKey().slice(0,7);
let calendarSelectedDate=todayKey();
const CALENDAR_WEEKDAYS=["Mo","Di","Mi","Do","Fr","Sa","So"];
function calendarMonthLabel(key){
  const p=key.split("-").map(Number);
  return new Intl.DateTimeFormat("de-DE",{month:"long",year:"numeric"}).format(new Date(p[0],p[1]-1,1,12));
}
function calendarEvents(includeChanges=false){
  const events=[],today=todayKey();
  activePlanEntries().forEach(function(item){
    const action=getSessionAction("strength",item.date);
    if(action&&action.status==="cancelled"){
      if(includeChanges)events.push({date:action.replacedDate||item.date,category:"strength",title:action.replacedBy?"Kraft & Stabilität ersetzt":"Kraft & Stabilität abgesagt",detail:action.replacedBy?"Durch eine verschobene Einheit ersetzt.":"Grund: "+action.reason,undoKey:item.date,status:action.replacedBy?"replaced":"cancelled"});
      return;
    }
    const actualDate=action&&action.status==="moved"?action.newDate:item.date;
    const effective=Object.assign({},item,{sourceDate:item.date,date:actualDate});
    const progress=workoutProgress(effective);
    let status=progress.done?"done":(actualDate<today?"overdue":"planned");
    if(isPlanPaused()&&actualDate>=today)status="paused";
    events.push({date:actualDate,category:"strength",title:"Kraft & Stabilität",detail:combinedWorkoutDescription(effective)+(progress.done?"":" · "+combinedWorkoutProgressText(effective,progress)),status:status,sessionKey:item.date,moved:!!(action&&action.status==="moved"),sourceDate:item.date,reason:action&&action.reason});
  });
  RUN_SESSIONS.forEach(function(session){
    const action=getSessionAction("run",session.id);
    if(action&&action.status==="cancelled"){
      if(includeChanges)events.push({date:action.replacedDate||session.date,category:"run",title:session.title+(action.replacedBy?" · ersetzt":" · abgesagt"),detail:action.replacedBy?"Durch eine verschobene Einheit ersetzt.":"Grund: "+action.reason,undoKey:session.id,status:action.replacedBy?"replaced":"cancelled"});
      return;
    }
    const actualDate=action&&action.status==="moved"?action.newDate:session.date;
    const progress=runUnitProgress(session.id),stretchDate=state.runStretchDoneAt?.[session.id];
    events.push({date:actualDate,category:"run",title:session.title+" & Dehnen",detail:formatRunKm(session.km)+" · "+runUnitDetail(session.id)+(stretchDate?" · Dehnen erledigt am "+fmtDateDE(stretchDate):"")+" · "+session.detail,status:progress.done?"done":(actualDate<today?"overdue":"planned"),sessionKey:session.id,runDone:progress.runDone,moved:!!(action&&action.status==="moved"),sourceDate:session.date,reason:action&&action.reason,race:session.race,benchmark:session.benchmark});
  });
  return events.sort(function(a,b){if(a.date!==b.date)return a.date.localeCompare(b.date);const order={strength:0,stability:1,run:2,stretch:3};return (order[a.category]||0)-(order[b.category]||0);});
}
function calendarStatusText(e){return ({done:"Erledigt",overdue:"Noch offen",planned:"Geplant",paused:"Plan pausiert",cancelled:"Abgesagt",replaced:"Ersetzt"})[e.status]||"Geplant";}
function calendarCategoryText(k){return k==="strength"?"Kraft & Stabilität":k==="stretch"?"Dehnen":"Laufen & Dehnen";}
function calendarShiftMonth(delta){
  const p=calendarMonthKey.split("-").map(Number),day=Number(calendarSelectedDate.slice(8,10))||1;
  const d=new Date(p[0],p[1]-1+Number(delta),1,12),next=dateKeyFromDate(d).slice(0,7);
  const last=new Date(d.getFullYear(),d.getMonth()+1,0,12).getDate();
  calendarMonthKey=next;calendarSelectedDate=next+"-"+String(Math.min(day,last)).padStart(2,"0");renderCalendar();
}
function calendarRenderDayDetails(events){
  const box=document.querySelector("#calendarDayDetails");if(!box)return;
  const selected=events.filter(function(e){return e.date===calendarSelectedDate;});
  let html='<div class="calendar-selected-heading"><div><div class="label">Ausgewählter Tag</div><h3>'+fmtDateDE(calendarSelectedDate)+'</h3></div><button type="button" class="text-button" data-calendar-today>Heute</button></div>';
  if(!selected.length)html+='<p class="calendar-empty-note">An diesem Tag ist kein Training eingeplant.</p>';
  else html+='<div class="calendar-event-list">'+selected.map(function(e){
    const page=e.category==="run"||e.category==="stretch"?"running":"strength";
    const actions=e.sessionKey&&(e.status==="planned"||e.status==="overdue")&&!e.race&&!e.runDone?sessionActionButtons(e.category,e.sessionKey):e.undoKey?'<button data-session-action="undo" data-session-type="'+e.category+'" data-session-key="'+e.undoKey+'">Rückgängig</button>':"";
    return '<article class="calendar-event-card calendar-event-'+e.category+' calendar-event-status-'+e.status+'"><div class="calendar-event-head"><span class="calendar-category">'+calendarCategoryText(e.category)+'</span><span class="calendar-status">'+calendarStatusText(e)+'</span>'+(e.benchmark?'<span class="calendar-test-badge">Test</span>':"")+'</div><strong>'+e.title+'</strong><p>'+e.detail+'</p>'+(e.moved?'<small>Verschoben vom '+fmtDateDE(e.sourceDate)+' · '+(e.reason||"")+'</small>':"")+(e.undoKey?"":'<button type="button" class="secondary-button" data-calendar-open="'+page+'"'+' data-workout-key="'+e.sessionKey+'"'+'>Training öffnen</button>')+actions+'</article>';
  }).join("")+'</div>';
  box.innerHTML=html;
}
// Keep the full name for assistive technology and shorten only the monthly list.
const cancellationLabels = new Map([
  ["Lockerer Lauf vor dem 5-km-Test","Locker vor 5-km-Test"],
  ["Entlastung mit kurzen Intervallen","Kurze Intervalle"],
  ["Längere Schwellenblöcke","Schwellenblöcke"],
  ["Bestandsaufnahme (5 km)","5-km-Test"],
  ["Bestandsaufnahme · 5 km","5-km-Test"],
  ["Locker vor dem letzten Test","Locker vor Test"],
  ["Schliersee-Halbmarathon","Halbmarathon"],
  ["Halbmarathon-Wettkampf","Halbmarathon"],
  ["800-Meter-Intervalle","800-m-Intervalle"]
]);
function cancellationRow(e){
  const row=document.createElement("div"),date=document.createElement("time");
  const title=document.createElement("strong"),undo=document.createElement("button");
  const name=e.title.replace(/(?: ·)? abgesagt$/,"");
  row.className="cancelled-session";
  date.dateTime=e.date;
  date.textContent=e.date.slice(8,10)+"."+e.date.slice(5,7)+".";
  date.setAttribute("aria-label",fmtDateDE(e.date));
  title.textContent=cancellationLabels.get(name)||name;
  title.title=name;
  undo.type="button";
  undo.textContent="Rückgängig";
  undo.setAttribute("aria-label","Rückgängig – Absage für "+name+" am "+fmtDateDE(e.date));
  Object.assign(undo.dataset,{sessionAction:"undo",sessionType:e.category,sessionKey:e.undoKey});
  row.append(date,title,undo);
  return row;
}
function renderCalendar(){
  const grid=document.querySelector("#calendarGrid"),title=document.querySelector("#calendarMonthTitle");
  if(!grid||!title)return;
  title.textContent=calendarMonthLabel(calendarMonthKey);
  const entries=calendarEvents(true),byDate={};
  const all=entries.filter(e=>!e.undoKey);
  const changes=entries.filter(e=>e.status==="cancelled"&&e.date.startsWith(calendarMonthKey));
  const history=document.querySelector("#calendarChanges");
  if(history){
    history.hidden=!changes.length;
    document.querySelector("#calendarChangesList").replaceChildren(...changes.map(cancellationRow));
  }
  all.forEach(function(e){(byDate[e.date]=byDate[e.date]||[]).push(e);});
  const p=calendarMonthKey.split("-").map(Number),first=new Date(p[0],p[1]-1,1,12),offset=(first.getDay()+6)%7,start=new Date(first);
  start.setDate(1-offset);
  let html=CALENDAR_WEEKDAYS.map(function(d){return '<div class="calendar-weekday">'+d+'</div>';}).join("");
  for(let i=0;i<42;i++){
    const d=new Date(start);d.setDate(start.getDate()+i);
    const key=dateKeyFromDate(d),events=byDate[key]||[],outside=key.slice(0,7)!==calendarMonthKey,selected=key===calendarSelectedDate,today=key===todayKey();
    const dots=events.slice(0,3).map(function(e){return '<i class="calendar-dot '+(e.benchmark?'calendar-dot-benchmark':'calendar-dot-'+e.category+' calendar-dot-'+e.status)+'" aria-hidden="true"></i>';}).join("");
    html+='<button type="button" class="calendar-day'+(outside?" calendar-day-outside":"")+(selected?" calendar-day-selected":"")+(today?" calendar-day-today":"")+(events.length?" calendar-day-has-events":"")+'" data-calendar-date="'+key+'" aria-label="'+fmtDateDE(key)+(events.length?", "+events.length+(events.length===1?" Einheit":" Einheiten"):"")+'" aria-pressed="'+(selected?"true":"false")+'"><span class="calendar-day-number">'+d.getDate()+'</span><span class="calendar-day-markers">'+dots+'</span>'+(events.length?'<small>'+events.length+'</small>':"")+'</button>';
  }
  grid.innerHTML=html;
  const nextBox=document.querySelector("#calendarNextSessions");
  if(nextBox){
    const upcoming=all.filter(function(e){return e.date>=todayKey()&&(e.status==="planned"||e.status==="paused");}).sort(function(a,b){return a.date.localeCompare(b.date);}).slice(0,7);
    nextBox.innerHTML=upcoming.length?upcoming.map(function(e){return '<div class="calendar-next-row"><span class="calendar-next-date">'+formatRunShortDate(e.date)+'</span><span class="calendar-next-category">'+calendarCategoryText(e.category)+'</span><strong>'+e.title+'</strong></div>';}).join(""):'<p class="calendar-empty-note">Keine weiteren geplanten Einheiten vorhanden.</p>';
  }
  calendarRenderDayDetails(all);
}
document.addEventListener("click",function(event){
  const shift=event.target.closest("[data-calendar-shift]");
  if(shift){calendarShiftMonth(Number(shift.dataset.calendarShift));return;}
  const day=event.target.closest("[data-calendar-date]");
  if(day){calendarSelectedDate=day.dataset.calendarDate;calendarMonthKey=calendarSelectedDate.slice(0,7);renderCalendar();return;}
  const today=event.target.closest("[data-calendar-today]");
  if(today){calendarSelectedDate=todayKey();calendarMonthKey=todayKey().slice(0,7);renderCalendar();return;}
  const open=event.target.closest("[data-calendar-open]");
  if(open)openCalendarWorkout(open);
});

// Calendar previews never change the active workout or persist form inputs.
function previewSession(type,key){
  if(type!=="strength"&&type!=="run")return null;
  const item=type==="strength"?planForDate(key):RUN_SESSIONS.find(r=>r.id===key);
  const action=getSessionAction(type,key);
  if(!item||action?.status==="cancelled")return null;
  const date=action?.newDate||item.date;
  return {type,key,item,date,done:sessionMoveDone(type,item,date)};
}
function todayPlan(type,key){
  const s=previewSession(type,key),today=todayKey();
  if(!s)return {problem:"Das Training ist nicht mehr verfügbar."};
  if(s.date===today&&!s.done)return {problem:"Heute geplant"};
  if(s.done)return {problem:"Training abgeschlossen"};
  if(s.item.race)return {problem:"Der Wettkampftermin bleibt fest."};
  if(isPlanPaused())return {problem:"Der Trainingsplan ist pausiert."};
  const problem=sessionMoveProblem(type,key,today);
  if(problem)return {problem};
  if(!backupLoadOK)return {problem:"Bitte zuerst die lokalen Trainingsdaten wiederherstellen."};
  if(timer||timerElapsed)return {problem:"Bitte zuerst den Plank-Timer stoppen."};
  const other=type==="run"?"strength":"run";
  const conflicts=sessionMoveConflicts(type,key,today);
  if(type==="run"&&conflicts.some(c=>stretchProgress(c.key).count))return {problem:"Die heutige Dehnroutine wurde bereits begonnen."};
  const cancel=sessionMoveConflicts(other,null,today).filter(c=>{
    if(c.item.race||sessionMoveDone(other,c.item,today))return false;
    return other==="run"?!stretchProgress(c.key).count:!hasCombinedProgress({...c.item,sourceDate:c.key,date:today});
  });
  const names=[...conflicts,...cancel].map(c=>c.item.title||"Kraft & Stabilität");
  return {today,other,conflicts,cancel,names,sourceDate:s.date};
}
function movePreviewToday(type,key,expected){
  const plan=todayPlan(type,key);
  if(plan.problem||plan.sourceDate!==expected){alert(plan.problem||"Der Termin hat sich geändert. Öffne das Training erneut.");return;}
  if(plan.names.length&&!confirm("Training auf heute verschieben?\n\nDiese Einheiten werden abgesagt.\n"+plan.names.join("\n")))return;
  const before=JSON.stringify(state),priorDay=calendarSelectedDate,priorMonth=calendarMonthKey;
  try{
    if(type==="strength")stashActiveStrengthInputs();
    for(const c of plan.cancel){
      const id=plan.other+":"+c.key;
      state.sessionActions[id]={status:"cancelled",reason:"Anderes Training gewählt",replacedDate:plan.today,
        previousAction:state.sessionActions[id]||null,updatedAt:new Date().toISOString()};
      if(plan.other==="run"&&state.activeRunSessionId===c.key)state.activeRunSessionId=null;
      if(plan.other==="strength"&&state.activeStrengthSessionDate===c.key)state.activeStrengthSessionDate=null;
    }
    const update={status:"moved",newDate:plan.today,updatedAt:new Date().toISOString()};
    if(!applySessionChange(type,key,"move",update,plan.conflicts))throw Error("Training nicht mehr verfügbar");
    if(type==="strength")state.activeStrengthSessionDate=key;
    else state.activeRunSessionId=key;
    save();
  }catch(error){
    state=JSON.parse(before);calendarSelectedDate=priorDay;calendarMonthKey=priorMonth;
    alert("Das Training konnte nicht verschoben werden. Bitte prüfe den lokalen Speicher und versuche es erneut.");return;
  }
  updateReminderCalendar();
  render();
  setActivePage(type==="strength"?"strength":"running");
}
function prepareWorkoutPreview(type,key){
  const host=document.getElementById("workoutPreview"),box=document.getElementById("previewContent");
  const s=previewSession(type,key);
  box.replaceChildren();
  if(!s){box.textContent="Das Training ist nicht mehr verfügbar.";return;}
  const {item,date}=s;
  host.querySelector("summary").textContent=type==="strength"?"Kraft & Stabilität":"Laufen";
  function add(tag,cls,text){
    const node=document.createElement(tag);node.className=cls;
    if(text)node.textContent=text;
    box.append(node);return node;
  }
  add("p","entry-note",fmtDateDE(date));
  if(type==="strength"){
    const plan=kneePlanFor(key);
    const progress=workoutProgress({...item,sourceDate:key,date});
    const goals=add("div","knee-batteries");
    const targets=[["pushups","Liegestütze",progress.push,item.pushups,item.sets]];
    if(item.plank)targets.push(["plank","Plank",progress.plank,item.plank,fmtTime(item.plank)+" min"]);
    for(const [id,label,done,total,detail] of targets){
      const pct=Math.min(100,Math.round(done*100/total));
      const card=document.createElement("div");card.className="exercise-battery-card";
      card.innerHTML='<div class="exercise-battery-header"><div class="exercise-battery-title">'+label+'<button type="button" class="info" data-move="'+id+'" aria-label="'+label+' erklären"></button></div><div class="exercise-battery-meta"></div></div><div class="battery-shell horizontal"><div class="battery-level" style="width:'+pct+'%"></div><div class="battery-label">'+pct+'%</div></div><div class="exercise-battery-sub"></div>';
      card.querySelector(".exercise-battery-meta").textContent=id==="plank"?fmtTime(done)+" / "+fmtTime(total):done+" / "+total;
      card.querySelector(".exercise-battery-sub").textContent=detail||"";
      goals.append(card);
    }
    if(plan.exercises.length){
      add("h2","entry-heading",kneeTitleForPlan(plan));
      if(plan.notes.length)add("p","entry-note",plan.notes.join(" "));
      const list=add("div","knee-batteries");
      renderKneeBatteries(key,plan,list);
      list.querySelectorAll(".exercise-battery-actions").forEach(n=>n.remove());
    }
  }else{
    const main=add("div","run-session-card");
    const stretch=add("div","run-stretch-card");
    renderSelectedRun({...item,scheduledDate:date,moved:date!==item.date},main,stretch,todayKey(),true);
    main.querySelectorAll(".run-completion-actions,[data-open-run-benchmark]").forEach(n=>n.remove());
    const steps=document.createElement("ol");steps.className="run-steps";
    for(const step of item.steps){
      const li=document.createElement("li");li.textContent=describeStep(step);steps.append(li);
    }
    if(!item.benchmark)main.append(steps);
    stretch.querySelectorAll("input").forEach(n=>n.disabled=true);
    stretch.querySelectorAll(".stretch-intro,.entry-note").forEach(n=>n.remove());
    const title=document.createElement("h2");title.textContent="Dehnen";stretch.prepend(title);
  }
  const action=todayPlan(type,key);
  if(action.problem){add("p","entry-note",action.problem);return;}
  if(action.names.length)add("p","entry-note","Bei Bestätigung entfällt heute "+action.names.join(" und ")+".");
  const button=add("button","primary wide","Auf heute verschieben");
  button.type="button";button.onclick=()=>movePreviewToday(type,key,date);
}
function openCalendarWorkout(button){
  const type=button.dataset.calendarOpen==="running"?"run":"strength",key=button.dataset.workoutKey;
  const s=previewSession(type,key);
  if(!s)return;
  if(s.date!==todayKey()||s.done||isPlanPaused()){
    const host=document.getElementById("workoutPreview");
    host.dataset.kind=type;host.dataset.key=key;
    prepareWorkoutPreview(type,key);
    window.spPages.open(host);
    return;
  }
  if(type==="strength"){if(!selectStrengthSession(key))return;}
  else state.activeRunSessionId=key;
  save();setActivePage(button.dataset.calendarOpen);
}

function renderRunPlanOverview(){
  const box=document.querySelector("#runningPlanOverview");if(!box)return;
  const weeks=[];
  for(let w=1;w<=RUN_WEEK_PLAN.length;w++){
    const entries=RUN_SESSIONS.filter(function(x){return x.week===w;});
    const lines=entries.map(function(s){
      const action=getSessionAction("run",s.id),progress=runUnitProgress(s.id);
      let status=progress.done?" · erledigt":progress.runDone?" · Lauf erledigt, Dehnen offen":"";
      if(action&&action.replacedBy)status=" · durch verschobene Einheit ersetzt";
      else if(action&&action.status==="cancelled")status=" · abgesagt ("+action.reason+")";
      else if(action&&action.status==="moved")status+=(status?"":" · ")+" · verschoben auf "+formatRunShortDate(action.newDate);
      return '<div class="run-plan-line"><span>'+formatRunShortDate(s.date)+' · '+s.title+'</span><strong>'+formatRunKm(s.km)+'</strong><small>'+status.replace(/^ · /,"")+'</small></div>';
    }).join("");
    weeks.push('<details class="run-week-detail" data-route="week-'+w+'"><summary>Woche '+String(w).padStart(2,"0")+' · '+formatRunShortDate(entries[0].date)+' bis '+formatRunShortDate(entries[2].date)+'</summary>'+lines+'</details>');
  }
  box.innerHTML=weeks.join("");
}
function parseRunClock(value){
  const match=String(value||"").trim().match(/^(\d{1,3}):([0-5]\d)$/);
  return match?Number(match[1])*60+Number(match[2]):null;
}
function formatRunClock(seconds){
  const value=Math.max(0,Math.round(Number(seconds)||0));
  return Math.floor(value/60)+":"+String(value%60).padStart(2,"0");
}
function nextRunBenchmarkDate(){
  const saved=new Set((state.runBenchmarks||[]).map(function(x){return x.date;}));
  return RUN_BENCHMARK_DATES.find(function(date){return !saved.has(date);})||null;
}
function renderRunBenchmarkChart(records){
  const box=document.querySelector("#runBenchmarkChart");if(!box)return;
  const rows=(records||[]).filter(function(item){return Number(item.avgPaceSeconds)>0&&Number(item.avgHr)>0;});
  if(!rows.length){box.innerHTML='<div class="run-benchmark-chart-empty">Die Entwicklungsgrafik erscheint nach dem ersten gespeicherten 5-km-Test.</div>';return;}
  const width=340,height=190,left=38,right=302,top=20,bottom=142;
  const paces=rows.map(function(x){return Number(x.avgPaceSeconds);}),hrs=rows.map(function(x){return Number(x.avgHr);});
  let pMin=Math.min.apply(null,paces),pMax=Math.max.apply(null,paces),hMin=Math.min.apply(null,hrs),hMax=Math.max.apply(null,hrs);
  if(pMax-pMin<12){pMin-=6;pMax+=6;}else{pMin-=5;pMax+=5;}
  if(hMax-hMin<8){hMin-=4;hMax+=4;}else{hMin-=3;hMax+=3;}
  const xAt=function(i){return rows.length===1?(left+right)/2:left+i*(right-left)/(rows.length-1);};
  const yAt=function(v,min,max){return bottom-(v-min)/(max-min)*(bottom-top);};
  const pacePoints=paces.map(function(v,i){return xAt(i).toFixed(1)+","+yAt(v,pMin,pMax).toFixed(1);}).join(" ");
  const hrPoints=hrs.map(function(v,i){return xAt(i).toFixed(1)+","+yAt(v,hMin,hMax).toFixed(1);}).join(" ");
  let svg='<svg viewBox="0 0 '+width+' '+height+'" role="img" aria-label="Entwicklung von Pace und Durchschnittspuls der 5-km-Tests">';
  for(let i=0;i<4;i++){
    const y=top+i*(bottom-top)/3;
    svg+='<line x1="'+left+'" y1="'+y.toFixed(1)+'" x2="'+right+'" y2="'+y.toFixed(1)+'" stroke="#355274" stroke-width="1"/>';
    svg+='<text x="2" y="'+(y+4).toFixed(1)+'" fill="#b4c8e2" font-size="10">'+formatRunClock(Math.round(pMax-(pMax-pMin)*i/3))+'</text>';
    svg+='<text x="306" y="'+(y+4).toFixed(1)+'" fill="#ff8291" font-size="10">'+Math.round(hMax-(hMax-hMin)*i/3)+'</text>';
  }
  svg+='<polyline points="'+pacePoints+'" fill="none" stroke="#25b9f0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
  svg+='<polyline points="'+hrPoints+'" fill="none" stroke="#ff657a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
  rows.forEach(function(item,i){
    const x=xAt(i),py=yAt(Number(item.avgPaceSeconds),pMin,pMax),hy=yAt(Number(item.avgHr),hMin,hMax);
    const label=(item.date||"").slice(8,10)+"."+(item.date||"").slice(5,7)+".";
    svg+='<circle cx="'+x.toFixed(1)+'" cy="'+py.toFixed(1)+'" r="4.2" fill="#25b9f0" stroke="#08213e" stroke-width="1.5"><title>'+formatRunClock(item.avgPaceSeconds)+' min/km</title></circle>';
    svg+='<circle cx="'+x.toFixed(1)+'" cy="'+hy.toFixed(1)+'" r="4.2" fill="#ff657a" stroke="#08213e" stroke-width="1.5"><title>'+Math.round(item.avgHr)+' bpm</title></circle>';
    svg+='<text x="'+x.toFixed(1)+'" y="165" text-anchor="middle" fill="#b4c8e2" font-size="9">'+label+'</text>';
  });
  svg+='</svg>';box.innerHTML=svg;
}
function renderRunStretchHistory(){
  const box=document.querySelector("#runStretchHistory");if(!box)return;
  normalizeStretchState();
  const records=RUN_SESSIONS.map(function(session){
    const id=session.id,progress=stretchProgress(id),action=getSessionAction("run",id);
    const scheduled=action&&action.status==="moved"?action.newDate:session.date;
    const date=state.runStretchDoneAt[id]||state.runStretchUpdatedAt[id]||null;
    return progress.count?{session:session,date:date,scheduled:scheduled,progress:progress}:null;
  }).filter(Boolean).sort(function(a,b){return (b.date||b.scheduled).localeCompare(a.date||a.scheduled);});
  box.innerHTML=records.length?records.map(function(item){
    const p=item.progress;
    return '<details class="run-stretch-history-detail" data-route="stretch-'+item.session.id+'"><summary class="run-stretch-history-row"><div><strong>'+(item.date?fmtDateDE(item.date):"Datum nicht erfasst")+'</strong><small>Zu Lauf vom '+fmtDateDE(item.scheduled)+'</small></div><span class="'+(p.complete?"run-stretch-history-done":"run-stretch-history-partial")+'">'+(p.complete?"✓ ":"")+p.count+'/'+p.total+' Dehnübungen</span></summary><ul class="stretch-history-list">'+p.checked.map(function(x){return '<li>'+x.name+'</li>';}).join("")+'</ul></details>';
  }).join(""):'<p class="entry-note">Noch keine Dehnübungen gespeichert. Jede abgehakte Übung erscheint automatisch hier.</p>';
}
function renderRunBenchmarkHistory(){
  state.runBenchmarks=Array.isArray(state.runBenchmarks)?state.runBenchmarks:[];
  const nextBox=document.querySelector("#runBenchmarkNext"),dateInput=document.querySelector("#runBenchmarkDate"),idInput=document.querySelector("#runBenchmarkId");
  const nextDate=nextRunBenchmarkDate();
  if(nextBox)nextBox.innerHTML=nextDate
    ?'<strong>Nächster 5-km-Test:</strong> '+fmtDateDE(nextDate)+'<br><span>Alle 14 Tage · identischer Ablauf: 2 km Einlaufen + 5 km Testlauf + 2 km Auslaufen.</span>'
    :'<strong>Alle geplanten 5-km-Tests sind erfasst.</strong><br><span>Zusätzliche Messungen kannst du weiterhin speichern.</span>';
  if(dateInput&&!dateInput.value&&!(idInput&&idInput.value))dateInput.value=nextDate||todayKey();
  const list=document.querySelector("#runBenchmarkHistoryList");if(!list)return;
  const records=state.runBenchmarks.slice().sort(function(a,b){return (a.date||"").localeCompare(b.date||"");});
  renderRunBenchmarkChart(records);
  if(!records.length){list.innerHTML='<div class="empty">Noch keine 5-km-Tests gespeichert. Der erste Test ist am 13.12.2026.</div>';return;}
  list.innerHTML=records.map(function(item,index){
    const n=RUN_BENCHMARK_DATES.indexOf(item.date),number=n>=0?n+1:index+1;
    const distance=(Number(item.distanceKm)||0).toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})+" km";
    return '<article class="run-benchmark-entry"><div class="run-benchmark-entry-head"><strong>'+fmtDateDE(item.date)+'</strong><span class="run-benchmark-test-badge">Test '+number+'</span></div>'+
      '<div class="run-benchmark-metrics"><span><strong>'+formatRunClock(item.durationSeconds)+'</strong><small>Zeit (5 km)</small></span><span><strong>'+distance+'</strong><small>Distanz</small></span><span><strong>'+Math.round(Number(item.avgHr)||0)+' bpm</strong><small>Ø Herzfrequenz</small></span><span><strong>'+formatRunClock(item.avgPaceSeconds)+'</strong><small>Ø Pace / km</small></span></div>'+
      '<div class="run-benchmark-actions"><button type="button" class="text-button" data-run-benchmark-edit="'+item.id+'">Bearbeiten</button><button type="button" class="text-button danger" data-run-benchmark-delete="'+item.id+'">Löschen</button></div></article>';
  }).join("");
}
function renderSelectedRun(selected,main,stretchBox,today,preview=false){
    const unit=runUnitProgress(selected.id),isDone=unit.runDone;
    const label=preview?(isDone?"Lauf erledigt":"Trainingsplan"):isDone?"Lauf erledigt · Dehnen offen":selected.scheduledDate<today?"Offen seit "+formatRunShortDate(selected.scheduledDate):selected.scheduledDate===today?"Heute geplant":"Lauftraining";
    const action=getSessionAction("run",selected.id);
    if(selected.benchmark){
      main.innerHTML='<div class="run-feature-card run-benchmark-feature">'+
        '<div class="run-feature-meta"><span class="run-status">'+label+'</span><span>'+formatRunShortDate(selected.scheduledDate)+'</span><span class="run-benchmark-test-badge">TEST</span></div>'+
        '<h3>Bestandsaufnahme (5 km)</h3><p>Identischer Test – alle zwei Wochen. Möglichst dieselbe flache, exakt vermessene Strecke verwenden.</p>'+
        '<div class="run-test-steps">'+
          '<div class="run-test-step"><span class="run-test-icon">🏃</span><div><strong>2,0 km Einlaufen</strong><small>HF-Zone 1–2 · 98–136 bpm</small></div></div>'+
          '<div class="run-test-step"><span class="run-test-icon">🏁</span><div><strong>5,0 km Testlauf</strong><small>Gleichmäßig zügig, möglichst konstant</small></div></div>'+
          '<div class="run-test-step"><span class="run-test-icon">🏃</span><div><strong>2,0 km Auslaufen</strong><small>HF-Zone 1–2 · 98–136 bpm</small></div></div>'+
        '</div><div class="run-test-total">Gesamtumfang <strong>9,0 km</strong></div>'+
        (isDone?'<p class="run-complete-note">Lauf erledigt am '+fmtDateDE(state.runDone[selected.id].completedDate||today)+'.</p>':'<div class="run-completion-actions"><button type="button" class="primary" data-run-complete="'+selected.id+'">Lauf als erledigt markieren</button>'+'</div>')+
        '<button type="button" class="secondary-button run-benchmark-entry-button" data-open-run-benchmark="'+selected.scheduledDate+'">Ergebnisse eintragen</button></div>';
    }else{
      main.innerHTML='<div class="run-feature-card"><div class="run-feature-meta"><span class="run-status">'+label+'</span><span>Woche '+selected.week+' / 24 · '+formatRunShortDate(selected.scheduledDate)+'</span></div>'+
        '<h3>'+selected.title+'</h3><div class="run-distance">'+formatRunKm(selected.km)+'</div><p>'+selected.detail+'</p>'+
        (selected.moved?'<p class="session-action-note">Verschoben vom '+formatRunShortDate(selected.date)+(action?.reason?' · Grund: '+action.reason:"")+'</p>':"")+
        (isDone?'<p class="run-complete-note">Erledigt am '+fmtDateDE(state.runDone[selected.id].completedDate||today)+'.</p>':'<div class="run-completion-actions"><button type="button" class="primary" data-run-complete="'+selected.id+'">Lauf als erledigt markieren</button>'+'</div>')+'</div>';
    }
    if(stretchBox){
      const values=state.runStretchDone[selected.id]||{},progress=stretchProgress(selected.id);
      const stretchDoneAt=state.runStretchDoneAt[selected.id];
      if(!preview&&progress.complete){
        stretchBox.innerHTML='<div class="run-complete-note" role="status">✓ Dehnroutine erledigt · '+progress.count+'/'+progress.total+' Übungen gespeichert'+(stretchDoneAt?' am '+fmtDateDE(stretchDoneAt):"")+'.</div><p class="entry-note">Sobald auch der Lauf abgeschlossen ist, beginnt die Regeneration.</p>';
      }else stretchBox.innerHTML='<div class="stretch-intro">Nach dem Lauf abhaken · jede Übung wird automatisch gespeichert. Fortschritt: <strong>'+progress.count+'/'+progress.total+'</strong></div>'+
        progress.items.map(function(x){
          const checked=values[x.id]===true;
          return '<article class="stretch-photo-item'+(checked?' stretch-item-done':'')+'"><label class="stretch-photo-check"><input type="checkbox" data-run-stretch="1" data-session-id="'+selected.id+'" data-stretch-id="'+x.id+'" '+(checked?"checked":"")+'><span><strong>'+x.name+'</strong><small>'+x.detail+'</small></span></label>'+
          '<div class="stretch-photo-preview"><img class="stretch-illustration" src="'+x.image+'" data-stretch-image="'+x.id+'" alt="Übungsfoto: '+x.name+'" loading="lazy" decoding="async" referrerpolicy="no-referrer"><button type="button" class="secondary-button stretch-photo-open" data-stretch-photo="'+x.id+'" aria-label="Foto vergrößern: '+x.name+'">Foto vergrößern</button><small class="stretch-photo-unavailable" hidden>Foto derzeit nicht verfügbar · Originalquelle unten</small></div>'+
          (x.photoNote?'<p class="stretch-photo-note">'+x.photoNote+'</p>':"")+'<a class="stretch-photo-source" href="'+x.source+'" target="_blank" rel="noopener noreferrer">'+x.credit+'</a></article>';
        }).join("")+
        '<p class="entry-note" role="status">'+(progress.count?'✓ '+progress.count+' von '+progress.total+' Übungen lokal gespeichert.':'Noch keine Übungen abgehakt.')+'</p>'+
        '<small class="stretch-photo-credit">Bildquellen stehen unter den Übungen. <a href="https://www.pexels.com/license/" target="_blank" rel="noopener">Pexels-Lizenz</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Fotos unverändert dargestellt.</small>';
    }
}
function renderRunning(){
  const main=document.querySelector("#runningTodayCard");if(!main)return;
  renderRunHeartRateZones();
  state.runDone=state.runDone||{};normalizeStretchState();
  const today=todayKey(),entries=effectiveRunEntries();
  const selection=selectRunUnit(entries,today,state.activeRunSessionId),selected=selection.selected;
  const finishedToday=entries.filter(s=>runUnitProgress(s.id).done&&(state.runDone[s.id]?.completedDate===today||state.runStretchDoneAt?.[s.id]===today));
  const doneCount=(state.freeRuns||[]).length+RUN_SESSIONS.filter(function(s){return state.runDone[s.id]&&state.runDone[s.id].done;}).length;
  const doneKm=(state.freeRuns||[]).reduce((n,r)=>n+r.km,0)+RUN_SESSIONS.reduce(function(sum,s){return sum+(state.runDone[s.id]&&state.runDone[s.id].done?(Number(state.runDone[s.id].km)||s.km):0);},0);
  const stats=document.querySelector("#runningStats");
  if(stats)stats.innerHTML='<div><strong>'+doneCount+'</strong><span>Läufe erledigt</span></div><div><strong>'+formatRunKm(doneKm)+'</strong><span>erfasste Laufkilometer</span></div><div><strong>4:44</strong><span>Zielpace min/km</span></div>';
  const paceInfo=document.querySelector("#runningPaceGuidance");
  if(today>="2027"&&paceInfo)paceInfo.textContent="Für Tempoeinheiten gelten die Bereiche des jeweiligen Laufes. Passe sie anhand der 5-km-Tests an. Lockere Läufe in Zone 2, Trabpausen in Zone 1–2.";
  else if(paceInfo)paceInfo.innerHTML='<strong>Vorläufige Tempobereiche:</strong> Schwelle 5:25–5:40 min/km · 10-km-/VO₂-Intervalle 5:00–5:15 min/km · kurze Steigerungen 4:45–5:05 min/km. Lockere Läufe nach HF-Zone 2 (117–136 bpm), Einlaufen und Trabpausen nach HF-Zone 1–2 (98–136 bpm). Der identische 5-km-Test startet am 13.12. und wiederholt sich alle 14 Tage. Die Tempobereiche werden anhand der Testentwicklung und der nachfolgenden Laufeinheiten angepasst.';
  const stretchBox=document.querySelector("#runningStretchRoutine");
  const stretchCard=stretchBox?.closest(".run-stretch-card");
  if(stretchCard)stretchCard.hidden=!selected;
  if(!selected){
    const next=selection.next,overdue=selection.due.length;
    main.innerHTML='<div class="rest-card run-recovery"><div class="rest-icon">↻</div><div><div class="rest-title">'+(!selection.open.length?"Laufplan abgeschlossen":"Regenerationstag")+'</div><p>'+(finishedToday.length?"✓ Lauftraining und Dehnroutine abgeschlossen.":!selection.open.length?"Alle Laufeinheiten sind erledigt.":"Heute ist keine aktive Laufeinheit fällig.")+'</p>'+(next?'<div class="next-date">Nächster Lauf: '+fmtDateDE(next.scheduledDate)+' · '+next.title+' · '+formatRunKm(next.km)+'</div>':"")+(overdue?'<p class="entry-note">'+overdue+' ältere offene Einheit(en) kannst du in der Übersicht nachholen.</p>':"")+'</div></div>';
    if(stretchBox)stretchBox.replaceChildren();
  }else{
    renderSelectedRun(selected,main,stretchBox,today);
  }
  const upcoming=document.querySelector("#runningUpcoming");
  if(upcoming){
    const next=selection.open.filter(s=>s.scheduledDate>=today&&(!selected||s.id!==selected.id)).sort((a,b)=>a.scheduledDate.localeCompare(b.scheduledDate)).slice(0,4);
    let html=next.length?next.map(function(s){
      const action=getSessionAction("run",s.id);
      return '<details class="run-upcoming-detail" data-route="upcoming-'+s.id+'">'+
        '<summary class="run-upcoming-summary">'+
          '<span class="run-upcoming-date">'+formatRunShortDate(s.scheduledDate)+'</span>'+
          '<span class="run-upcoming-summary-main"><strong>'+s.title+'</strong><small>'+formatRunKm(s.km)+(s.optional?' · optional':"")+'</small></span>'+
          '<span class="run-upcoming-toggle">Details</span><span class="run-upcoming-chevron" aria-hidden="true">⌄</span>'+
        '</summary>'+
        '<div class="run-upcoming-expanded">'+
          (s.moved?'<p class="session-action-note">Verschoben vom '+formatRunShortDate(s.date)+(action?.reason?' · Grund: '+action.reason:"")+'</p>':"")+
          '<p class="run-upcoming-detail-text">'+s.detail+'</p>'+
          '<p class="entry-note">'+runUnitDetail(s.id)+'</p>'+
          (s.scheduledDate<=today||runUnitProgress(s.id).runDone?'<button type="button" class="secondary-button wide" data-catch-up-run="'+s.id+'">'+(runUnitProgress(s.id).runDone?"Dehnen fortsetzen":"Training öffnen")+'</button>':"")+
        '</div>'+
      '</details>';
    }).join(""):'<p class="entry-note">Keine weiteren offenen Läufe in der Vorschau.</p>';
    upcoming.innerHTML=html;
  }
  renderRunPlanOverview();
  renderSeasonRunning(selection);
}
// The photo viewer is independent of the completion checkbox.
document.addEventListener("click",event=>{
  const button=event.target.closest("[data-stretch-photo]");
  if(!button)return;
  const item=RUN_STRETCHES.find(x=>x.id===button.dataset.stretchPhoto),dialog=document.querySelector("#stretchPhotoDialog");
  if(!item||!dialog)return;
  document.querySelector("#stretchPhotoTitle").textContent=item.name;
  document.querySelector("#stretchPhotoDescription").textContent=item.detail+(item.photoNote?" "+item.photoNote:"");
  const img=document.querySelector("#stretchPhotoLarge");img.hidden=false;img.dataset.stretchImage=item.id;delete img.dataset.fallbackTried;img.alt="Übungsfoto: "+item.name;img.src=item.image;
  const source=document.querySelector("#stretchPhotoLink");source.href=item.source;source.textContent=item.credit+" · Originalquelle öffnen";
  if(!dialog.open)dialog.showModal();
});
document.addEventListener("error",event=>{
  const img=event.target;if(!(img instanceof HTMLImageElement)||!img.dataset.stretchImage)return;
  const item=RUN_STRETCHES.find(x=>x.id===img.dataset.stretchImage);
  if(item?.fallbackImage&&!img.dataset.fallbackTried){img.dataset.fallbackTried="1";img.src=item.fallbackImage;return;}
  img.hidden=true;
  const preview=img.closest(".stretch-photo-preview");if(preview){preview.querySelector(".stretch-photo-unavailable").hidden=false;}
},true);
document.querySelector("#stretchPhotoClose")?.addEventListener("click",()=>document.querySelector("#stretchPhotoDialog").close());
function sessionMoveEntries(type){
  return type==="run"?RUN_SESSIONS:activePlanEntries();
}
function sessionMoveKey(type,item){return type==="run"?item.id:item.date;}
function sessionMoveConflicts(type,key,date){
  return sessionMoveEntries(type).filter(function(item){return sessionMoveKey(type,item)!==key;}).map(function(item){
    const id=sessionMoveKey(type,item);
    let action=getSessionAction(type,id);
    // A previous replacement by this same session is restored when moving again.
    if(action&&action.replacedBy===key)action=action.previousAction||null;
    if(action&&action.status==="cancelled")return null;
    const scheduled=action&&action.status==="moved"?action.newDate:item.date;
    return scheduled===date?{key:id,item:item,date:scheduled,action:action}:null;
  }).filter(Boolean);
}
function sessionMoveDone(type,item,date){
  if(type==="run")return !!(state.runDone&&state.runDone[item.id]&&state.runDone[item.id].done);
  return workoutProgress(Object.assign({},item,{sourceDate:item.date,date:date})).done;
}
function sessionMoveEnd(type){
  return type==="run"?RUN_PLAN_GOAL_DATE:YEAR_PLAN[YEAR_PLAN.length-1].date;
}
function sessionMoveProblem(type,key,date){
  if(type!=="run"&&type!=="strength")return "Unbekannte Trainingsart.";
  const maxDate=sessionMoveEnd(type);
  if(!date||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<todayKey()||date>maxDate)return "Bitte einen Termin ab heute innerhalb des Trainingsplans auswählen.";
  const day=new Date(date+"T12:00:00").getDay();
  if(!Number.isFinite(day))return "Bitte einen gültigen Termin wählen.";
  if(date===RUN_PLAN_GOAL_DATE)return "Der Wettkampftag bleibt geschützt.";
  const source=sessionMoveEntries(type).find(function(item){return sessionMoveKey(type,item)===key;});
  if(type==="strength"&&key>="2027"&&date<"2027")return "Bitte einen Tag in 2027 wählen.";
  const prior=getSessionAction(type,key);
  if(!source||source.race||prior&&prior.status==="cancelled")return "Diese Einheit kann nicht verschoben werden.";
  const currentDate=prior&&prior.status==="moved"?prior.newDate:source.date;
  if(date===currentDate)return "Bitte einen anderen Trainingstag auswählen.";
  if(sessionMoveDone(type,source,currentDate))return "Ein bereits absolviertes Training kann nicht verschoben werden.";
  const conflicts=sessionMoveConflicts(type,key,date);
  if(conflicts.some(function(c){return c.item.race||sessionMoveDone(type,c.item,c.date)||(type==="strength"&&hasCombinedProgress({...c.item,sourceDate:c.item.date,date:c.date}));}))return "An diesem Termin liegt eine begonnene oder absolvierte Einheit bzw. der Wettkampf. Dieser Termin ist geschützt.";
  return "";
}
function allowedSessionMoveDate(type,key,date){return !sessionMoveProblem(type,key,date);}
function nextAllowedSessionDate(type,key){
  const today=todayKey(),maxDate=sessionMoveEnd(type);
  const item=sessionMoveEntries(type).find(x=>sessionMoveKey(type,x)===key);
  const current=getSessionAction(type,key)?.newDate||item?.date;
  if(!current||item.race||today>maxDate)return "";
  // Prefer an unoccupied slot, including today for overdue sessions.
  let fallback="";
  for(let i=current<today?0:1;i<=35;i++){
    const candidate=addDateKey(today,i);
    if(candidate>maxDate)break;
    if(!allowedSessionMoveDate(type,key,candidate))continue;
    if(!sessionMoveConflicts(type,key,candidate).length)return candidate;
    fallback ||= candidate;
  }
  return fallback||(allowedSessionMoveDate(type,key,today)?today:"");
}
function sessionMoveDescription(type,item){
  return type==="run"?item.title+" · "+formatRunKm(item.km):"Kraft & Stabilität · "+combinedWorkoutDescription(item);
}
function renderSessionMovePreview(){
  const mode=document.querySelector("#sessionActionMode").value;
  const preview=document.querySelector("#sessionMovePreview"),confirm=document.querySelector("#sessionActionConfirm");
  if(mode!=="move"){if(preview)preview.textContent="";confirm.disabled=false;confirm.textContent="Training absagen";return;}
  const type=document.querySelector("#sessionActionType").value,key=document.querySelector("#sessionActionKey").value,date=document.querySelector("#sessionNewDate").value;
  const problem=sessionMoveProblem(type,key,date);
  const conflicts=problem?[]:sessionMoveConflicts(type,key,date);
  if(preview){
    const message=problem||(conflicts.length?"Ersetzt: "+conflicts.map(c=>type==="run"?c.item.title:"Kraft & Stabilität").join(", ")+".":"Termin frei.");
    preview.textContent=(date?fmtDateDE(date)+" · ":"")+message;
    preview.classList.toggle("invalid",!!problem);
  }
  for(const btn of document.querySelectorAll("[data-quick-date]")){
    btn.setAttribute("aria-pressed",String(btn.dataset.quickDate===date));
  }
  confirm.disabled=!!problem;
  confirm.textContent=conflicts.length?"Training ersetzen":"Verschiebung speichern";
}
function restoreReplacedSessions(type,key){
  Object.keys(state.sessionActions).forEach(function(k){
    const action=state.sessionActions[k];
    if(k.indexOf(type+":")===0&&action.replacedBy===key){
      if(action.previousAction)state.sessionActions[k]=action.previousAction;
      else delete state.sessionActions[k];
    }
  });
}
function openSessionAction(type,key,mode){
  const dialog=document.querySelector("#sessionActionDialog");if(!dialog)return;
  const action=getSessionAction(type,key);
  const item=sessionMoveEntries(type).find(x=>sessionMoveKey(type,x)===key);
  if(!item||sessionMoveDone(type,item,action?.newDate||item.date))return;
  document.querySelector("#sessionActionType").value=type;
  document.querySelector("#sessionActionKey").value=key;
  document.querySelector("#sessionActionMode").value=mode;
  document.querySelector("#sessionActionTitle").textContent=(type==="strength"?"Kraft & Stabilität gemeinsam":"Training")+(mode==="move"?" verschieben":" absagen");
  document.querySelector("#sessionActionConfirm").textContent=mode==="move"?"Verschiebung speichern":"Training absagen";
  const moveFields=document.querySelector("#sessionMoveFields"),dateInput=document.querySelector("#sessionNewDate");
  moveFields.hidden=mode!=="move";
  dateInput.min=todayKey();
  dateInput.max=sessionMoveEnd(type);
  dateInput.value=mode==="move"?nextAllowedSessionDate(type,key):"";
  if(mode==="move"){
    const buttons=document.querySelectorAll("[data-quick-date]");
    const today=todayKey();
    buttons.forEach((btn,i)=>{
      const date=addDateKey(today,i);
      btn.dataset.quickDate=date;
      btn.disabled=!allowedSessionMoveDate(type,key,date);
      btn.onclick=()=>{dateInput.value=date;renderSessionMovePreview();};
    });
  }
  const reasonFields=document.querySelector("#sessionReasonFields");
  if(reasonFields)reasonFields.hidden=mode==="move";
  document.querySelectorAll("[data-session-reason]").forEach(function(btn){btn.classList.remove("selected");btn.setAttribute("aria-pressed","false");});
  renderSessionMovePreview();
  // Do not open the native date picker while the modal is opening (iOS Safari/PWA).
  // Focus the close button instead; the date picker opens only on an explicit tap.
  if(!dialog.open){
    const closeButton=document.querySelector("#sessionActionClose");
    if(closeButton)closeButton.setAttribute("autofocus","");
    dialog.showModal();
  }
}
function closeSessionAction(){const dialog=document.querySelector("#sessionActionDialog");if(dialog&&dialog.open)dialog.close();}
function confirmSessionAction(){
  const type=document.querySelector("#sessionActionType").value,key=document.querySelector("#sessionActionKey").value,mode=document.querySelector("#sessionActionMode").value;
  const chosen=document.querySelector("[data-session-reason].selected");
  if(mode==="cancel"&&!chosen){alert("Bitte einen Grund über einen der drei Buttons auswählen.");return;}
  const update={status:mode==="move"?"moved":"cancelled",reason:chosen?chosen.dataset.sessionReason:null,updatedAt:new Date().toISOString()};
  let conflicts=[];
  if(mode==="move"){
    const date=document.querySelector("#sessionNewDate").value,problem=sessionMoveProblem(type,key,date);
    if(problem){renderSessionMovePreview();return;}
    conflicts=sessionMoveConflicts(type,key,date);
    update.newDate=date;
  }
  if(!applySessionChange(type,key,mode,update,conflicts))return;
  save();updateReminderCalendar();closeSessionAction();render();
}
function applySessionChange(type,key,mode,update,conflicts){
  const source=sessionMoveEntries(type).find(x=>sessionMoveKey(type,x)===key);
  const oldAction=getSessionAction(type,key);
  if(!source||sessionMoveDone(type,source,oldAction?.newDate||source.date))return;
  if(type==="strength"&&state.activeStrengthSessionDate===key&&(timer||timerElapsed)){alert("Bitte zuerst den Plank-Timer stoppen und speichern oder zurücksetzen.");return;}
  if(type==="strength"){
    // Preserve the original session association of older, undated-by-target records before rescheduling.
    const plan=effectiveStrengthEntries(),index=plan.findIndex(x=>x.sourceDate===key),current=plan[index],next=plan[index+1];
    if(current)state.records.forEach(r=>{if(r.type!=="knee"&&!r.targetDate&&r.date>=current.date&&r.date<(next?.date||"9999-12-31")&&(key>="2027"?r.date===key:r.date<"2027"))r.targetDate=key;});
  }
  if(type==="strength"&&state.activeStrengthSessionDate===key){
    stashActiveStrengthInputs();state.activeStrengthSessionDate=null;
  }
  state.sessionActions=state.sessionActions||{};
  restoreReplacedSessions(type,key);
  conflicts.forEach(function(conflict){
    const conflictKey=type+":"+conflict.key;
    state.sessionActions[conflictKey]={status:"cancelled",reason:"Durch Verschiebung ersetzt",replacedBy:key,replacedDate:conflict.date,previousAction:state.sessionActions[conflictKey]||null,updatedAt:new Date().toISOString()};
  });
  if(mode==="cancel"&&oldAction?.status==="moved"){
    update.replacedDate=oldAction.newDate;
    update.previousAction=oldAction;
  }
  state.sessionActions[type+":"+key]=update;
  if(mode==="move"){
    calendarSelectedDate=update.newDate;
    calendarMonthKey=update.newDate.slice(0,7);
  }
  if(type==="run"&&mode==="cancel"&&state.activeRunSessionId===key)state.activeRunSessionId=null;
  return true;
}
function handleSessionActions(event){
  const button=event.target.closest("[data-session-action]");
  if(button){
    if(!button.closest("#page-overview"))return;
    const type=button.dataset.sessionType,key=button.dataset.sessionKey,action=button.dataset.sessionAction;
    if(action==="undo"){
      if(state.sessionActions){
        let root=key,record=getSessionAction(type,root);
        const seen=new Set();
        while(record&&record.replacedBy&&!seen.has(root)){
          seen.add(root);root=record.replacedBy;record=getSessionAction(type,root);
        }
        const previous=record?.previousAction;
        const dest=previous?.newDate||sessionMoveEntries(type).find(x=>sessionMoveKey(type,x)===root)?.date;
        if(!dest||sessionMoveConflicts(type,root,dest).length){
          alert("Der ursprüngliche Termin ist inzwischen belegt.");return;
        }
        if(previous)state.sessionActions[type+":"+root]=previous;
        else delete state.sessionActions[type+":"+root];
        restoreReplacedSessions(type,root);
      }
      save();updateReminderCalendar();render();return;
    }
    openSessionAction(type,key,action);return;
  }
  const complete=event.target.closest("[data-run-complete]");
  if(complete){
    const id=complete.dataset.runComplete,session=RUN_SESSIONS.find(function(s){return s.id===id;});if(!session)return;
    state.runDone=state.runDone||{};if(state.runDone[id]?.done)return;
    const current=effectiveRunEntries().find(s=>s.id===id);if(!current||current.scheduledDate>todayKey())return;
    state.runDone[id]={done:true,completedDate:todayKey(),km:session.km};state.activeRunSessionId=id;save();renderRunning();renderCalendar();renderOverdueHistory();return;
  }
}
document.addEventListener("click",handleSessionActions);
document.addEventListener("click",function(event){
  const button=event.target.closest("[data-session-reason]");if(!button)return;
  document.querySelectorAll("[data-session-reason]").forEach(function(item){const active=item===button;item.classList.toggle("selected",active);item.setAttribute("aria-pressed",active?"true":"false");});
});
document.querySelector("#sessionNewDate")?.addEventListener("input",renderSessionMovePreview);
document.querySelector("#sessionNewDate")?.addEventListener("change",renderSessionMovePreview);
document.querySelector("#sessionActionConfirm")?.addEventListener("click",confirmSessionAction);
document.querySelector("#sessionActionClose")?.addEventListener("click",closeSessionAction);
document.querySelector("#sessionActionCloseSecondary")?.addEventListener("click",closeSessionAction);
document.querySelector("#sessionActionDialog")?.addEventListener("click",function(event){if(event.target===event.currentTarget)closeSessionAction();});
document.addEventListener("change",function(event){
  const input=event.target.closest("[data-run-stretch]");if(!input)return;
  const sessionId=input.dataset.sessionId;
  if(storeStretchProgress(sessionId,input.dataset.stretchId,input.checked,todayKey())){
    state.activeRunSessionId=sessionId;
    save();renderRunning();renderRunStretchHistory();renderCalendar();renderOverdueHistory();
  }
});
function showBenchmarkEntry(){
  if(window.spPages)return window.spPages.open("runBenchmarkFormDetails");
  document.querySelector("#benchmarkFold").open=true;
  document.querySelector("#runBenchmarkFormDetails").open=true;
}
function resetRunBenchmarkForm(preferredDate){
  const form=document.querySelector("#runBenchmarkForm");if(!form)return;
  form.reset();document.querySelector("#runBenchmarkId").value="";
  document.querySelector("#runBenchmarkDate").value=preferredDate||nextRunBenchmarkDate()||todayKey();
  document.querySelector("#runBenchmarkDistance").value="5.00";
  document.querySelector("#runBenchmarkSaveButton").textContent="Ergebnis speichern";
  document.querySelector("#runBenchmarkCancel").hidden=true;
  document.querySelector("#runBenchmarkFormMessage").textContent="";
}
function updateRunBenchmarkPace(){
  const time=parseRunClock(document.querySelector("#runBenchmarkTime")?.value);
  const distance=Number(document.querySelector("#runBenchmarkDistance")?.value);
  const pace=document.querySelector("#runBenchmarkPace");
  if(time!==null&&time>0&&Number.isFinite(distance)&&distance>0&&pace)pace.value=formatRunClock(Math.round(time/distance));
}
document.querySelector("#runBenchmarkTime")?.addEventListener("input",updateRunBenchmarkPace);
document.querySelector("#runBenchmarkDistance")?.addEventListener("input",updateRunBenchmarkPace);
document.querySelector("#runBenchmarkForm")?.addEventListener("submit",function(event){
  event.preventDefault();
  const date=document.querySelector("#runBenchmarkDate").value;
  const durationSeconds=parseRunClock(document.querySelector("#runBenchmarkTime").value);
  const distanceKm=Number(document.querySelector("#runBenchmarkDistance").value);
  const avgHr=Number(document.querySelector("#runBenchmarkHr").value);
  const avgPaceSeconds=parseRunClock(document.querySelector("#runBenchmarkPace").value);
  const message=document.querySelector("#runBenchmarkFormMessage");
  if(!date||durationSeconds===null||durationSeconds<=0||!Number.isFinite(distanceKm)||distanceKm<=0||!Number.isFinite(avgHr)||avgHr<50||avgHr>220||avgPaceSeconds===null||avgPaceSeconds<=0){
    message.textContent="Bitte Datum, Zeit (mm:ss), Distanz, Ø-Herzfrequenz und Ø-Pace vollständig und gültig eintragen.";return;
  }
  state.runBenchmarks=Array.isArray(state.runBenchmarks)?state.runBenchmarks:[];
  const id=document.querySelector("#runBenchmarkId").value;
  const record={id:id||createRecordId(),date:date,durationSeconds:durationSeconds,distanceKm:distanceKm,avgHr:Math.round(avgHr),avgPaceSeconds:avgPaceSeconds};
  const existing=state.runBenchmarks.findIndex(function(item){return item.id===id;});
  if(existing>=0)state.runBenchmarks[existing]=record;else state.runBenchmarks.push(record);
  save();resetRunBenchmarkForm();renderRunBenchmarkHistory();renderRunning();renderCalendar();
  message.textContent="Ausdauer-Test gespeichert.";
});
document.querySelector("#runBenchmarkCancel")?.addEventListener("click",function(){resetRunBenchmarkForm();});
document.addEventListener("click",function(event){
  const open=event.target.closest("[data-open-run-benchmark]");
  if(open){setActivePage("history");resetRunBenchmarkForm(open.dataset.openRunBenchmark);showBenchmarkEntry();document.querySelector("#runBenchmarkForm")?.scrollIntoView({behavior:"smooth",block:"start"});document.querySelector("#runBenchmarkTime")?.focus({preventScroll:true});return;}
  const edit=event.target.closest("[data-run-benchmark-edit]");
  if(edit){
    const item=(state.runBenchmarks||[]).find(function(x){return x.id===edit.dataset.runBenchmarkEdit;});if(!item)return;
    setActivePage("history");document.querySelector("#runBenchmarkId").value=item.id;
    document.querySelector("#runBenchmarkDate").value=item.date;
    document.querySelector("#runBenchmarkTime").value=formatRunClock(item.durationSeconds);
    document.querySelector("#runBenchmarkDistance").value=Number(item.distanceKm).toFixed(2);
    document.querySelector("#runBenchmarkHr").value=String(item.avgHr);
    document.querySelector("#runBenchmarkPace").value=formatRunClock(item.avgPaceSeconds);
    document.querySelector("#runBenchmarkSaveButton").textContent="Änderungen speichern";
    document.querySelector("#runBenchmarkCancel").hidden=false;
    document.querySelector("#runBenchmarkFormMessage").textContent="Eintrag wird bearbeitet.";
    showBenchmarkEntry();
    document.querySelector("#runBenchmarkForm")?.scrollIntoView({behavior:"smooth",block:"start"});return;
  }
  const remove=event.target.closest("[data-run-benchmark-delete]");
  if(remove){if(!confirm("Diesen Ausdauer-Test wirklich löschen?"))return;
    state.runBenchmarks=(state.runBenchmarks||[]).filter(function(x){return x.id!==remove.dataset.runBenchmarkDelete;});
    save();renderRunBenchmarkHistory();renderRunning();
  }
});

const EXACT_PLAN=[{"date":"2026-08-24","pushups":80,"plank":70,"sets":"10×8","checkpoint":false},{"date":"2026-08-26","pushups":89,"plank":77,"sets":"5×8 + 7×7","checkpoint":false},{"date":"2026-08-28","pushups":98,"plank":85,"sets":"10×9 + 1×8","checkpoint":false},{"date":"2026-08-31","pushups":107,"plank":92,"sets":"11×9 + 1×8","checkpoint":false},{"date":"2026-09-02","pushups":116,"plank":100,"sets":"12×9 + 1×8","checkpoint":false},{"date":"2026-09-04","pushups":125,"plank":107,"sets":"8×10 + 5×9","checkpoint":true},{"date":"2026-09-07","pushups":134,"plank":114,"sets":"8×10 + 6×9","checkpoint":false},{"date":"2026-09-09","pushups":143,"plank":122,"sets":"8×10 + 7×9","checkpoint":false},{"date":"2026-09-11","pushups":152,"plank":129,"sets":"12×11 + 2×10","checkpoint":false},{"date":"2026-09-14","pushups":161,"plank":137,"sets":"11×11 + 4×10","checkpoint":false},{"date":"2026-09-16","pushups":170,"plank":144,"sets":"10×11 + 6×10","checkpoint":false},{"date":"2026-09-18","pushups":179,"plank":152,"sets":"14×12 + 1×11","checkpoint":true},{"date":"2026-09-21","pushups":188,"plank":159,"sets":"12×12 + 4×11","checkpoint":false},{"date":"2026-09-23","pushups":194,"plank":162,"sets":"2×13 + 14×12","checkpoint":false},{"date":"2026-09-25","pushups":199,"plank":164,"sets":"7×13 + 9×12","checkpoint":false},{"date":"2026-09-28","pushups":205,"plank":167,"sets":"13×13 + 3×12","checkpoint":false},{"date":"2026-09-30","pushups":210,"plank":170,"sets":"2×14 + 14×13","checkpoint":false},{"date":"2026-10-02","pushups":216,"plank":173,"sets":"8×14 + 8×13","checkpoint":true},{"date":"2026-10-05","pushups":222,"plank":175,"sets":"14×14 + 2×13","checkpoint":false},{"date":"2026-10-07","pushups":227,"plank":178,"sets":"3×15 + 13×14","checkpoint":false},{"date":"2026-10-09","pushups":233,"plank":181,"sets":"9×15 + 7×14","checkpoint":false},{"date":"2026-10-12","pushups":238,"plank":183,"sets":"14×15 + 2×14","checkpoint":false},{"date":"2026-10-14","pushups":244,"plank":186,"sets":"6×15 + 11×14","checkpoint":false},{"date":"2026-10-16","pushups":250,"plank":189,"sets":"12×15 + 5×14","checkpoint":true},{"date":"2026-10-19","pushups":255,"plank":191,"sets":"17×15","checkpoint":false},{"date":"2026-10-21","pushups":261,"plank":194,"sets":"6×16 + 11×15","checkpoint":false},{"date":"2026-10-23","pushups":266,"plank":197,"sets":"11×16 + 6×15","checkpoint":false},{"date":"2026-10-26","pushups":272,"plank":199,"sets":"17×16","checkpoint":false},{"date":"2026-10-28","pushups":278,"plank":202,"sets":"6×17 + 11×16","checkpoint":false},{"date":"2026-10-30","pushups":283,"plank":205,"sets":"11×17 + 6×16","checkpoint":true},{"date":"2026-11-02","pushups":216,"plank":173,"sets":"8×14 + 8×13","checkpoint":true},{"date":"2026-11-04","pushups":221,"plank":176,"sets":"13×14 + 3×13","checkpoint":false},{"date":"2026-11-06","pushups":227,"plank":178,"sets":"3×15 + 13×14","checkpoint":false},{"date":"2026-11-09","pushups":232,"plank":181,"sets":"8×15 + 8×14","checkpoint":false},{"date":"2026-11-11","pushups":238,"plank":183,"sets":"14×15 + 2×14","checkpoint":false},{"date":"2026-11-13","pushups":243,"plank":186,"sets":"3×16 + 13×15","checkpoint":true},{"date":"2026-11-16","pushups":248,"plank":188,"sets":"8×16 + 8×15","checkpoint":false},{"date":"2026-11-18","pushups":254,"plank":191,"sets":"14×16 + 2×15","checkpoint":false},{"date":"2026-11-20","pushups":259,"plank":194,"sets":"3×17 + 13×16","checkpoint":false},{"date":"2026-11-23","pushups":264,"plank":173,"sets":"9×16 + 8×15","checkpoint":false},{"date":"2026-11-25","pushups":270,"plank":173,"sets":"15×16 + 2×15","checkpoint":false},{"date":"2026-11-27","pushups":275,"plank":174,"sets":"3×17 + 14×16","checkpoint":true},{"date":"2026-11-30","pushups":281,"plank":174,"sets":"9×17 + 8×16","checkpoint":false},{"date":"2026-12-02","pushups":286,"plank":175,"sets":"14×17 + 3×16","checkpoint":false},{"date":"2026-12-04","pushups":291,"plank":175,"sets":"2×18 + 15×17","checkpoint":false},{"date":"2026-12-07","pushups":297,"plank":175,"sets":"8×18 + 9×17","checkpoint":false},{"date":"2026-12-09","pushups":302,"plank":176,"sets":"13×18 + 4×17","checkpoint":false},{"date":"2026-12-11","pushups":308,"plank":176,"sets":"2×19 + 15×18","checkpoint":true},{"date":"2026-12-14","pushups":313,"plank":177,"sets":"7×18 + 11×17","checkpoint":false},{"date":"2026-12-16","pushups":318,"plank":177,"sets":"12×18 + 6×17","checkpoint":false},{"date":"2026-12-18","pushups":324,"plank":178,"sets":"18×18","checkpoint":false},{"date":"2026-12-21","pushups":329,"plank":178,"sets":"5×19 + 13×18","checkpoint":false},{"date":"2026-12-23","pushups":334,"plank":178,"sets":"10×19 + 8×18","checkpoint":false},{"date":"2026-12-25","pushups":340,"plank":179,"sets":"16×19 + 2×18","checkpoint":true},{"date":"2026-12-28","pushups":345,"plank":179,"sets":"3×20 + 15×19","checkpoint":false},{"date":"2026-12-30","pushups":351,"plank":180,"sets":"9×20 + 9×19","checkpoint":false},{"date":"2026-12-31","pushups":356,"plank":180,"sets":"14×20 + 4×19","checkpoint":true}]

function defaultPlanControl(){
  return {
    version:PLAN_CONTROL_VERSION,
    paused:false,
    pauseStarted:null,
    frozenPushups:null,
    frozenPlank:null,
    resumeDate:null,
    resumePushups:null,
    resumePlank:null,
    pausedPushWasOptedIn:false
  };
}

function ensurePlanControl(){
  if(!state.planControl || Number(state.planControl.version)!==PLAN_CONTROL_VERSION){
    state.planControl=defaultPlanControl();
  }
  const pc=state.planControl;
  if(pc.frozenPlank!=null && Number.isFinite(Number(pc.frozenPlank))){
    pc.frozenPlank=Math.max(1,Math.min(PLAN_GOAL_PLANK,Math.round(Number(pc.frozenPlank))));
  }
  if(pc.resumePlank!=null && Number.isFinite(Number(pc.resumePlank))){
    pc.resumePlank=Math.max(1,Math.min(PLAN_GOAL_PLANK,Math.round(Number(pc.resumePlank))));
  }
  return pc;
}

function isPlanPaused(){return !!ensurePlanControl().paused;}

function makeSetSuggestion(pushups){
  const count=pushups<260?16:(pushups<310?17:18);
  const q=Math.floor(pushups/count);
  const r=pushups%count;
  if(!r)return `${count}×${q}`;
  return `${r}×${q+1} + ${count-r}×${q}`;
}

function dynamicTrainingDates(startKey){
  if(!startKey || startKey>PLAN_GOAL_DATE)return [];
  const out=[];
  let d=new Date(startKey+"T12:00:00");
  const end=new Date(PLAN_GOAL_DATE+"T12:00:00");
  let first=true;
  while(d<=end){
    const k=dateKeyFromDate(d);
    const dow=d.getDay();
    if(first || dow===1 || dow===3 || dow===5 || k===PLAN_GOAL_DATE){
      if(!out.includes(k))out.push(k);
    }
    first=false;
    d.setDate(d.getDate()+1);
  }
  if(startKey<=PLAN_GOAL_DATE && !out.includes(PLAN_GOAL_DATE))out.push(PLAN_GOAL_DATE);
  return out;
}

function buildDynamicPlan(startKey,startPushups,startPlank){
  const dates=dynamicTrainingDates(startKey);
  const startPush=Math.max(1,Math.min(PLAN_GOAL_PUSHUPS,Math.round(Number(startPushups)||PLAN_RESET_PUSHUPS)));
  const startPlankValue=Math.max(1,Math.min(PLAN_GOAL_PLANK,Math.round(Number(startPlank)||PLAN_RESET_PLANK)));
  return dates.map((k,i)=>{
    const ratio=dates.length<=1?1:i/(dates.length-1);
    const pushups=i===0?startPush:(i===dates.length-1?PLAN_GOAL_PUSHUPS:Math.round(startPush+(PLAN_GOAL_PUSHUPS-startPush)*ratio));
    const plank=i===0?startPlankValue:(i===dates.length-1?PLAN_GOAL_PLANK:Math.round(startPlankValue+(PLAN_GOAL_PLANK-startPlankValue)*ratio));
    return {date:k,pushups,plank,sets:makeSetSuggestion(pushups),checkpoint:i===0 || i===dates.length-1 || (i+1)%6===0};
  });
}

const YEAR_PLAN=strengthYear();
const basePlan=EXACT_PLAN.concat(YEAR_PLAN);
let cachedPlan;
function currentPlanIndex(){
  const {resumeDate:d,resumePushups:p,resumePlank:t}=ensurePlanControl();
  if(!cachedPlan||cachedPlan.d!==d||cachedPlan.p!==p||cachedPlan.t!==t){
    const entries=d&&d>=PLAN_RESET_DATE&&d<=PLAN_GOAL_DATE&&p&&t
      ? EXACT_PLAN.filter(x=>x.date<d).concat(buildDynamicPlan(d,p,t),YEAR_PLAN)
      : basePlan;
    cachedPlan={d,p,t,entries,byDate:new Map(entries.map(x=>[x.date,x]))};
  }
  return cachedPlan;
}
function activePlanEntries(){return currentPlanIndex().entries.slice();}
function planForDate(k){return currentPlanIndex().byDate.get(k)||null;}
function nextPlanEntry(k){return effectiveStrengthEntries().find(x=>x.date>=k)||null;}
function latestPlanOnOrBefore(k){
  let found=null;
  for(const item of effectiveStrengthEntries()){if(item.date<=k)found=item;else break;}
  return found;
}

function strengthOnlyProgress(item){
  const sourceDate=item.sourceDate||item.date;
  if(sourceDate>="2027"){
    const saved=state.records.filter(r=>r.type!=="knee"&&(r.targetDate||r.date)===sourceDate);
    const count=saved.reduce((n,r)=>n+Number(r.pushups||0),0);
    return {push:count+(state.activeStrengthSessionDate===sourceDate?state.todayPushups:0),plank:0,done:count>=100||saved.some(r=>r.completedWorkout)};
  }
  const plan=effectiveStrengthEntries(activePlanEntries().filter(x=>x.date<"2027"));
  const idx=plan.findIndex(x=>x.sourceDate===sourceDate),next=idx>=0?(plan[idx+1]||null):null,end=next?next.date:"2027-01-01";
  const recs=state.records.filter(r=>r.type!=="knee"&&(r.targetDate?r.targetDate===sourceDate:r.date>=item.date&&r.date<end));
  const savedPush=recs.reduce((a,r)=>a+(r.pushups||0),0),savedPlank=recs.reduce((a,r)=>a+(r.plank||0),0);
  const includeToday=state.activeStrengthSessionDate?state.activeStrengthSessionDate===sourceDate:(todayKey()>=item.date&&todayKey()<end);
  const push=savedPush+(includeToday?state.todayPushups:0),plank=savedPlank+(includeToday?state.todayPlank:0);
  const manuallyCompleted=state.records.some(r=>r.type!=="knee"&&r.completedWorkout===true&&r.targetDate===sourceDate);
  return {push,plank,done:manuallyCompleted||(savedPush>=item.pushups&&savedPlank>=item.plank)};
}
function combinedKneeProgress(sourceDate){
  const plan=kneePlanFor(sourceDate),total=totalKneeSetCount(plan),record=findKneeRecordByDate(sourceDate);
  const completed=completedKneeSetCount(sourceDate,plan);
  const legacy=!!(state.kneeDone?.[sourceDate]&&!Object.keys(state.kneeSets?.[sourceDate]||{}).length);
  return {plan,total,completed:legacy?total:completed,done:total===0||legacy||completed===total||record?.kneeSessionCompleted===true};
}
function workoutProgress(item){
  const strength=strengthOnlyProgress(item),knee=combinedKneeProgress(item.sourceDate||item.date);
  return {...strength,strengthDone:strength.done,kneeDone:knee.done,kneeCompleted:knee.completed,kneeTotal:knee.total,done:strength.done&&knee.done};
}
function combinedWorkoutDescription(item,compact=false){
  const knee=combinedKneeProgress(item.sourceDate||item.date);
  if(compact&&knee.plan.minutes)return "100 Liegestütze · "+knee.plan.exercises.length+" Übungen · ca. "+knee.plan.minutes+" Min.";
  if(!item.plank)return "100 Liegestütze · "+(knee.plan.minutes?"ca. "+knee.plan.minutes+" Min. · ":"")+knee.plan.exercises.map(x=>x.name+" ("+x.sets+" × "+x.prescription+")").join(" · ");
  return item.pushups+" Liegestütze · "+fmtTime(item.plank)+" Plank"+(knee.total?" · "+knee.plan.exercises.length+" Beinübungen ("+knee.total+" Sätze)":"");
}
function combinedWorkoutProgressText(item,p){
  if(!item.plank)return p.push+"/100 Liegestütze · "+p.kneeCompleted+"/"+p.kneeTotal+" Sätze";
  return p.push+"/"+item.pushups+" Liegestütze · "+fmtTime(p.plank)+"/"+fmtTime(item.plank)+" Plank"+(p.kneeTotal?" · "+p.kneeCompleted+"/"+p.kneeTotal+" Beinsätze":"");
}
function hasCombinedProgress(item){
  const p=workoutProgress(item);return p.push>0||p.plank>0||p.kneeCompleted>0||p.strengthDone||!!findKneeRecordByDate(item.sourceDate||item.date);
}
function stashActiveStrengthInputs(){
  const key=state.activeStrengthSessionDate;
  if(!key||!(state.todayPushups||state.todayPlank))return;
  state.records.push({id:createRecordId(),date:state.todayDate,targetDate:key,pushups:state.todayPushups,plank:state.todayPlank,bestSinglePlank:state.todayBestSinglePlank||0});
  state.todayPushups=0;state.todayPlank=0;state.todayBestSinglePlank=0;
}
function selectStrengthSession(key){
  if(timer||timerElapsed){alert("Bitte zuerst den laufenden Plank-Timer stoppen und speichern oder zurücksetzen.");return false;}
  if(state.activeStrengthSessionDate!==key){stashActiveStrengthInputs();state.activeStrengthSessionDate=key;}
  return true;
}
function openWorkout(){
  if(isPlanPaused())return null;
  const previousKey=state.activeStrengthSessionDate;
  const key=todayKey();
  let due=effectiveStrengthEntries().filter(x=>x.date<=key);
  if(key>=PLAN_RESET_EFFECTIVE)due=due.filter(x=>x.sourceDate>=PLAN_RESET_DATE);
  let selected=due.find(x=>x.sourceDate===state.activeStrengthSessionDate)||null;
  if(selected&&workoutProgress(selected).done){selected=null;stashActiveStrengthInputs();state.activeStrengthSessionDate=null;}
  if(!selected){
    selected=due.find(x=>(key<"2027"||x.date===key)&&!workoutProgress(x).done)||null;
    const nextKey=selected?selected.sourceDate:null;
    if(state.activeStrengthSessionDate&&state.activeStrengthSessionDate!==nextKey)stashActiveStrengthInputs();
    state.activeStrengthSessionDate=nextKey;
  }
  if(previousKey!==state.activeStrengthSessionDate)save();
  if(!selected)return null;
  const p=workoutProgress(selected);
  return {...selected,progressPush:p.push,progressPlank:p.plank};
}

const longCalendarDate=new Intl.DateTimeFormat("de-DE",{weekday:"long",day:"2-digit",month:"2-digit",year:"numeric"});
function fmtDateDE(key){
  if(!key) return "";
  const [y,m,d]=key.split("-").map(Number);
  return longCalendarDate.format(new Date(y,m-1,d));
}


const STORAGE_KEY = "pushupPlankCoach.v2";
const BACKUP_DB_NAME="superPaul.localBackups";
const BACKUP_META_KEY="superPaul.backupMeta.v1";
let backupQueue=Promise.resolve(),backupDbPromise=null,backupStorageStatus="Wird geprüft …",backupError="",primarySaveError="",backupLoadOK=true,backupHadPrimary=false;

function initialTrainingState(){return {
  todayDate: todayKey(),
  todayPushups: 0,
  todayPlank: 0,
  todayBestSinglePlank: 0,
  records: [],
  kneeSets: {},
  kneeDone: {},
  planControl: null,
  sessionActions: {},
  runDone: {},
  runStretchDone: {},
  runStretchDoneAt: {},
  runStretchUpdatedAt: {},
  runStretchRoutineSize: {},
  runBenchmarks: [],
  garminRuns: {},
  runCoachFeedback: {},
  activeRunSessionId: null,
  activeStrengthSessionDate: null
};}
let state=initialTrainingState();

let timer = null;
let timerStart = null;
let timerElapsed = 0;

function todayKey(){
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function fmtTime(sec){
  sec = Math.max(0, Math.floor(sec));
  return `${Math.floor(sec/60)}:${String(sec%60).padStart(2,"0")}`;
}

function fmtLong(sec){
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec/3600);
  const m = Math.floor((sec%3600)/60);
  const s = sec%60;
  return h ? `${h}h ${m}m ${s}s` : `${m}m ${s}s`;
}

function currentTarget(){
  const pc=ensurePlanControl();
  if(pc.paused&&pc.frozenPushups&&pc.frozenPlank)return {pushups:pc.frozenPushups,plank:pc.frozenPlank,sets:makeSetSuggestion(pc.frozenPushups),paused:true};
  const open=openWorkout();if(open)return open;
  const key=todayKey(),plan=effectiveStrengthEntries();
  if(key>=PLAN_RESET_EFFECTIVE){const next=plan.find(x=>x.date>=key&&x.sourceDate>=PLAN_RESET_DATE);if(next)return next;}
  const past=plan.filter(x=>x.date<=key);
  return past[past.length-1]||{pushups:PLAN_RESET_PUSHUPS,plank:PLAN_RESET_PLANK,sets:makeSetSuggestion(PLAN_RESET_PUSHUPS)};
}

function createRecordId(){
  if(window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return `rec-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function ensureRecordIds(){
  let changed=false;
  state.records=state.records.map(r=>{
    if(r.id) return r;
    changed=true;
    return {...r,id:createRecordId()};
  });
  if(changed) save();
}

function findRecordById(id){
  return state.records.find(r=>r.id===id) || null;
}

function load(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(raw){const parsed=JSON.parse(raw);if(!validTrainingState(parsed))throw new Error("Ungültige lokale Daten");state={...state,...parsed};backupHadPrimary=true;}
  }catch(e){backupLoadOK=false;console.error("Lokale Trainingsdaten konnten nicht gelesen werden",e);}
  ensurePlanControl();
  state.sessionActions=state.sessionActions||{};
  state.runDone=state.runDone||{};
  normalizeStretchState();
  state.activeStrengthSessionDate=state.activeStrengthSessionDate||null;
  state.runBenchmarks=Array.isArray(state.runBenchmarks)?state.runBenchmarks:[];
  rollover();
  ensureRecordIds();
}

function save(){
  if(!backupLoadOK){primarySaveError="Lokale Daten konnten nicht gelesen werden. Bitte eine Sicherung wiederherstellen.";renderBackupSummary();return;}
  const serialized=JSON.stringify(state);
  try{
    localStorage.setItem(STORAGE_KEY,serialized);
    primarySaveError="";backupHadPrimary=true;
    updateBackupMeta({lastSavedAt:new Date().toISOString()});
  }catch(error){primarySaveError="Trainingsdaten konnten nicht gespeichert werden. Bitte sofort eine externe Sicherung erstellen.";renderBackupSummary();queueDailyBackup(serialized);throw error;}
  queueDailyBackup(serialized);
  renderBackupSummary();
  window.scheduleSuperPaulCloudSync?.();
}

function rollover(){
  const t = todayKey();
  if(state.todayDate !== t){
    if(state.todayPushups > 0 || state.todayPlank > 0){
      state.records.push({
        id: createRecordId(),
        date: state.todayDate,
        targetDate: state.activeStrengthSessionDate||null,
        pushups: state.todayPushups,
        plank: state.todayPlank,
        bestSinglePlank: state.todayBestSinglePlank || 0
      });
    }
    if(t>="2027")state.activeStrengthSessionDate=null;
    state.todayDate = t;
    state.todayPushups = 0;
    state.todayPlank = 0;
    state.todayBestSinglePlank = 0;
    save();
  }
}

function totals(){
  const workoutRecords = state.records.filter(r=>r.type!=="knee");
  const completedPush = workoutRecords.reduce((a,r)=>a+Number(r.pushups||0),0);
  const completedPlank = workoutRecords.reduce((a,r)=>a+(r.plank||0),0);
  const bestPush = Math.max(state.todayPushups, ...workoutRecords.map(r=>r.pushups||0), 0);
  const bestPlank = Math.max(state.todayBestSinglePlank||0, ...workoutRecords.map(r=>r.bestSinglePlank||0), 0);
  return {
    pushups: completedPush,
    plank: completedPlank,
    bestPush,
    bestPlank
  };
}

function mondayKeyFor(dateLike){
  const d=typeof dateLike==="string" ? new Date(dateLike+"T12:00:00") : new Date(dateLike);
  const day=(d.getDay()+6)%7;
  d.setDate(d.getDate()-day);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function isoWeekLabel(key){
  const [y,m,d]=key.split("-").map(Number);
  const date=new Date(Date.UTC(y,m-1,d));
  const day=date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate()+4-day);
  const yearStart=new Date(Date.UTC(date.getUTCFullYear(),0,1));
  const week=Math.ceil((((date-yearStart)/86400000)+1)/7);
  return `KW${String(week).padStart(2,"0")}`;
}

function weeklyPerformance(weeks=8){
  const currentMonday=new Date(mondayKeyFor(todayKey())+"T12:00:00");
  const rows=[];
  for(let i=weeks-1;i>=0;i--){
    const d=new Date(currentMonday);
    d.setDate(d.getDate()-i*7);
    const key=mondayKeyFor(d);
    rows.push({key,label:isoWeekLabel(key),pushups:0,plank:0});
  }
  const byKey=new Map(rows.map(r=>[r.key,r]));
  state.records.filter(r=>r.type!=="knee" && r.date).forEach(r=>{
    const wk=mondayKeyFor(r.date);
    const row=byKey.get(wk);
    if(!row) return;
    row.pushups+=Number(r.pushups)||0;
    row.plank+=Number(r.plank)||0;
  });
  return rows;
}

function historyDaySummaries(){
  const byDate=new Map();

  state.records.forEach(record=>{
    const date=record?.date;
    if(!date) return;
    if(!byDate.has(date)){
      byDate.set(date,{
        date,
        workoutRecords:[],
        kneeRecords:[],
        pushups:0,
        plank:0,
        bestSinglePlank:0,
        kneeCompletedSets:0,
        kneeTotalSets:0,
        kneeDone:false,
        kneeSessionCompleted:false,
        kneeExercises:[]
      });
    }
    const day=byDate.get(date);
    if(record.type==="knee"){
      day.kneeRecords.push(record);
      day.kneeSessionCompleted=day.kneeSessionCompleted || record.kneeSessionCompleted===true;
    }else{
      day.workoutRecords.push(record);
      day.pushups+=Number(record.pushups)||0;
      day.plank+=Number(record.plank)||0;
      day.bestSinglePlank=Math.max(day.bestSinglePlank,Number(record.bestSinglePlank)||0);
    }
  });

  for(const day of byDate.values()){
    // Normalerweise existiert pro Tag genau ein Stabilitätseintrag. Falls alte Daten
    // mehrere enthalten, wird je Übung der höchste erfasste Satzstand verwendet.
    const exerciseMap=new Map();
    day.kneeRecords.forEach(record=>{
      (record.kneeExercises||[]).forEach(ex=>{
        const existing=exerciseMap.get(ex.id);
        const doneSets=Math.max(0,Number(ex.doneSets)||0);
        const sets=Math.max(0,Number(ex.sets)||0);
        if(!existing){
          exerciseMap.set(ex.id,{...ex,sets,doneSets:Math.min(sets,doneSets)});
        }else{
          existing.sets=Math.max(existing.sets,sets);
          existing.doneSets=Math.max(existing.doneSets,Math.min(sets,doneSets));
          existing.name=existing.name||ex.name;
          existing.prescription=existing.prescription||ex.prescription;
        }
      });
    });
    day.kneeExercises=[...exerciseMap.values()];

    // Falls für einen Trainingstag noch kein eigener Historieneintrag der Stabilität
    // existiert, trotzdem den geplanten/aktuellen Satzstand dieses Tages anzeigen.
    if(!day.kneeExercises.length){
      const planned=kneePlanFor(day.date);
      if(planned.exercises.length){
        day.kneeExercises=planned.exercises.map(ex=>({
          id:ex.id,
          name:ex.name,
          sets:ex.sets,
          doneSets:exerciseCompletionCount(day.date,ex),
          prescription:ex.prescription
        }));
      }
    }

    if(day.kneeExercises.length){
      day.kneeCompletedSets=day.kneeExercises.reduce((sum,ex)=>sum+Math.min(ex.sets,ex.doneSets),0);
      day.kneeTotalSets=day.kneeExercises.reduce((sum,ex)=>sum+ex.sets,0);
      day.kneeDone=day.kneeTotalSets>0 && day.kneeCompletedSets===day.kneeTotalSets;
    }else if(day.kneeRecords.length){
      day.kneeCompletedSets=Math.max(0,...day.kneeRecords.map(r=>Number(r.kneeCompletedSets)||0));
      day.kneeTotalSets=Math.max(0,...day.kneeRecords.map(r=>Number(r.kneeTotalSets)||0));
      day.kneeDone=day.kneeTotalSets>0 && day.kneeCompletedSets===day.kneeTotalSets;
    }
  }

  return [...byDate.values()].sort((a,b)=>b.date.localeCompare(a.date));
}

function workoutRecordsForDate(date){
  return state.records.filter(r=>r.date===date && r.type!=="knee");
}

function kneeRecordsForDate(date){
  return state.records.filter(r=>r.date===date && r.type==="knee");
}

function mergedKneeExercisesForDate(date){
  const summary=historyDaySummaries().find(d=>d.date===date);
  return summary?.kneeExercises || [];
}

function renderKneeEditorForDate(date, preferredExercises=null, preferredPlanDate=null){
  const dayKneeRecords=kneeRecordsForDate(date);
  const existingRecord=dayKneeRecords[0] || null;
  const source=preferredExercises || mergedKneeExercisesForDate(date);

  let planDate=preferredPlanDate || existingRecord?.kneeDate || null;
  let plan=planDate ? kneePlanFor(planDate) : kneePlanFor(date);

  if(!planDate && plan.exercises.length){
    planDate=date;
  }

  // Wenn an diesem Kalendertag kein eigenes Stabilitätsprogramm geplant war,
  // das zuletzt fällige Programm anbieten. So lassen sich nachgeholte Einheiten
  // dem tatsächlichen Durchführungstag zuordnen und vollständig bearbeiten.
  if(!plan.exercises.length && !(source||[]).length){
    const fallbackDate=latestKneeDateOnOrBefore(date);
    if(fallbackDate){
      const fallbackPlan=kneePlanFor(fallbackDate);
      if(fallbackPlan.exercises.length){
        planDate=fallbackDate;
        plan=fallbackPlan;
      }
    }
  }

  if(!planDate && (source||[]).length){
    planDate=existingRecord?.kneeDate || date;
  }

  const sourceMap=new Map((source||[]).map(ex=>[ex.id,ex]));
  const exercises=plan.exercises.length
    ? plan.exercises.map(ex=>({
        id:ex.id,
        name:ex.name,
        sets:ex.sets,
        prescription:ex.prescription,
        doneSets:Math.max(0,Math.min(ex.sets,
          Number(sourceMap.get(ex.id)?.doneSets ?? exerciseCompletionCount(planDate,ex)) || 0
        ))
      }))
    : (source||[]).map(ex=>({
        ...ex,
        sets:Math.max(0,Number(ex.sets)||0),
        doneSets:Math.max(0,Math.min(Number(ex.sets)||0,Number(ex.doneSets)||0))
      }));

  editKneeFieldsList.dataset.kneePlanDate=planDate || date;

  if(!exercises.length){
    editKneeFieldsList.innerHTML=`<div class="edit-knee-help">Für diesen Tag ist kein Stabilitätsprogramm verfügbar.</div>`;
    return;
  }

  const carryoverNote=planDate && planDate!==date
    ? `<div class="edit-knee-program-note"><strong>Nachgeholtes Stabilitätsprogramm</strong><br>Ursprünglich fällig: ${fmtDateDE(planDate)} · Durchführung wird diesem Trainingstag zugeordnet.</div>`
    : `<div class="edit-knee-program-note"><strong>Stabilitätsprogramm dieses Trainingstags</strong></div>`;

  editKneeFieldsList.innerHTML=carryoverNote+exercises.map((ex,idx)=>`<label class="edit-field edit-knee-item">
    <span>Übung ${idx+1}: ${ex.name} <small>(${ex.sets} Sätze)</small></span>
    <input type="number" min="0" max="${ex.sets}" step="1" inputmode="numeric" data-knee-edit-id="${ex.id}" data-knee-name="${ex.name.replace(/"/g,"&quot;")}" data-knee-sets="${ex.sets}" data-knee-prescription="${(ex.prescription||"").replace(/"/g,"&quot;")}" value="${ex.doneSets}">
  </label>`).join("");
}

function renderWeeklyChart(){
  const el=document.querySelector("#weeklyChart");
  if(!el) return;
  const rows=weeklyPerformance(8);
  const maxPush=Math.max(1,...rows.map(r=>r.pushups));
  const maxPlank=Math.max(1,...rows.map(r=>r.plank));

  const series=(kind,title,unit,maxValue)=>`<div class="weekly-series ${kind}">
    <div class="weekly-series-title"><span>${title}</span><span class="weekly-series-unit">${unit}</span></div>
    <div class="weekly-bars">${rows.map(r=>{
      const value=kind==="push"?r.pushups:r.plank;
      const pct=value>0?Math.max(4,Math.round(value/maxValue*100)):0;
      const label=kind==="push"?String(value):(value?`${Math.round(value/60)} min`:"0 min");
      return `<div class="weekly-bar-col">
        <div class="weekly-value">${label}</div>
        <div class="weekly-bar-track"><div class="weekly-bar-fill" style="height:${pct}%"></div></div>
        <div class="weekly-week-label">${r.label}</div>
      </div>`;
    }).join("")}</div>
  </div>`;

  el.innerHTML=series("push","Liegestütze","Wiederholungen / Woche",maxPush)
    +series("plank","Plank","Gesamtzeit / Woche",maxPlank);
}


function overdueStrengthEntries(){
  if(isPlanPaused())return [];
  const today=todayKey();
  return effectiveStrengthEntries().filter(function(item){
    if(item.date>=today)return false;
    if(today>=PLAN_RESET_EFFECTIVE&&item.sourceDate<PLAN_RESET_DATE)return false;
    return !workoutProgress(item).done;
  });
}
function overdueRunEntries(){
  const today=todayKey();
  return effectiveRunEntries().filter(function(item){
    return item.scheduledDate<today&&!runUnitProgress(item.id).done;
  });
}
function renderOverdueHistory(){
  const box=document.querySelector("#historyOverdueWorkouts");if(!box)return;
  const strength=overdueStrengthEntries(),runs=overdueRunEntries();
  if(!strength.length&&!runs.length){
    box.innerHTML='<p class="entry-note">Keine offenen, verpassten Einheiten. Alle bisherigen Trainings sind erledigt.</p>';
    return;
  }
  const strengthHtml=strength.map(function(item){
    const progress=workoutProgress(item);
    return '<article class="history-overdue-row"><div class="history-overdue-meta"><span class="history-overdue-type">Kraft &amp; Stabilität</span><strong>'+fmtDateDE(item.date)+'</strong>'+(item.moved?'<small>Verschoben von '+fmtDateDE(item.sourceDate)+'</small>':"")+'</div><div class="history-overdue-description"><strong>'+combinedWorkoutDescription(item)+'</strong><small>Fortschritt: '+combinedWorkoutProgressText(item,progress)+'</small></div><button type="button" class="secondary-button" data-catch-up-strength="'+item.sourceDate+'">Nachholen</button></article>';
  }).join("");
  const runHtml=runs.map(function(item){
    return '<article class="history-overdue-row"><div class="history-overdue-meta"><span class="history-overdue-type">Laufen &amp; Dehnen</span><strong>'+fmtDateDE(item.scheduledDate)+'</strong>'+(item.optional?'<small>Optional</small>':"")+'</div><div class="history-overdue-description"><strong>'+item.title+' · '+formatRunKm(item.km)+'</strong><small>'+runUnitDetail(item.id)+' · '+item.detail+'</small></div><button type="button" class="secondary-button" data-catch-up-run="'+item.id+'">'+(runUnitProgress(item.id).runDone?"Dehnen fortsetzen":"Nachholen")+'</button></article>';
  }).join("");
  box.innerHTML=(strengthHtml?'<div class="history-overdue-group"><strong>Kraft &amp; Stabilität</strong>'+strengthHtml+'</div>':"")+
    (runHtml?'<div class="history-overdue-group"><strong>Laufeinheiten</strong>'+runHtml+'</div>':"");
}
document.addEventListener("click",function(event){
  const row=event.target.closest(".history-overdue-row");
  const strength=event.target.closest("[data-catch-up-strength]")||row?.querySelector("[data-catch-up-strength]");
  if(strength){
    if(!selectStrengthSession(strength.dataset.catchUpStrength))return;
    save();setActivePage("strength");
    document.querySelector("#page-strength .section-title").scrollIntoView({block:"start",behavior:"instant"});return;
  }
  const run=event.target.closest("[data-catch-up-run]")||row?.querySelector("[data-catch-up-run]");
  if(run){
    state.activeRunSessionId=run.dataset.catchUpRun;
    save();setActivePage("running");
    document.querySelector("#page-running .section-title").scrollIntoView({block:"start",behavior:"instant"});return;
  }
});

function render(){
  rollover();
  const t = currentTarget();
  const key=todayKey();
  const exactToday=planForDate(key);
  const open=openWorkout();
  const program=document.querySelector("#todayProgram");
  const trainingPanel=document.querySelector("#trainingPanel");
  const restPanel=document.querySelector("#restPanel");
  const actionsPanel=document.querySelector(".actions");
  const nextDateEl=document.querySelector("#nextTrainingDate");
  const paused=isPlanPaused();
  renderPlanControl();

  if(paused){
    const pc=ensurePlanControl();
    program.innerHTML=`<strong>Trainingsplan pausiert.</strong><br><span>Zielwerte eingefroren: ${pc.frozenPushups||t.pushups} Liegestütze + ${fmtTime(pc.frozenPlank||t.plank)} Plank.</span><br><span>Bis zur Fortsetzung werden keine planmäßigen Trainingserinnerungen gesendet.</span>`;
    trainingPanel.hidden=true;
    restPanel.hidden=false;
    actionsPanel.hidden=false;
    const title=restPanel.querySelector(".rest-title");
    const copy=restPanel.querySelector("p");
    if(title)title.textContent="Trainingsplan pausiert";
    if(copy)copy.textContent="Dein Trainingsstand bleibt eingefroren. Mit „Trainingsplan fortsetzen“ startest du wieder mit denselben Zielwerten.";
    if(nextDateEl)nextDateEl.textContent="Fortsetzen, wenn du wieder einsteigen möchtest.";
  }else if(open){
    const overdue=open.date<key;
    program.innerHTML=(overdue?`<strong>Training noch offen.</strong>`:`<strong>Training ist heute fällig.</strong>`)
      +`<br>${combinedWorkoutDescription(open,true)}`
      +(open.sets?`<br><span>Satzvorschlag: ${open.sets}</span>`:"")
      +(overdue?`<br><span>Fällig seit: ${fmtDateDE(open.date)}</span>`:"")
      +(open.checkpoint?`<br><span>✓ Kontrollpunkt / Zieltest</span>`:"");
    trainingPanel.hidden=false;restPanel.hidden=true;actionsPanel.hidden=false;
  }else{
    program.innerHTML=`<strong style="color:var(--plank)">Regenerationstag.</strong><br><span>Das letzte fällige Training ist erfüllt.</span>`;
    trainingPanel.hidden=true;restPanel.hidden=false;actionsPanel.hidden=false;
    const title=restPanel.querySelector(".rest-title");
    const copy=restPanel.querySelector("p");
    if(title)title.textContent="Regenerationstag";
    if(copy)copy.textContent="Heute ist kein Training fällig. Das nächste Trainingsniveau wird erst am jeweiligen Trainingstag angezeigt.";
    const next=nextPlanEntry(key);
    if(nextDateEl)nextDateEl.textContent=next?`Nächster Trainingstag: ${fmtDateDE(next.date)}`:"Trainingsplan abgeschlossen.";
  }

  const pushPct = Math.min(100, Math.round(t.pushups/356*100));
  const plankPct = Math.min(100, Math.round(t.plank/180*100));
  const displayPushups=open?open.progressPush:state.todayPushups;
  const displayPlank=open?open.progressPlank:state.todayPlank;
  const todayPushPct = Math.min(100, Math.round(displayPushups/t.pushups*100));
  const todayPlankPct = Math.min(100, Math.round(displayPlank/(t.plank||1)*100));

  document.querySelector("#targetPushups").textContent = t.pushups;
  document.querySelector("#targetPlank").textContent = fmtTime(t.plank);
  document.querySelector("#goalPushPercent").textContent = pushPct+"%";
  document.querySelector("#goalPlankPercent").textContent = plankPct+"%";
  document.querySelector("#goalPushProgress").value = t.pushups;
  document.querySelector("#goalPlankProgress").value = t.plank;

  document.querySelector("#todayPushups").textContent = displayPushups;
  document.querySelector("#todayPushTarget").textContent = t.pushups;
  document.querySelector("#todayPushPercent").textContent = todayPushPct+"%";
  document.querySelector("#pushBatteryFill").style.height = todayPushPct+"%";
  document.querySelector("#pushBatteryFill").style.setProperty?.("--filled",todayPushPct+"%");

  document.querySelector("#todayPlank").textContent = fmtTime(displayPlank);
  document.querySelector("#todayPlankTarget").textContent = fmtTime(t.plank);
  document.querySelector("#todayPlankPercent").textContent = todayPlankPct+"%";
  document.querySelector("#plankBatteryFill").style.height = todayPlankPct+"%";
  document.querySelector("#plankBatteryFill").style.setProperty?.("--filled",todayPlankPct+"%");

  const x = totals();
  document.querySelector("#totalPushups").textContent = x.pushups;
  document.querySelector("#totalPlankSeconds").textContent = x.plank;
  document.querySelector("#bestPushups").textContent = x.bestPush;
  document.querySelector("#bestPlank").textContent = fmtTime(x.bestPlank);
  document.querySelector("#totalPlankTime").textContent = fmtLong(x.plank);

  document.querySelector("#checkpoints").innerHTML =
    checkpoints.map(c=>`<div class="checkpoint"><span class="date">${c[0]}</span><span>${c[1]}</span></div>`).join("");

  const hist=historyDaySummaries();
  document.querySelector("#history").innerHTML = hist.length
    ? hist.map(day=>{
        const hasKnee=day.kneeTotalSets>0 || day.kneeRecords.length>0;
        const kneeValue=hasKnee?`${day.kneeCompletedSets}/${day.kneeTotalSets}`:"–";
        const kneeLabel=hasKnee?(day.kneeDone?"Stabilität ✓ komplett":(day.kneeSessionCompleted?"Stabilität ✓ gespeichert":"Stabilität offen")):"keine Stabilität";
        return `<div class="history-row history-row-day">
          <div class="history-main">
            <div class="history-date">${fmtDateDE(day.date)}</div>
            <div class="history-subtitle">Trainingstag</div>
          </div>
          <div class="history-metrics">
            <span><strong>${day.pushups}</strong><small>LS</small></span>
            <span><strong>${fmtTime(day.plank)}</strong><small>Plank gesamt</small></span>
            <span><strong>${day.bestSinglePlank?fmtTime(day.bestSinglePlank):"–"}</strong><small>am Stück</small></span>
            <span><strong>${kneeValue}</strong><small>${kneeLabel}</small></span>
          </div>
          <button class="history-edit-btn" type="button" data-edit-date="${day.date}" aria-label="Trainingstag vom ${day.date} bearbeiten">Bearbeiten</button>
        </div>`;
      }).join("")
    : `<div class="empty">Noch keine abgeschlossenen Trainingstage.</div>`;
  renderOverdueHistory();
  renderRunStretchHistory();

  renderWeeklyChart();
  renderRunBenchmarkHistory();
  renderSeasonStrength(open);
  renderKnee(open);
  renderRunning();
  renderCalendar();
}

document.querySelectorAll("[data-add]").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    state.todayPushups += Number(btn.dataset.add);
    save(); render();
  });
});

document.querySelector("#addPushBtn").addEventListener("click", ()=>{
  const inp = document.querySelector("#pushInput");
  const n = Number(inp.value);
  if(n > 0){
    state.todayPushups += n;
    inp.value = "";
    save(); render();
  }
});

document.querySelector("#addPlankBtn").addEventListener("click", ()=>{
  const minInput = document.querySelector("#plankMinutesInput");
  const secInput = document.querySelector("#plankSecondsInput");
  const minutes = Math.max(0, Number(minInput.value) || 0);
  const seconds = Math.max(0, Math.min(59, Number(secInput.value) || 0));
  const total = Math.floor(minutes * 60 + seconds);

  if(total > 0){
    state.todayPlank += total;
    state.todayBestSinglePlank=Math.max(state.todayBestSinglePlank||0,total);
    minInput.value = "";
    secInput.value = "";
    save(); render();
  }
});

document.querySelector("#finishWorkout").addEventListener("click", ()=>{
  const open=openWorkout();
  if(timer||timerElapsed){alert("Bitte zuerst den Plank-Timer stoppen und speichern oder zurücksetzen.");return;}
  if(!open&&!state.todayPushups&&!state.todayPlank)return;
  if(open){
    const p=workoutProgress(open),k=open.sourceDate||open.date;
    const complete=p.push>=open.pushups&&p.plank>=open.plank&&p.kneeCompleted===p.kneeTotal;
    if(!complete&&!confirm("Die gemeinsame Einheit ist noch nicht vollständig: "+combinedWorkoutProgressText(open,p)+". Trotzdem gemeinsam abschließen und nur die tatsächlich erfassten Leistungen speichern?"))return;
    if(p.kneeTotal){const plan=kneePlanFor(k);syncKneeHistoryForDate(k,plan,true,state.todayDate,true);}
  }
  state.records.push({id:createRecordId(),date:state.todayDate,targetDate:open?(open.sourceDate||open.date):null,pushups:state.todayPushups,plank:state.todayPlank,bestSinglePlank:state.todayBestSinglePlank||0,completedWorkout:!!open});
  state.todayPushups=0;state.todayPlank=0;state.todayBestSinglePlank=0;state.activeStrengthSessionDate=null;
  save();render();
});

document.querySelector("#resetToday").addEventListener("click", ()=>{
  if(confirm("Heutige Eingaben wirklich löschen?")){
    state.todayPushups = 0;
    state.todayPlank = 0;
    state.todayBestSinglePlank = 0;
    save(); render();
  }
});

// Use elapsed wall time across suspension, with no background ticks.
function tickPlank(){
  const elapsed=Math.max(0,Date.now()-timerStart);
  timerElapsed=Math.floor(elapsed/1000);
  document.querySelector("#timerDisplay").textContent=fmtTime(timerElapsed);
  timer=document.hidden ? -1 : setTimeout(tickPlank,1000-elapsed%1000);
}
document.addEventListener("visibilitychange",()=>{
  if(timer){clearTimeout(timer);tickPlank();}
});
document.querySelector("#timerStart").addEventListener("click", ()=>{
  if(timer)return;
  timerStart=Date.now()-timerElapsed*1000;
  tickPlank();
});
document.querySelector("#timerStop").addEventListener("click", ()=>{
  if(timer){
    clearTimeout(timer); timer=null;
    timerElapsed=Math.max(0,Math.floor((Date.now()-timerStart)/1000));
  }
  if(timerElapsed > 0){
    state.todayPlank += timerElapsed;
    state.todayBestSinglePlank=Math.max(state.todayBestSinglePlank||0,timerElapsed);
    save();
    timerElapsed = 0;
    document.querySelector("#timerDisplay").textContent = "0:00";
    render();
  }
});

document.querySelector("#timerReset").addEventListener("click", ()=>{
  if(timer){ clearTimeout(timer); timer=null; }
  timerElapsed = 0;
  document.querySelector("#timerDisplay").textContent = "0:00";
});

document.querySelector("#themeBtn").addEventListener("click", ()=>{
  const cur = document.documentElement.dataset.theme;
  const next = cur === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("theme", next);
});

const savedTheme = localStorage.getItem("theme");
document.documentElement.dataset.theme=savedTheme||(window.matchMedia?.("(prefers-color-scheme: dark)")?.matches?"dark":"light");





const editDialog = document.querySelector("#editRecordDialog");
const editForm = document.querySelector("#editRecordForm");
const editDate = document.querySelector("#editRecordDate");
const editPushups = document.querySelector("#editRecordPushups");
const editPlankMin = document.querySelector("#editRecordPlankMin");
const editPlankSec = document.querySelector("#editRecordPlankSec");
const editBestPlankMin = document.querySelector("#editRecordBestPlankMin");
const editBestPlankSec = document.querySelector("#editRecordBestPlankSec");
const editRecordId = document.querySelector("#editRecordId");
const editRecordType = document.querySelector("#editRecordType");
const editWorkoutFields = document.querySelector("#editWorkoutFields");
const editKneeFields = document.querySelector("#editKneeFields");
const editKneeFieldsList = document.querySelector("#editKneeFieldsList");

function openDailyEditor(date){
  const day=historyDaySummaries().find(d=>d.date===date);
  if(!day) return;

  editRecordId.value=date; // Originaldatum des zusammengefassten Tages
  editRecordType.value="day";
  editDate.value=date;
  editDate.max=todayKey();

  editWorkoutFields.hidden=false;
  editKneeFields.hidden=false;
  editPushups.value=day.pushups || 0;
  editPlankMin.value=Math.floor((day.plank || 0)/60);
  editPlankSec.value=(day.plank || 0)%60;
  editBestPlankMin.value=Math.floor((day.bestSinglePlank || 0)/60);
  editBestPlankSec.value=(day.bestSinglePlank || 0)%60;

  renderKneeEditorForDate(date,day.kneeExercises);
  editDialog.showModal();
}

document.querySelector("#history").addEventListener("click", event=>{
  const btn=event.target.closest("[data-edit-date]");
  if(btn) openDailyEditor(btn.dataset.editDate);
});

editDate.addEventListener("change",()=>{
  if(!editDialog.open) return;
  const currentPlanDate=editKneeFieldsList.dataset.kneePlanDate || null;
  const current=[...editKneeFieldsList.querySelectorAll("[data-knee-edit-id]")].map(input=>({
    id:input.dataset.kneeEditId,
    name:input.dataset.kneeName || input.dataset.kneeEditId,
    sets:Number(input.dataset.kneeSets)||Number(input.max)||0,
    doneSets:Math.max(0,Number(input.value)||0),
    prescription:input.dataset.kneePrescription || ""
  }));
  renderKneeEditorForDate(editDate.value,current,currentPlanDate);
});

document.querySelector("#closeEditRecord").addEventListener("click", ()=>editDialog.close());

editDialog.addEventListener("click", event=>{
  if(event.target===editDialog) editDialog.close();
});

editForm.addEventListener("submit", event=>{
  event.preventDefault();

  const originalDate=editRecordId.value;
  const date=editDate.value;
  if(!originalDate) return editDialog.close();
  if(!date || date>todayKey()){
    alert("Bitte ein gültiges Datum bis einschließlich heute wählen.");
    return;
  }

  const pushups=Math.max(0,Math.floor(Number(editPushups.value)||0));
  const minutes=Math.max(0,Math.floor(Number(editPlankMin.value)||0));
  const seconds=Math.max(0,Math.min(59,Math.floor(Number(editPlankSec.value)||0)));
  const plank=minutes*60+seconds;
  const bestMinutes=Math.max(0,Math.floor(Number(editBestPlankMin.value)||0));
  const bestSeconds=Math.max(0,Math.min(59,Math.floor(Number(editBestPlankSec.value)||0)));
  const bestSinglePlank=Math.min(plank,bestMinutes*60+bestSeconds);

  const previousWorkout=workoutRecordsForDate(originalDate);
  const previousWorkoutMeta=previousWorkout[0] || null;
  const previousKneeRecords=kneeRecordsForDate(originalDate);
  const hadWorkout=previousWorkout.length>0;
  const hadKnee=previousKneeRecords.length>0;
  const previousKneeSessionCompleted=previousKneeRecords.some(r=>r.kneeSessionCompleted===true);

  if(date!==originalDate && state.records.some(r=>r.date===date)){
    alert("Für das gewählte Datum existiert bereits ein Trainingstag. Bitte diesen Tag direkt in der Historie bearbeiten.");
    return;
  }

  // Bestehende Einträge des dargestellten Kalendertags entfernen; sie werden
  // anschließend als ein gemeinsamer Trainingstag neu gespeichert.
  state.records=state.records.filter(r=>r.date!==originalDate);

  if(hadWorkout || pushups>0 || plank>0 || bestSinglePlank>0){
    state.records.push({
      id:previousWorkoutMeta?.id || createRecordId(),
      date,
      targetDate:previousWorkoutMeta?.targetDate || date,
      pushups,
      plank,
      bestSinglePlank,
      completedWorkout:previousWorkoutMeta?.completedWorkout ?? true
    });
  }

  ensureKneeState();
  const kneeInputs=[...editKneeFieldsList.querySelectorAll("[data-knee-edit-id]")];
  const hasEnteredKnee=kneeInputs.some(input=>(Number(input.value)||0)>0);
  const kneePlanDate=editKneeFieldsList.dataset.kneePlanDate || date;
  const plan=kneePlanFor(kneePlanDate);

  // Falls das Programm nachgeholt wurde, liegt der technische Fortschritt weiter
  // auf dem ursprünglichen Fälligkeitsdatum; in der Historie wird es dagegen dem
  // tatsächlichen Durchführungstag zugeordnet.
  if(plan.exercises.length){
    state.kneeSets[kneePlanDate]={};
    plan.exercises.forEach(ex=>{
      const input=kneeInputs.find(i=>i.dataset.kneeEditId===ex.id);
      const doneSets=Math.max(0,Math.min(ex.sets,Math.floor(Number(input?.value)||0)));
      for(let s=1;s<=doneSets;s++) setKneeSetDone(kneePlanDate,ex.id,s,true);
    });
    state.kneeDone[kneePlanDate]=allRequiredKneeSetsDone(kneePlanDate,plan);

    // Pro fälliger Stabilitätseinheit nur einen Historieneintrag behalten.
    state.records=state.records.filter(r=>!(r.type==="knee" && (r.kneeDate||r.date)===kneePlanDate));

    if(hasEnteredKnee || hadKnee || completedKneeSetCount(kneePlanDate,plan)>0){
      syncKneeHistoryForDate(kneePlanDate,plan,true,date,previousKneeSessionCompleted || state.kneeDone[kneePlanDate]);
    }
  }else if(kneeInputs.length && hasEnteredKnee){
    // Historische/frei erfasste Stabilitätsdaten ohne aktuellen Plan erhalten.
    const exercises=kneeInputs.map(input=>({
      id:input.dataset.kneeEditId,
      name:input.dataset.kneeName || input.dataset.kneeEditId,
      sets:Math.max(0,Number(input.dataset.kneeSets)||Number(input.max)||0),
      doneSets:Math.max(0,Math.min(Number(input.dataset.kneeSets)||Number(input.max)||0,Math.floor(Number(input.value)||0))),
      prescription:input.dataset.kneePrescription || ""
    }));
    const total=exercises.reduce((sum,ex)=>sum+ex.sets,0);
    const completed=exercises.reduce((sum,ex)=>sum+ex.doneSets,0);
    state.records.push({
      id:createRecordId(),
      type:"knee",
      date,
      performedDate:date,
      kneeDate:kneePlanDate,
      kneeLabel:"Stabilitätsübungen Beine",
      kneeExercises:exercises,
      kneeCompletedSets:completed,
      kneeTotalSets:total,
      kneeDone:total>0 && completed===total,
      kneeSessionCompleted:true
    });
  }

  save();
  editRecordId.value=date;
  editDialog.close();
  render();
  renderKnee();
});

document.querySelector("#deleteRecordBtn").addEventListener("click", ()=>{
  const date=editRecordId.value;
  if(!date) return editDialog.close();
  if(!confirm(`Gesamten Trainingstag vom ${fmtDateDE(date)} wirklich löschen?`)) return;

  const kneePlanDates=state.records
    .filter(r=>r.date===date && r.type==="knee")
    .map(r=>r.kneeDate || r.date);

  state.records=state.records.filter(r=>r.date!==date);
  kneePlanDates.forEach(k=>{
    if(state.kneeSets) delete state.kneeSets[k];
    if(state.kneeDone) delete state.kneeDone[k];
  });
  if(state.kneeSets) delete state.kneeSets[date];
  if(state.kneeDone) delete state.kneeDone[date];

  save();
  editDialog.close();
  render();
  renderKnee();
});

// ---------- Trainingsplan pausieren / fortsetzen ----------
function renderPlanControl(){
  const pc=ensurePlanControl();
  const status=document.querySelector("#planControlStatus");
  const detail=document.querySelector("#planControlDetail");
  const pauseBtn=document.querySelector("#pausePlanBtn");
  const resumeBtn=document.querySelector("#resumePlanBtn");
  if(!status||!detail||!pauseBtn||!resumeBtn)return;

  if(todayKey()>="2027"){
    status.textContent=pc.paused?"Pausiert":"Aktiv";
    detail.textContent="Mo, Mi, Fr · je 100 Liegestütze · Samstag regulär frei";
    pauseBtn.hidden=pc.paused;resumeBtn.hidden=!pc.paused;return;
  }
  if(pc.paused){
    status.textContent="Pausiert";
    detail.textContent=`Seit ${fmtDateDE(pc.pauseStarted||todayKey())} · eingefroren bei ${pc.frozenPushups||PLAN_RESET_PUSHUPS} Liegestützen + ${fmtTime(pc.frozenPlank||PLAN_RESET_PLANK)} Plank`;
    pauseBtn.hidden=true;
    resumeBtn.hidden=false;
  }else{
    status.textContent="Aktiv";
    const target=currentTarget();
    detail.textContent=`Aktueller Aufbau: ${target.pushups} Liegestütze + ${fmtTime(target.plank)} Plank · Ziel 31.12.2026`;
    pauseBtn.hidden=false;
    resumeBtn.hidden=true;
  }
}

async function pauseTrainingPlan(){
  const pc=ensurePlanControl();
  if(pc.paused)return;
  const target=currentTarget();
  pc.paused=true;
  pc.pauseStarted=todayKey();
  pc.frozenPushups=target.pushups;
  pc.frozenPlank=target.plank;
  pc.pausedPushWasOptedIn=!!oneSignalInstance?.User?.PushSubscription?.optedIn;
  save();

  if(oneSignalInstance){
    await syncPlanControlToOneSignal(oneSignalInstance);
    if(pc.pausedPushWasOptedIn){
      try{ await oneSignalInstance.User.PushSubscription.optOut(); }
      catch(err){ console.warn("Push konnte beim Pausieren nicht deaktiviert werden:",err); }
    }
    await refreshPushUi(oneSignalInstance);
  }
  render();
}

async function resumeTrainingPlan(){
  const pc=ensurePlanControl();
  if(!pc.paused)return;
  pc.paused=false;
  pc.resumeDate=todayKey();
  pc.resumePushups=pc.frozenPushups||PLAN_RESET_PUSHUPS;
  pc.resumePlank=pc.frozenPlank||PLAN_RESET_PLANK;
  pc.pauseStarted=null;
  const restorePush=pc.pausedPushWasOptedIn;
  pc.pausedPushWasOptedIn=false;
  save();

  if(oneSignalInstance){
    if(restorePush){
      try{ await oneSignalInstance.User.PushSubscription.optIn(); }
      catch(err){ console.warn("Push konnte beim Fortsetzen nicht wieder aktiviert werden:",err); }
    }
    await syncPlanControlToOneSignal(oneSignalInstance);
    await refreshPushUi(oneSignalInstance);
  }
  render();
}

document.querySelector("#pausePlanBtn")?.addEventListener("click",pauseTrainingPlan);
document.querySelector("#resumePlanBtn")?.addEventListener("click",resumeTrainingPlan);

// ---------- Vier-Seiten-Navigation ----------
function setActivePage(page, {scroll=true,ready=false}={}){
  const requested=page==="training"?"strength":page;
  const valid=["overview","strength","running","history","settings"];
  const next=valid.includes(requested)?requested:"overview";
  window.spPages?.root(next);
  document.querySelectorAll(".page-view").forEach(view=>{
    view.hidden=view.dataset.page!==next;view.setAttribute("aria-hidden",String(view.hidden));
  });
  document.querySelectorAll(".page-switcher-btn").forEach(btn=>{
    const active=btn.dataset.pageTarget===next;
    btn.classList.toggle("active",active);
    btn.setAttribute("aria-selected",active?"true":"false");
    btn.setAttribute("aria-current",active?"page":"false");
    btn.setAttribute("aria-pressed",String(active));
  });
  try{localStorage.setItem("356Coach.activePage",next);}catch{}
  if(!ready){
    if(next==="overview"){renderCalendar();renderOverdueHistory();}
    if(next==="history"){renderOverdueHistory();renderRunStretchHistory();renderWeeklyChart();renderRunBenchmarkHistory();}
    if(next==="running") renderRunning();
    if(next==="strength") render();
    if(next==="settings") refreshBackupPanel();
  }
  if(scroll) window.scrollTo({top:0,behavior:"auto"});
}

document.querySelectorAll(".page-switcher-btn").forEach(btn=>{
  btn.addEventListener("click",()=>setActivePage(btn.dataset.pageTarget));
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("./sw.js?v=96", { updateViaCache: "none" });

      if (registration.waiting) {
        registration.waiting.postMessage({ type: "SKIP_WAITING" });
      }

      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) {
            worker.postMessage({ type: "SKIP_WAITING" });
          }
        });
      });

      const wasControlled=!!navigator.serviceWorker.controller;
      let reloading = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!wasControlled||reloading||timer||document.activeElement?.matches("input,textarea,select")||document.querySelector("dialog[open]")) return;
        reloading = true;
        window.location.reload();
      });
    } catch (err) {
      console.warn("Service Worker Update fehlgeschlagen:", err);
    }
  });
}

// Initialisierung erfolgt am Dateiende, nachdem alle Module geladen sind.\n

// ---------- Backup / Restore ----------
function validTrainingState(data){
  return !!data&&typeof data==="object"&&!Array.isArray(data)&&Array.isArray(data.records)&&typeof data.todayDate==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(data.todayDate)&&Number.isFinite(data.todayPushups)&&Number.isFinite(data.todayPlank);
}
function getBackupMeta(){
  try{return JSON.parse(localStorage.getItem(BACKUP_META_KEY)||"{}")||{};}catch(e){return {};}
}
function updateBackupMeta(patch){
  try{localStorage.setItem(BACKUP_META_KEY,JSON.stringify({...getBackupMeta(),...patch}));}catch(e){}
}
function backupDateLabel(value){
  if(!value)return "Noch nicht erfasst";
  const d=new Date(value);
  return Number.isNaN(d.getTime())?"–":d.toLocaleString("de-DE",{dateStyle:"medium",timeStyle:"short"});
}
function renderBackupSummary(){
  const m=getBackupMeta();
  const values={backupLastSaved:backupDateLabel(m.lastSavedAt),backupLastAutomatic:backupDateLabel(m.lastAutomaticAt),backupLastExternal:backupDateLabel(m.lastExternalConfirmedAt),backupPersistence:backupStorageStatus};
  Object.keys(values).forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=values[id];});


  const warning=document.getElementById("backupAutomaticError");
  if(warning){warning.textContent=primarySaveError||backupError;warning.hidden=!(primarySaveError||backupError);}
  const confirmButton=document.getElementById("confirmExternalBackupBtn");
  if(confirmButton)confirmButton.disabled=!m.lastExportAt||(Date.parse(m.lastExternalConfirmedAt||"")>=Date.parse(m.lastExportAt));
}
function backupCutoff(day){
  const d=new Date(day+"T12:00:00");d.setDate(d.getDate()-29);return dateKeyFromDate(d);
}
function backupKeep(record,day){
  return record&&typeof record.day==="string"&&record.day>=backupCutoff(day);
}
function openBackupDB(){
  if(backupDbPromise)return backupDbPromise;
  backupDbPromise=new Promise((resolve,reject)=>{
    if(!window.indexedDB){reject(new Error("IndexedDB nicht verfügbar"));return;}
    const request=indexedDB.open(BACKUP_DB_NAME,1);
    request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains("snapshots"))db.createObjectStore("snapshots",{keyPath:"id"});};
    request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>{db.close();backupDbPromise=null;};resolve(db);};
    request.onerror=()=>reject(request.error||new Error("Sicherungsspeicher nicht verfügbar"));
    request.onblocked=()=>reject(new Error("Sicherungsspeicher blockiert"));
  }).catch(error=>{backupDbPromise=null;throw error;});
  return backupDbPromise;
}
async function readLocalBackups(){
  const db=await openBackupDB();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction("snapshots","readonly"),req=tx.objectStore("snapshots").getAll();
    req.onsuccess=()=>resolve(req.result.sort((a,b)=>b.createdAt.localeCompare(a.createdAt)));
    req.onerror=()=>reject(req.error);
  });
}
async function putLocalBackup(record,onlyIfEmpty=false){
  const db=await openBackupDB();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction("snapshots","readwrite"),store=tx.objectStore("snapshots");
    let written=false;
    const req=store.getAll();
    req.onsuccess=()=>{
      const existing=req.result;
      if(onlyIfEmpty&&existing.length)return;
      store.put(record);written=true;
      existing.forEach(item=>{if(item.id!==record.id&&!backupKeep(item,record.day))store.delete(item.id);});
    };
    tx.oncomplete=()=>resolve(written);
    tx.onerror=()=>reject(tx.error||new Error("Sicherung fehlgeschlagen"));
    tx.onabort=()=>reject(tx.error||new Error("Sicherung abgebrochen"));
  });
}
function makeLocalBackupRecord(serialized,kind="daily"){
  const day=todayKey(),createdAt=new Date().toISOString();
  return {id:kind==="daily"?day:"restore-"+createdAt+"-"+Math.random().toString(36).slice(2),day,createdAt,kind,data:JSON.parse(serialized)};
}
function queueDailyBackup(serialized,onlyIfEmpty=false){
  if(!backupLoadOK)return backupQueue;
  const record=makeLocalBackupRecord(serialized);
  if(!validTrainingState(record.data))return backupQueue;
  backupQueue=backupQueue.catch(()=>{}).then(async()=>{
    try{
      const written=await putLocalBackup(record,onlyIfEmpty);
      if(written)updateBackupMeta({lastAutomaticAt:record.createdAt});
      backupError="";
    }catch(error){backupError="Automatische lokale Sicherung fehlgeschlagen. Bitte externes Backup erstellen.";console.warn(error);}
    renderBackupSummary();
  });
  return backupQueue;
}
async function refreshBackupPanel(){
  renderBackupSummary();
  const list=document.getElementById("localBackupList");if(!list)return;
  try{
    await backupQueue;
    const records=await readLocalBackups();
    list.replaceChildren();
    if(!records.length){list.textContent="Noch keine lokalen Sicherungen vorhanden.";return;}
    records.forEach(record=>{
      const row=document.createElement("div");row.className="local-backup-row";
      row.setAttribute("role","listitem");
      const label=document.createElement("div"),date=document.createElement("strong"),kind=document.createElement("small");
      date.textContent=backupDateLabel(record.createdAt);
      kind.textContent=record.kind==="restore"?"Vor Wiederherstellung":"Tagesbackup";
      label.append(date,kind);
      const button=document.createElement("button");button.type="button";button.className="secondary-button";button.textContent="Wiederherstellen";
      button.setAttribute("aria-label",kind.textContent+" vom "+date.textContent+" wiederherstellen");
      button.addEventListener("click",()=>restoreTrainingBackup(record.data,backupDateLabel(record.createdAt)));
      row.append(label,button);list.append(row);
    });
  }catch(error){list.textContent="Lokale Sicherungen sind nicht verfügbar. Externer Export bleibt möglich.";}
}
async function checkBackupPersistence(request=false){
  const storage=navigator.storage;
  if(!storage||typeof storage.persisted!=="function"){backupStorageStatus="Nicht verfügbar";renderBackupSummary();return;}
  try{
    let granted=await storage.persisted();
    if(!granted&&request&&typeof storage.persist==="function")granted=await storage.persist();
    backupStorageStatus=granted?"Gewährt":"Nicht gewährt";
  }catch(error){backupStorageStatus="Prüfung fehlgeschlagen";}
  renderBackupSummary();
}
function makeBackupPayload(){
  return {app:"Super Paul",version:72,exportedAt:new Date().toISOString(),storageKey:STORAGE_KEY,data:state};
}
function setBackupStatus(message,isError=false){
  const el=document.querySelector("#backupStatus");
  if(!el)return;
  el.textContent=message;el.classList.toggle("error",!!isError);
}
function downloadBackup(blob,name){
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function markBackupExported(){
  updateBackupMeta({lastExportAt:new Date().toISOString()});renderBackupSummary();
  setBackupStatus("Backup bereitgestellt. Speichere es in iCloud Drive oder an einem anderen sicheren Ort und bestätige anschließend die externe Sicherung.");
}
document.querySelector("#exportBackupBtn")?.addEventListener("click",async()=>{
  try{
    const blob=new Blob([JSON.stringify(makeBackupPayload(),null,2)],{type:"application/json"}),name="Super-Paul-Backup-"+todayKey()+".json";
    const file=typeof File==="function"?new File([blob],name,{type:blob.type}):null;
    if(file&&navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
      try{await navigator.share({files:[file]});markBackupExported();return;}
      catch(error){if(error.name==="AbortError"){setBackupStatus("Export abgebrochen.");return;}}
    }
    downloadBackup(blob,name);markBackupExported();
  }catch(error){setBackupStatus("Backup konnte nicht exportiert werden.",true);}
});
document.querySelector("#confirmExternalBackupBtn")?.addEventListener("click",()=>{
  if(!getBackupMeta().lastExportAt)return;
  if(!confirm("Hast du die Backup-Datei außerhalb von Super Paul gespeichert, z. B. in iCloud Drive?"))return;
  updateBackupMeta({lastExternalConfirmedAt:new Date().toISOString()});
  renderBackupSummary();setBackupStatus("Externe Sicherung bestätigt.");
});
document.querySelector("#requestPersistentStorageBtn")?.addEventListener("click",()=>checkBackupPersistence(true));
document.querySelector("#refreshLocalBackupsBtn")?.addEventListener("click",refreshBackupPanel);
async function restoreTrainingBackup(data,label){
  if(!validTrainingState(data)){setBackupStatus("Ungültiges Backup.",true);return false;}
  if(!confirm("Backup "+label+" wiederherstellen? Der aktuelle Trainingsstand wird ersetzt. Vorher wird eine lokale Sicherheitskopie erstellt."))return false;
  try{
    await backupQueue;
    if(backupLoadOK&&validTrainingState(state))await putLocalBackup(makeLocalBackupRecord(JSON.stringify(state),"restore"));
    const next={...initialTrainingState(),...JSON.parse(JSON.stringify(data))};
    localStorage.setItem(STORAGE_KEY,JSON.stringify(next));
    state=next;backupLoadOK=true;primarySaveError="";backupHadPrimary=true;
    normalizeStretchState();ensurePlanControl();rollover();ensureRecordIds();save();
    render();
    await refreshBackupPanel();setBackupStatus("Backup erfolgreich wiederhergestellt.");
    return true;
  }catch(error){setBackupStatus("Wiederherstellung fehlgeschlagen. Bitte zuerst eine externe Sicherung erstellen oder den Speicher prüfen.",true);return false;}
}
document.querySelector("#importBackupBtn")?.addEventListener("click",()=>document.querySelector("#importBackupFile")?.click());
document.querySelector("#importBackupFile")?.addEventListener("change",async event=>{
  const file=event.target.files?.[0];if(!file)return;
  try{
    const parsed=JSON.parse(await file.text());
    if(!["356 Coach","Super Paul"].includes(parsed?.app)||!validTrainingState(parsed.data))throw new Error("Ungültiges Backup");
    await restoreTrainingBackup(parsed.data,file.name);
  }catch(error){setBackupStatus("Diese Datei ist kein gültiges Super-Paul-Backup.",true);}
  finally{event.target.value="";}
});
function initializeDataSecurity(){
  renderBackupSummary();
  if(!backupLoadOK){primarySaveError="Lokale Trainingsdaten konnten nicht gelesen werden. Bitte Backup wiederherstellen.";renderBackupSummary();}
  else if(backupHadPrimary)queueDailyBackup(JSON.stringify(state));
  else {
    readLocalBackups().then(records=>{
      if(!backupHadPrimary&&records.length){
        backupLoadOK=false;primarySaveError="Trainingsspeicher fehlt, lokale Sicherungen sind vorhanden. Bitte eine Sicherung wiederherstellen.";renderBackupSummary();
      }else if(!backupHadPrimary)queueDailyBackup(JSON.stringify(state),true);
    }).catch(()=>queueDailyBackup(JSON.stringify(state),true));
  }
  const meta=getBackupMeta();
  if(!meta.persistenceRequested){updateBackupMeta({persistenceRequested:true});checkBackupPersistence(true);}
  else checkBackupPersistence();
  refreshBackupPanel();
}
document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState==="visible"){
    if(backupLoadOK&&backupHadPrimary)queueDailyBackup(JSON.stringify(state));
    renderBackupSummary();
  }
});

// ---- Knee / stability plan ----
const KNEE_START="2026-09-14";
const KNEE_END="2026-12-31";

function kneePhase(k){
  if(k<"2026-09-14") return 0;
  if(k<"2026-10-12") return 1;
  if(k<"2026-11-09") return 2;
  if(k<"2026-12-07") return 3;
  return 4;
}

function kneeDay(k){
  const d=new Date(k+"T12:00:00").getDay();
  return d===1?"A":d===3?"M":d===5?"B":null;
}

function dateKeyFromDate(d){
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function latestKneeDateOnOrBefore(k){
  if(k<KNEE_START) return null;
  let d=new Date(k+"T12:00:00");
  const start=new Date(KNEE_START+"T12:00:00");
  for(let i=0;i<450 && d>=start;i++){
    const key=dateKeyFromDate(d);
    if(key<=KNEE_END && kneeDay(key)) return key;
    d.setDate(d.getDate()-1);
  }
  return null;
}

function nextKneeDateAfter(k){
  let d=new Date(k+"T12:00:00");
  const end=new Date(KNEE_END+"T12:00:00");
  d.setDate(d.getDate()+1);
  for(let i=0;i<450 && d<=end;i++){
    const key=dateKeyFromDate(d);
    if(key>=KNEE_START && kneeDay(key)) return key;
    d.setDate(d.getDate()+1);
  }
  return null;
}

function legacyKneePlanFor(k){
  const day=kneeDay(k), ph=kneePhase(k);
  if(!day || !ph) return {day:null, exercises:[], notes:[]};

  let exercises=[];
  const notes=[];

  if(day==="A"){
    exercises=[
      {id:"split-squat", name:"Split Squats", sets:3, prescription:"8–12 je Bein", description:"Mache einen Ausfallschritt nach hinten oder in geteilter Standposition. Senke das hintere Knie kontrolliert Richtung Boden und drücke dich wieder hoch. Oberkörper aufrecht, Knie sauber über dem Fuß führen."},
      {id:"step-down", name:"Step-downs", sets:3, prescription:"8–12 je Bein", description:"Stelle dich auf eine Stufe oder stabile Erhöhung. Senke die freie Ferse langsam Richtung Boden ab und drücke dich kontrolliert wieder hoch. Becken gerade halten, Knie stabil führen."},
      {id:"calf-single", name:"Einbeiniges Wadenheben", sets:3, prescription:"12–20 je Bein", description:"Stelle dich auf ein Bein. Drücke dich über den Fußballen langsam nach oben auf die Zehenspitze und senke die Ferse kontrolliert wieder ab. Halte das Gleichgewicht ruhig."},
      {id:"balance-mat", name:"Einbeinstand auf Balancematte", sets:2, prescription:"30–45 Sekunden je Bein", description:"Stelle dich auf ein Bein auf eine weiche Unterlage oder Balancematte. Halte Hüfte und Oberkörper stabil und versuche, ohne Absetzen ruhig zu stehen."}
    ];
  }

  if(day==="M"){
    exercises=[
      {id:"rdl-single-light", name:"Einbeiniger Romanian Deadlift", sets:2, prescription:"8–10 je Bein", description:"Stehe auf einem Bein und neige den Oberkörper mit geradem Rücken nach vorn. Das freie Bein geht nach hinten. Dann kontrolliert wieder aufrichten. Bewegung aus der Hüfte, nicht aus dem Rücken."},
      {id:"star-reach", name:ph>=2?"Star Reach auf Balancematte":"Star Reach", sets:2, prescription:"4–5 Runden je Bein", description:"Stehe auf einem Bein und tippe mit dem anderen Fuß kontrolliert in mehrere Richtungen wie bei einem Stern nach vorn, seitlich und schräg. Das Standbein bleibt stabil."},
      {id:"balance-board", name:"Balanceboard", sets:2, prescription:(ph>=2?"30–45":"20–45")+" Sekunden je Bein", description:"Stelle dich mit einem Bein auf das Balanceboard und halte die Position möglichst ruhig. Kleine Ausgleichsbewegungen sind normal. Nicht springen, nur kontrolliert stabilisieren."},
      {id:"calf-slow", name:"Langsames Wadenheben", sets:2, prescription:"15", optional:true, description:"Hebe beide oder einbeinig die Fersen langsam an, halte kurz oben und senke sie bewusst langsam wieder ab. Fokus auf Kontrolle und saubere Bewegung."}
    ];
  }

  if(day==="B"){
    exercises=[
      {id:"split-squat", name:"Split Squats", sets:3, prescription:"8–12 je Bein", description:"Mache einen Ausfallschritt nach hinten oder in geteilter Standposition. Senke das hintere Knie kontrolliert Richtung Boden und drücke dich wieder hoch. Oberkörper aufrecht, Knie sauber über dem Fuß führen."},
      {id:"rdl-single", name:"Einbeiniger Romanian Deadlift", sets:3, prescription:"8–12 je Bein", description:"Stehe auf einem Bein und neige den Oberkörper mit geradem Rücken nach vorn. Das freie Bein streckt nach hinten. Danach kontrolliert wieder aufrichten und die Hüfte stabil halten."},
      {id:"step-down", name:"Step-downs", sets:3, prescription:"8–12 je Bein", optionalSets:[3], description:"Stelle dich auf eine Stufe oder stabile Erhöhung. Senke die freie Ferse langsam Richtung Boden ab und drücke dich kontrolliert wieder hoch. Das Knie bleibt ruhig und stabil ausgerichtet."},
      {id:"calf-single", name:"Einbeiniges Wadenheben", sets:3, prescription:"12–20 je Bein", description:"Stelle dich auf ein Bein. Drücke dich über den Fußballen langsam nach oben auf die Zehenspitze und senke die Ferse kontrolliert wieder ab. Halte das Gleichgewicht ruhig."}
    ];
  }

  if(ph>=2 && (day==="A" || day==="B")){
    notes.push("Bei sauberer Ausführung und problemlos geschafften Wiederholungen: Zusatzgewicht bei Split Squats/RDL, ggf. Wadenheben.");
  }

  if(ph===3 && day==="B"){
    exercises.push(
      {id:"jump-double", name:"Kleine beidbeinige Sprünge", sets:2, prescription:"15–20", description:"Führe kleine, lockere Sprünge mit beiden Beinen aus. Lande leise und kontrolliert auf dem Vorfuß-Mittelfuß und halte Knie und Hüfte stabil."},
      {id:"step-stick", name:"Seitliches Step & Stick", sets:2, prescription:"5–6 je Seite · 2 Sekunden stabil landen", description:"Mache einen kleinen seitlichen Sprung oder Schritt und lande auf einem Bein. Halte die Landung etwa 2 Sekunden stabil, bevor du zur nächsten Wiederholung übergehst."}
    );
  }

  if(ph>=4 && day==="B"){
    exercises.push(
      {id:"jump-single-place", name:"Einbeinige kleine Sprünge auf der Stelle", sets:2, prescription:"10–15 je Bein", description:"Springe mit einem Bein klein und kontrolliert auf der Stelle. Lande weich und stabil, halte Knie und Fußachse ruhig."},
      {id:"jump-single-side", name:"Seitliche einbeinige Sprünge", sets:2, prescription:"6–8 je Seite", description:"Springe mit einem Bein kontrolliert seitlich und lande stabil. Achte auf eine saubere, leise Landung und gute Kniekontrolle."}
    );
    notes.push("Balanceboard nur für Balanceübungen verwenden – nicht darauf springen.");
  }

  return {day, exercises, notes};
}

const KNEE_ROTATION_START="2026-11-02";
const KNEE_LIBRARY={
  "split-squat":{name:"Split Squats",prescription:"8–12 je Bein",description:"Geteilte Standposition. Das hintere Knie kontrolliert Richtung Boden senken und wieder hochdrücken. Oberkörper aufrecht, Knie stabil über dem Fuß."},
  "step-down":{name:"Step-downs",prescription:"8–12 je Bein",description:"Auf einer stabilen Stufe stehen. Die freie Ferse langsam Richtung Boden absenken und kontrolliert hochdrücken. Becken und Knie ruhig halten."},
  "calf-single":{name:"Einbeiniges Wadenheben",prescription:"12–20 je Bein",description:"Auf einem Bein über den Fußballen hochdrücken, oben kurz halten und die Ferse langsam wieder absenken."},
  "balance-mat":{name:"Einbeinstand auf Balancematte",prescription:"30–45 s je Bein",description:"Auf einem Bein auf der weichen Unterlage stehen. Hüfte und Oberkörper ruhig halten und möglichst wenig ausgleichen."},
  "reverse-lunge":{name:"Reverse Lunges",prescription:"8–12 je Bein",description:"Einen kontrollierten Schritt nach hinten machen, beide Knie beugen und über das vordere Bein wieder nach oben drücken."},
  "step-up":{name:"Step-ups",prescription:"8–12 je Bein",description:"Mit einem Fuß auf eine stabile Erhöhung steigen und dich kontrolliert vollständig hochdrücken. Langsam wieder absteigen."},
  "lateral-lunge":{name:"Seitliche Ausfallschritte",prescription:"8–10 je Seite",description:"Seitlich einen großen Schritt machen, die Hüfte nach hinten führen und das belastete Knie kontrolliert beugen. Zur Mitte zurückdrücken."},
  "wall-sit":{name:"Wandsitz",prescription:"30–45 s",description:"Mit dem Rücken an der Wand in eine kontrollierte Sitzposition rutschen und die Spannung halten. Knie und Füße stabil ausrichten."},
  "rdl-single-light":{name:"Einbeiniger Romanian Deadlift",prescription:"8–10 je Bein",description:"Auf einem Bein stehen, aus der Hüfte nach vorne neigen und das freie Bein nach hinten führen. Rücken lang und Becken möglichst gerade halten."},
  "star-reach":{name:"Star Reach",prescription:"4–5 Runden je Bein",description:"Auf einem Bein stehen und mit dem freien Fuß kontrolliert in mehrere Richtungen tippen. Das Standbein bleibt stabil."},
  "balance-board":{name:"Balanceboard",prescription:"30–45 s je Bein",description:"Kontrolliert auf einem Bein balancieren. Kleine Ausgleichsbewegungen zulassen, aber nicht auf dem Board springen."},
  "calf-slow":{name:"Langsames Wadenheben",prescription:"15",description:"Fersen langsam anheben, kurz oben halten und bewusst langsam absenken. Fokus auf gleichmäßige Kontrolle."},
  "clock-reach":{name:"Clock Reach",prescription:"5 Runden je Bein",description:"Auf einem Bein stehen und den freien Fuß nacheinander zu gedachten Uhrpositionen tippen. Knie und Becken des Standbeins stabil halten."},
  "lateral-tap":{name:"Seitliche Toe Taps",prescription:"10–12 je Seite",description:"Im leichten Einbeinstand den freien Fuß seitlich auftippen und zurückführen, ohne die Stabilität des Standbeins zu verlieren."},
  "glute-bridge":{name:"Glute Bridge",prescription:"12–15",description:"In Rückenlage die Füße aufstellen, Gesäß anspannen und die Hüfte kontrolliert anheben. Oben kurz halten und langsam absenken."},
  "sit-to-stand-single":{name:"Einbeiniger Sit-to-Stand unterstützt",prescription:"6–10 je Bein",description:"Von einer erhöhten Sitzfläche überwiegend über ein Bein aufstehen und kontrolliert wieder absetzen. Bei Bedarf leicht mit dem anderen Fuß unterstützen."},
  "rdl-single":{name:"Einbeiniger Romanian Deadlift",prescription:"8–12 je Bein",description:"Auf einem Bein aus der Hüfte nach vorne neigen, das freie Bein nach hinten strecken und kontrolliert wieder aufrichten."},
  "squat-calf":{name:"Kniebeuge + Wadenheben",prescription:"10–15",description:"Eine saubere Kniebeuge ausführen, aufrichten und direkt kontrolliert auf die Zehenspitzen hochdrücken."},
  "step-stick":{name:"Seitliches Step & Stick",prescription:"5–6 je Seite",description:"Seitlich einen kleinen Schritt oder Hop machen und die Endposition etwa zwei Sekunden stabil halten."},
  "jump-double":{name:"Kleine beidbeinige Sprünge",prescription:"12–20",description:"Kleine, leise Sprünge mit beiden Beinen. Weich landen und Knie sowie Hüfte stabil halten. Nur schmerzfrei ausführen."}
};

function kneeExercise(id,sets,prescription=null){
  const base=KNEE_LIBRARY[id];
  return {id,name:base.name,sets,prescription:prescription||base.prescription,description:base.description};
}

function kneeRotationIndex(k){
  const start=new Date(KNEE_ROTATION_START+"T12:00:00");
  const d=new Date(k+"T12:00:00");
  return Math.max(0,Math.floor((d-start)/(7*86400000)))%3;
}

function kneePlanFor(k){
  if(k>="2027-01-01"&&k<="2027-12-31"){
    if(!strengthDay(k))return {day:null,exercises:[],notes:[]};
    const plan=circuit(k);
    // Keep sessions logged with the earlier three-exercise plan intact.
    if(k==="2027-01-01"){
      const saved=findKneeRecordByDate(k)?.kneeExercises;
      if(saved?.length===3&&saved.every(e=>["diagonal","step","bridge"].includes(e.id))){
        return {day:plan.day,notes:[],exercises:saved.map(e=>({
          ...plan.exercises.find(x=>x.id===e.id),sets:e.sets,prescription:e.prescription
        }))};
      }
    }
    return plan;
  }
  if(k<KNEE_ROTATION_START)return legacyKneePlanFor(k);
  const day=kneeDay(k);
  if(!day || k>KNEE_END)return {day:null,exercises:[],notes:[]};
  const r=kneeRotationIndex(k);
  const notes=["Sauber und kontrolliert arbeiten. Bei deutlichem oder zunehmendem Knieschmerz abbrechen bzw. eine leichtere Variante wählen."];
  let exercises=[];
  if(day==="A"){
    const variants=[
      [["split-squat",3],["step-down",3],["calf-single",3],["balance-mat",2]],
      [["reverse-lunge",3],["step-up",3],["lateral-lunge",2],["calf-single",3]],
      [["split-squat",3],["wall-sit",3],["step-up",3],["balance-board",2]]
    ];
    exercises=variants[r].map(([id,sets])=>kneeExercise(id,sets));
  }
  if(day==="M"){
    const variants=[
      [["rdl-single-light",2],["star-reach",2],["balance-board",2],["calf-slow",2]],
      [["clock-reach",2],["lateral-tap",2],["balance-mat",2],["glute-bridge",2]],
      [["sit-to-stand-single",2],["star-reach",2],["balance-board",2],["calf-slow",2]]
    ];
    exercises=variants[r].map(([id,sets])=>kneeExercise(id,sets));
    notes.push("Mittwoch bleibt bewusst leichter: Fokus auf Koordination und Stabilität statt Ermüdung.");
  }
  if(day==="B"){
    const variants=[
      [["split-squat",3],["rdl-single",3],["step-down",3],["calf-single",3]],
      [["reverse-lunge",3],["rdl-single",3],["step-up",3],["glute-bridge",3]],
      [["lateral-lunge",3],["squat-calf",3],["step-down",3],["calf-single",3]]
    ];
    exercises=variants[r].map(([id,sets])=>kneeExercise(id,sets));
    if(k>="2026-12-07"){
      const extra=r===1?kneeExercise("jump-double",2):kneeExercise("step-stick",2);
      exercises.push(extra);
      notes.push("Dynamische Zusatzübung nur bei stabiler, schmerzfreier Ausführung. Nicht auf dem Balanceboard springen.");
    }
  }
  return {day,exercises,notes};
}

function ensureKneeState(){
  state.kneeSets=state.kneeSets||{};
  state.kneeDone=state.kneeDone||{};
}

function kneeDateState(k){
  ensureKneeState();
  state.kneeSets[k]=state.kneeSets[k]||{};
  return state.kneeSets[k];
}

function kneeSetDone(k, exerciseId, setNo){
  return !!(state.kneeSets?.[k]?.[exerciseId]?.[String(setNo)]);
}

function setKneeSetDone(k, exerciseId, setNo, value){
  const dayState=kneeDateState(k);
  dayState[exerciseId]=dayState[exerciseId]||{};
  dayState[exerciseId][String(setNo)]=!!value;
}

function isOptionalKneeSet(exercise, setNo){
  return !!exercise.optional || !!exercise.optionalSets?.includes(setNo);
}


function kneeTitleForPlan(plan){
  if(typeof plan?.day==="number")return "Rumpf, Kraft & Stabilität";
  if(!plan?.day) return "Stabilitätsübungen Beine";
  if(plan.day==="A") return "Stabilitätsübungen Beine – Kraft & Kniekontrolle A";
  if(plan.day==="M") return "Stabilitätsübungen Beine – leichte Stabilität / Balance";
  return "Stabilitätsübungen Beine – Kraft & Stabilität B";
}

function totalKneeSetCount(plan){
  return plan.exercises.reduce((sum,ex)=>sum+ex.sets,0);
}

function completedKneeSetCount(k, plan){
  return plan.exercises.reduce((sum,ex)=>{
    for(let s=1;s<=ex.sets;s++){
      if(kneeSetDone(k,ex.id,s)) sum++;
    }
    return sum;
  },0);
}

function findKneeRecordByDate(k){
  return state.records.find(r=>r.type==="knee" && (r.kneeDate || r.date)===k) || null;
}

function syncKneeHistoryForDate(k, plan, force=false, performedDate=null, sessionCompleted=null){
  ensureKneeState();
  const total=totalKneeSetCount(plan);
  const completed=completedKneeSetCount(k,plan);
  const existing=findKneeRecordByDate(k);

  if(completed===0 && !force){
    if(existing){
      state.records=state.records.filter(r=>r.id!==existing.id);
    }
    return;
  }

  const exercises=plan.exercises.map(ex=>({
    id:ex.id,
    name:ex.name,
    sets:ex.sets,
    doneSets:exerciseCompletionCount(k,ex),
    prescription:ex.prescription
  }));

  // Ein nachgeholtes Stabilitätstraining wird im Verlauf am tatsächlichen
  // Durchführungstag geführt. Ohne explizites Datum bleibt eine bereits gesetzte
  // Zuordnung bestehen.
  const historyDate=performedDate || existing?.performedDate || existing?.date || k;
  const payload={
    id: existing?.id || createRecordId(),
    type:"knee",
    date:historyDate,
    performedDate:historyDate,
    kneeDate:k,
    kneeLabel:kneeTitleForPlan(plan),
    kneeExercises:exercises,
    kneeCompletedSets:completed,
    kneeTotalSets:total,
    kneeDone:completed===total,
    kneeSessionCompleted:sessionCompleted ?? existing?.kneeSessionCompleted ?? (completed===total)
  };

  if(existing){
    Object.assign(existing,payload);
  }else{
    state.records.push(payload);
  }
}

function applyKneeRecordToState(record, previousDate=null){
  ensureKneeState();
  const oldKey=previousDate || record.kneeDate || record.date;
  const newKey=record.date;
  if(oldKey && oldKey!==newKey){
    delete state.kneeSets[oldKey];
    delete state.kneeDone[oldKey];
    state.records=state.records.filter(r=>!(r.type==="knee" && r.id!==record.id && (r.kneeDate||r.date)===newKey));
  }

  const plan=kneePlanFor(newKey);
  state.kneeSets[newKey]={};
  const inputExercises=record.kneeExercises || [];

  plan.exercises.forEach(ex=>{
    const match=inputExercises.find(item=>item.id===ex.id);
    const doneSets=Math.max(0, Math.min(ex.sets, Number(match?.doneSets || 0)));
    for(let s=1;s<=doneSets;s++){
      setKneeSetDone(newKey,ex.id,s,true);
    }
  });

  const total=totalKneeSetCount(plan);
  const completed=completedKneeSetCount(newKey,plan);
  state.kneeDone[newKey]=total>0 && completed===total;

  record.type="knee";
  record.date=newKey;
  record.kneeDate=newKey;
  record.kneeLabel=kneeTitleForPlan(plan);
  record.kneeExercises=plan.exercises.map(ex=>({
    id:ex.id,
    name:ex.name,
    sets:ex.sets,
    doneSets:exerciseCompletionCount(newKey,ex),
    prescription:ex.prescription
  }));
  record.kneeCompletedSets=completed;
  record.kneeTotalSets=total;
  record.kneeDone=state.kneeDone[newKey];
}

function requiredKneeSetCount(plan){
  return totalKneeSetCount(plan);
}

function completedRequiredKneeSetCount(k, plan){
  return completedKneeSetCount(k,plan);
}

function allRequiredKneeSetsDone(k, plan){
  const required=requiredKneeSetCount(plan);
  return required>0 && completedRequiredKneeSetCount(k,plan)===required;
}

function migrateLegacyKneeDone(k, plan){
  ensureKneeState();
  const hasNewData=state.kneeSets[k] && Object.keys(state.kneeSets[k]).length>0;
  if(state.kneeDone[k] && !hasNewData){
    plan.exercises.forEach(ex=>{
      for(let s=1;s<=ex.sets;s++){
        setKneeSetDone(k,ex.id,s,true);
      }
    });
    save();
  }
}


function activeKneeWorkoutStatus(selected){
  if(isPlanPaused())return {date:null,plan:null,done:true,overdue:false,paused:true};
  const item=selected===undefined?openWorkout():selected;
  if(!item)return {date:null,plan:null,done:true,overdue:false};
  const key=item.sourceDate||item.date,progress=combinedKneeProgress(key);
  if(!progress.total)return {date:null,plan:null,done:true,overdue:false};
  migrateLegacyKneeDone(key,progress.plan);
  return {date:key,sessionDate:item.date,moved:item.date!==key,plan:progress.plan,done:progress.done,overdue:item.date<todayKey()};
}

function exerciseCompletionCount(k, exercise){
  let done=0;
  for(let s=1;s<=exercise.sets;s++){
    if(kneeSetDone(k, exercise.id, s)) done++;
  }
  return done;
}

function nextIncompleteSet(k, exercise){
  for(let s=1;s<=exercise.sets;s++){
    if(!kneeSetDone(k, exercise.id, s)) return s;
  }
  return null;
}

function renderKneeBatteries(k, plan, box=document.querySelector("#kneeBatteries")){
  if(!box) return;
  if(!plan.exercises.length){
    box.innerHTML="";
    return;
  }

  const batteries = plan.exercises.map((ex, idx)=>{
    const done=exerciseCompletionCount(k, ex);
    const pct=Math.max(0, Math.min(100, Math.round(done/ex.sets*100)));
    const complete=done>=ex.sets;
    const remaining=Math.max(0, ex.sets-done);
    return `
      <div class="exercise-battery-card ${complete?"complete":""}">
        <div class="exercise-battery-header">
          <div class="exercise-battery-title">${ex.name}<button type="button" class="info" data-move="${ex.id}" aria-label="${ex.name} erklären"></button></div>
          <div class="exercise-battery-meta">${done}/${ex.sets} Sätze${ex.optional ? ' · optional' : ''}</div>
        </div>
        <div class="battery-shell horizontal">
          <div class="battery-level" style="width:${pct}%"></div>
          <div class="battery-cap horizontal"></div>
          <div class="battery-label">${pct}%</div>
        </div>
        <div class="exercise-battery-sub">${ex.group?ex.group+" · ":""}${ex.prescription}</div>
        <template class="move-text">${ex.description||""}</template>
        <div class="exercise-battery-actions">
          <button
            type="button"
            class="battery-set-btn"
            data-exercise-id="${ex.id}"
            ${complete?"disabled":""}
          >${complete?"Komplett":"Satz bestätigen"}</button>
          <div class="exercise-battery-hint">${complete?"Alle Sätze dieser Übung abgeschlossen.":`Noch ${remaining} Satz${remaining===1?'':'e'} offen.`}</div>
        </div>
      </div>`;
  }).join("");
  box.innerHTML=batteries;
}

function renderKnee(selected){
  const box=document.querySelector(".knee-card"),p=document.querySelector("#kneeProgram"),e=document.querySelector("#kneeExercises"),progress=document.querySelector("#kneeProgress"),b=document.querySelector("#toggleKneeDone");
  if(!box||!p||!e||!b)return;
  const status=activeKneeWorkoutStatus(selected);
  box.hidden=!status.date||!status.plan;
  if(box.hidden){p.textContent="";e.textContent="";renderKneeBatteries(todayKey(),{exercises:[]});if(progress)progress.textContent="";b.hidden=true;return;}
  const k=status.date,plan=status.plan,required=requiredKneeSetCount(plan),completed=completedRequiredKneeSetCount(k,plan);
  p.textContent="Übungen der gemeinsamen Einheit · "+fmtDateDE(status.sessionDate);
  renderKneeBatteries(k,plan);
  if(plan.minutes){
    e.innerHTML='<div class="knee-notes"><strong>'+plan.notes[0]+'</strong><p>'+plan.notes.slice(1).join(" ")+'</p></div>';
  }else e.innerHTML=plan.notes.length?'<div class="knee-notes">'+plan.notes.map(n=>'<div>ℹ︎ '+n+'</div>').join("")+'</div>':"";
  if(progress)progress.textContent=completed+"/"+required+" Sätze abgeschlossen"+(status.done?" · ✓ erledigt":"");
  b.hidden=status.done;b.textContent="Alle Sätze markieren / zurücksetzen";b.classList.toggle("done",status.done);
}

document.querySelector("#kneeBatteries")?.addEventListener("click",(event)=>{
  const btn=event.target.closest(".battery-set-btn");
  if(!btn || btn.disabled) return;

  const status=activeKneeWorkoutStatus();
  if(!status.date || !status.plan || status.done) return;

  const exercise=status.plan.exercises.find(ex=>ex.id===btn.dataset.exerciseId);
  if(!exercise) return;

  const nextSet=nextIncompleteSet(status.date,exercise);
  if(nextSet==null) return;

  setKneeSetDone(status.date,exercise.id,nextSet,true);
  syncKneeHistoryForDate(status.date,status.plan,false,todayKey());
  save();
  render();
  renderKnee();
});

document.querySelector("#toggleKneeDone")?.addEventListener("click",()=>{
  const status=activeKneeWorkoutStatus();
  if(!status.date || !status.plan) return;

  const k=status.date;
  const plan=status.plan;
  const markDone=!allRequiredKneeSetsDone(k,plan);

  plan.exercises.forEach(ex=>{
    for(let s=1;s<=ex.sets;s++){
      setKneeSetDone(k,ex.id,s,markDone);
    }
  });

  state.kneeDone=state.kneeDone||{};
  state.kneeDone[k]=markDone;
  syncKneeHistoryForDate(k,plan,false,todayKey(),markDone);
  save();
  render();
  renderKnee();
});




// ---------- Web Push reminders via OneSignal ----------
let oneSignalReady=false;
let oneSignalInstance=null;

const REMINDER_PREFS_KEY="356Coach.reminderPrefs.v1";
const DEFAULT_REMINDER_PREFS={
  reminder1Enabled:true,
  reminder1Time:"18:00",
  reminder2Enabled:true,
  reminder2Time:"18:55"
};

function validReminderTime(value){
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value||"");
}

function loadReminderPrefs(){
  try{
    const raw=localStorage.getItem(REMINDER_PREFS_KEY);
    const parsed=raw?JSON.parse(raw):{};
    return {
      reminder1Enabled:parsed.reminder1Enabled!==false,
      reminder1Time:validReminderTime(parsed.reminder1Time)?parsed.reminder1Time:DEFAULT_REMINDER_PREFS.reminder1Time,
      reminder2Enabled:parsed.reminder2Enabled!==false,
      reminder2Time:validReminderTime(parsed.reminder2Time)?parsed.reminder2Time:DEFAULT_REMINDER_PREFS.reminder2Time
    };
  }catch(err){
    return {...DEFAULT_REMINDER_PREFS};
  }
}

function saveReminderPrefsLocal(prefs){
  localStorage.setItem(REMINDER_PREFS_KEY,JSON.stringify(prefs));
}

function readReminderForm(){
  return {
    reminder1Enabled:!!document.querySelector("#reminder1Enabled")?.checked,
    reminder1Time:document.querySelector("#reminder1Time")?.value || "18:00",
    reminder2Enabled:!!document.querySelector("#reminder2Enabled")?.checked,
    reminder2Time:document.querySelector("#reminder2Time")?.value || "18:55"
  };
}

function renderReminderPrefs(prefs){
  const e1=document.querySelector("#reminder1Enabled");
  const t1=document.querySelector("#reminder1Time");
  const e2=document.querySelector("#reminder2Enabled");
  const t2=document.querySelector("#reminder2Time");
  if(e1)e1.checked=!!prefs.reminder1Enabled;
  if(t1)t1.value=prefs.reminder1Time;
  if(e2)e2.checked=!!prefs.reminder2Enabled;
  if(t2)t2.value=prefs.reminder2Time;
  updateReminderSummary(prefs);
}

function updateReminderSummary(prefs=readReminderForm()){
  const el=document.querySelector("#reminderSavedSummary");
  if(!el)return;
  const active=[];
  if(prefs.reminder1Enabled)active.push(prefs.reminder1Time);
  if(prefs.reminder2Enabled)active.push(prefs.reminder2Time);
  el.textContent=active.length?`Zeitplan: ${active.join(" & ")} Uhr`:"Alle Trainingserinnerungen ausgeschaltet";
}

function reminderCalendar(){
  const start=todayKey(),strength=new Set(effectiveStrengthEntries().map(x=>x.date));
  const runs=new Set(effectiveRunEntries().map(x=>x.scheduledDate));
  return "v2/"+start+":"+Array.from({length:120},(_,i)=>{
    const day=addDateKey(start,i);
    return Number(strength.has(day))+2*Number(runs.has(day));
  }).join("");
}
function updateReminderCalendar(){
  if(oneSignalInstance?.User.PushSubscription.optedIn){
    try{oneSignalInstance.User.addTags({coach_calendar:reminderCalendar()});}
    catch(e){setPushStatus("Kalender lokal gespeichert. Push-Kalender konnte nicht aktualisiert werden.",true);}
  }
}
async function syncReminderPrefsToOneSignal(OneSignal,prefs){
  if(!OneSignal)return false;
  try{
    OneSignal.User.addTags({
      coach_calendar:reminderCalendar(),
      coach_reminder_1_time:prefs.reminder1Time,
      coach_reminder_1_enabled:prefs.reminder1Enabled?"1":"0",
      coach_reminder_2_time:prefs.reminder2Time,
      coach_reminder_2_enabled:prefs.reminder2Enabled?"1":"0"
    });
    localStorage.removeItem("superPaul.reminderPending");
    return true;
  }catch(err){
    console.warn("Reminder tags konnten nicht synchronisiert werden:",err);
    return false;
  }
}

async function syncPlanControlToOneSignal(OneSignal){
  if(!OneSignal)return false;
  const pc=ensurePlanControl();
  try{
    OneSignal.User.addTags({
      coach_plan_control_version:String(PLAN_CONTROL_VERSION),
      coach_plan_paused:pc.paused?"1":"0",
      coach_plan_resume_date:pc.resumeDate||"",
      coach_plan_resume_pushups:pc.resumePushups?String(pc.resumePushups):"",
      coach_plan_resume_plank:pc.resumePlank?String(pc.resumePlank):""
    });
    return true;
  }catch(err){
    console.warn("Planstatus konnte nicht mit OneSignal synchronisiert werden:",err);
    return false;
  }
}

function applyRemotePlanControlTags(tags){
  if(String(tags?.coach_plan_control_version||"")!==String(PLAN_CONTROL_VERSION))return;
  const pc=ensurePlanControl();
  pc.paused=String(tags.coach_plan_paused||"0")==="1";
  if(/^2026-\d{2}-\d{2}$/.test(tags.coach_plan_resume_date||""))pc.resumeDate=tags.coach_plan_resume_date;
  const rp=Number(tags.coach_plan_resume_pushups);
  const rl=Number(tags.coach_plan_resume_plank);
  if(rp>0)pc.resumePushups=rp;
  if(rl>0)pc.resumePlank=Math.min(PLAN_GOAL_PLANK,rl);
}

async function loadRemoteReminderPrefs(OneSignal){
  try{
    const tags=OneSignal.User.getTags?.() || {};
    const prefs=loadReminderPrefs();
    applyRemotePlanControlTags(tags);
    const [day,suffix,times]=(tags.coach_schedule||"").split("|");
    const id=OneSignal.User.PushSubscription.id;
    const label=document.querySelector("#pushSchedule");
    if(label && id && suffix){
      label.textContent=id.endsWith(suffix)
        ? (times==="–"?"Keine Erinnerungen geplant · ":"Vom Versanddienst eingeplant · ")+day.split("-").reverse().join(".")+(times==="–"?"":" · "+times+" Uhr")
        : "Der Versand ist für ein anderes Abo geplant. Push-ID prüfen.";
    }
    if(localStorage.getItem("superPaul.reminderPending")==="1")return;
    if(validReminderTime(tags.coach_reminder_1_time))prefs.reminder1Time=tags.coach_reminder_1_time;
    if(tags.coach_reminder_1_enabled==="0" || tags.coach_reminder_1_enabled==="1")prefs.reminder1Enabled=tags.coach_reminder_1_enabled==="1";
    if(validReminderTime(tags.coach_reminder_2_time))prefs.reminder2Time=tags.coach_reminder_2_time;
    if(tags.coach_reminder_2_enabled==="0" || tags.coach_reminder_2_enabled==="1")prefs.reminder2Enabled=tags.coach_reminder_2_enabled==="1";
    saveReminderPrefsLocal(prefs);
    renderReminderPrefs(prefs);
    save();
    renderPlanControl();
  }catch(err){
    console.warn("Reminder tags konnten nicht gelesen werden:",err);
  }
}

function setPushStatus(message,isError=false){
  const el=document.querySelector("#pushStatus");
  if(!el)return;
  el.textContent=message;
  el.classList.toggle("error",!!isError);
}

function pushConfigured(){
  return !!(window.PUSH_CONFIG && window.PUSH_CONFIG.oneSignalAppId && !window.PUSH_CONFIG.oneSignalAppId.includes("YOUR_"));
}

function isStandaloneWebApp(){
  return window.matchMedia?.("(display-mode: standalone)")?.matches || window.navigator.standalone===true;
}

function showSubscriptionId(id){
  const panel=document.querySelector("#pushDevicePanel");
  const code=document.querySelector("#pushSubscriptionId");
  if(!panel||!code)return;
  if(id){code.textContent=id;panel.hidden=false;}
  else{code.textContent="–";panel.hidden=true;}
}

async function refreshPushUi(OneSignal){
  const permission=window.Notification?.permission;
  const subscribed=permission==="granted"&&!!OneSignal.User.PushSubscription.optedIn;
  const id=OneSignal.User.PushSubscription.id||null;
  if(isPlanPaused()){
    document.querySelector("#enablePushBtn").hidden=true;
    document.querySelector("#disablePushBtn").hidden=true;
    showSubscriptionId(id);
    setPushStatus("Trainingsplan pausiert – Push-Erinnerungen bleiben bis zur Fortsetzung deaktiviert.");
    return;
  }
  document.querySelector("#enablePushBtn").hidden=subscribed;
  document.querySelector("#disablePushBtn").hidden=!subscribed;
  showSubscriptionId(id);
  if(subscribed){
    setPushStatus(id?"Gerät für Push registriert. Die Zustellung hängt vom privaten Zeitplan und den iPhone-Einstellungen ab.":"Push ist aktiv. Die persönliche Push-ID wird noch erstellt …");
  }else if(permission==="denied"){
    setPushStatus("Mitteilungen sind für diese Web-App blockiert.",true);
  }else if(!isStandaloneWebApp()){
    setPushStatus("Auf dem iPhone: zuerst zum Home-Bildschirm hinzufügen und von dort öffnen.");
  }else{
    setPushStatus("Bereit. Tippe auf „Erinnerungen aktivieren“.");
  }
}

async function waitForSubscriptionId(OneSignal,maxMs=20000){
  const started=Date.now();
  while(Date.now()-started<maxMs){
    const id=OneSignal.User.PushSubscription.id||null;
    if(id)return id;
    await new Promise(resolve=>setTimeout(resolve,750));
  }
  return null;
}

async function initTrainingPush(){
  renderReminderPrefs(loadReminderPrefs());
  setTimeout(()=>{if(!oneSignalReady)setPushStatus("Push-Dienst nicht verbunden. Internetverbindung und Home-Bildschirm-App prüfen.",true);},15000);
  if(!pushConfigured()){
    setPushStatus("Push ist vorbereitet, aber OneSignal ist noch nicht verbunden.");
    return;
  }

  window.OneSignalDeferred=window.OneSignalDeferred||[];
  window.OneSignalDeferred.push(async function(OneSignal){
    try{
      const appBasePath=new URL("./",window.location.href).pathname;
      const normalizedBase=appBasePath.endsWith("/")?appBasePath:appBasePath+"/";
      const workerPath=(normalizedBase+"OneSignalSDKWorker.js").replace(/^\/+/ ,"");
      const workerScope=normalizedBase+"onesignal-push-scope/";

      await OneSignal.init({
        appId:window.PUSH_CONFIG.oneSignalAppId,
        serviceWorkerPath:workerPath,
        serviceWorkerParam:{scope:workerScope},
        autoResubscribe:true,
        notifyButton:{enable:false}
      });

      oneSignalReady=true;
      oneSignalInstance=OneSignal;

      OneSignal.User.PushSubscription.addEventListener("change",event=>{
        const id=event?.current?.id||OneSignal.User.PushSubscription.id||null;
        if(id)showSubscriptionId(id);
        refreshPushUi(OneSignal);
      });

      await loadRemoteReminderPrefs(OneSignal);
      await syncPlanControlToOneSignal(OneSignal);
      await refreshPushUi(OneSignal);

      if(OneSignal.User.PushSubscription.optedIn){
        if(localStorage.getItem("superPaul.reminderPending")==="1")await syncReminderPrefsToOneSignal(OneSignal,loadReminderPrefs());
        else updateReminderCalendar();
      }

      if(OneSignal.User.PushSubscription.optedIn && !OneSignal.User.PushSubscription.id){
        setPushStatus("Push ist aktiv. Persönliche Push-ID wird noch erstellt …");
        const id=await waitForSubscriptionId(OneSignal);
        if(id){showSubscriptionId(id);setPushStatus("Gerät für Push registriert. Die Zustellung hängt vom privaten Zeitplan und den iPhone-Einstellungen ab.");}
      }
    }catch(err){
      setPushStatus("Push konnte nicht initialisiert werden. Prüfe den OneSignal-Service-Worker.",true);
      console.warn("OneSignal init:",err);
    }
  });
}

document.querySelector("#localPushTest")?.addEventListener("click",async()=>{
  try{
    if(window.Notification?.permission!=="granted" || !navigator.serviceWorker?.controller)throw Error();
    const reg=await navigator.serviceWorker.getRegistration();
    if(!reg?.active)throw Error();
    await reg.showNotification("SuperPaul",{body:"Lokaler Test der Trainingsmitteilungen",tag:"superpaul-local-test"});
    setPushStatus("Lokaler Test ausgelöst. Falls keine Mitteilung erscheint, Fokus und Mitteilungseinstellungen prüfen. Der Serverversand wird separat geprüft.");
  }catch{
    setPushStatus("Lokaler Test nicht möglich. App vom Home-Bildschirm öffnen und Mitteilungen erlauben.",true);
  }
});
document.querySelector("#saveReminderTimesBtn")?.addEventListener("click",async()=>{
  const prefs=readReminderForm();
  if(!validReminderTime(prefs.reminder1Time)||!validReminderTime(prefs.reminder2Time)){
    setPushStatus("Bitte gültige Erinnerungszeiten auswählen.",true);
    return;
  }
  saveReminderPrefsLocal(prefs);
  localStorage.setItem("superPaul.reminderPending","1");
  updateReminderSummary(prefs);
  if(oneSignalInstance){
    const ok=await syncReminderPrefsToOneSignal(oneSignalInstance,prefs);
    setPushStatus(ok?"Erinnerungszeiten gespeichert.":"Zeiten lokal gespeichert; OneSignal-Synchronisierung ist fehlgeschlagen.",!ok);
  }else{
    setPushStatus("Erinnerungszeiten lokal gespeichert. Nach Push-Aktivierung werden sie mit OneSignal synchronisiert.");
  }
});

["#reminder1Enabled","#reminder2Enabled","#reminder1Time","#reminder2Time"].forEach(sel=>{
  document.querySelector(sel)?.addEventListener("change",()=>{
    updateReminderSummary();
    setPushStatus("Änderung noch offen. Bitte Erinnerungszeiten speichern.");
  });
});

document.querySelector("#enablePushBtn")?.addEventListener("click",()=>{
  if(!pushConfigured()){setPushStatus("OneSignal muss zuerst mit der App verbunden werden.",true);return;}
  if(!isStandaloneWebApp()){setPushStatus("Bitte Super Paul zuerst als Web-App zum iPhone-Home-Bildschirm hinzufügen.",true);return;}

  if(!oneSignalReady||!window.Notification){
    setPushStatus("Push ist noch nicht verfügbar. Öffne die App über den Home-Bildschirm mit Internetverbindung.",true);return;
  }
  const OneSignal=oneSignalInstance;
  (async()=>{
    try{
      await OneSignal.Notifications.requestPermission();
      if(window.Notification?.permission!=="granted"){setPushStatus("Mitteilungen wurden nicht erlaubt.",true);return;}
      await OneSignal.User.PushSubscription.optIn();
      const prefs=loadReminderPrefs();
      await syncReminderPrefsToOneSignal(OneSignal,prefs);
      await refreshPushUi(OneSignal);
      const id=await waitForSubscriptionId(OneSignal);
      if(id){showSubscriptionId(id);setPushStatus("Gerät registriert. Die Zustellung hängt vom privaten Zeitplan und den iPhone-Einstellungen ab.");}
      else{setPushStatus("Mitteilungen sind erlaubt, aber OneSignal hat noch keine Push-ID geliefert. Bitte App einmal schließen und neu öffnen.",true);}
    }catch(err){
      setPushStatus("Aktivierung der Erinnerungen fehlgeschlagen.",true);
      console.warn("Push opt-in:",err);
    }
  })();
});

document.querySelector("#disablePushBtn")?.addEventListener("click",()=>{
  window.OneSignalDeferred=window.OneSignalDeferred||[];
  window.OneSignalDeferred.push(async function(OneSignal){
    try{
      await OneSignal.User.PushSubscription.optOut();
      await refreshPushUi(OneSignal);
      setPushStatus("Trainingserinnerungen sind auf diesem Gerät deaktiviert.");
    }catch(err){setPushStatus("Deaktivierung fehlgeschlagen.",true);}
  });
});

document.querySelector("#copySubscriptionId")?.addEventListener("click",async()=>{
  const value=document.querySelector("#pushSubscriptionId")?.textContent?.trim();
  if(!value||value==="–")return;
  try{await navigator.clipboard.writeText(value);setPushStatus("Persönliche Push-ID kopiert.");}
  catch(err){setPushStatus("Kopieren nicht möglich. Halte die ID gedrückt und kopiere sie manuell.",true);}
});

function bootstrapCoachApp(){
  let ready=false;
  try{
    load();
    render();
    ready=true;
  }catch(err){
    console.error("Super Paul: Hauptansicht konnte nicht initialisiert werden:",err);
  }

  if(!ready)try{
    renderKnee();
    renderRunning();
  }catch(err){
    console.error("Super Paul: Stabilitätsübungen konnten nicht initialisiert werden:",err);
  }

  try{
    setActivePage(localStorage.getItem("356Coach.activePage") || "overview", {scroll:false,ready});
  }catch(err){
    console.error("Super Paul: Navigation konnte nicht initialisiert werden:",err);
  }

  const manualStatus=document.querySelector("#strengthInputStatus");
  document.querySelector("#addPushAlways")?.addEventListener("click",()=>{
    const i=document.querySelector("#pushInputAlways"),n=Number(i.value);
    if(!Number.isSafeInteger(n)||n<1){manualStatus.textContent="Bitte eine ganze Anzahl ab 1 eingeben.";return;}
    state.todayPushups+=n;
    i.value="";
    save();render();
    manualStatus.textContent=n+(n===1?" Liegestütz":" Liegestütze")+" eingetragen.";
  });
  document.querySelector("#addPlankAlways")?.addEventListener("click",()=>{
    const mi=document.querySelector("#plankMinAlways"),si=document.querySelector("#plankSecAlways");
    const n=Number(mi.value)*60+Number(si.value);
    if(!mi.validity.valid||!si.validity.valid||!Number.isSafeInteger(n)||n<=0){
      manualStatus.textContent="Bitte eine Dauer eingeben. Im Sekundenfeld sind 0 bis 59 erlaubt.";return;
    }
    state.todayPlank+=n;
    state.todayBestSinglePlank=Math.max(state.todayBestSinglePlank||0,n);
    mi.value=si.value="";
    save();render();
    manualStatus.textContent=fmtTime(n)+" min Plank eingetragen.";
  });
}

bootstrapCoachApp();
initializeDataSecurity();

if(document.readyState==="complete"){
  initTrainingPush();
}else{
  window.addEventListener("load",initTrainingPush,{once:true});
}


// Installed iPhone apps often stay suspended across midnight.
function resumeCoach(){
  if(document.visibilityState==="hidden")return;
  if(state.todayDate!==todayKey()){
    calendarSelectedDate=todayKey();calendarMonthKey=todayKey().slice(0,7);
    render();updateReminderCalendar();
  }
  if(oneSignalReady)refreshPushUi(oneSignalInstance);
}
window.addEventListener("pageshow",resumeCoach);
document.addEventListener("visibilitychange",resumeCoach);
