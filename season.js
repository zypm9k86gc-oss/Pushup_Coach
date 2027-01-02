// Plan data uses original session keys so that changes and history stay attached.
function seasonRuns(weeks){
  // Every second Sunday remains a comparable 5 km test. Alternate long runs
  // with test weeks and reduce volume in the final two weeks.
  const blocks=[
    [3,1,320,13],[4,1,315,15],[3,1.5,310,16],[4,1,305,14],
    [3,2,300,17],[5,1,290,18],[3,2,288,19],[2,3,284,16]
  ];
  const relaxed=km=>({kind:"easy",km,hrMin:117,hrMax:136});
  const light=(km,kind)=>({kind,km,hrMin:98,hrMax:136});
  const pace=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
  const test={longKm:9,longTitle:"Bestandsaufnahme · 5 km",benchmark:true,longDetail:"2 km locker einlaufen, 5 km gleichmäßig zügig auf derselben Strecke, 2 km auslaufen."};

  for(const [i,[count,km,s,dist]] of blocks.entries()){
    const easy=i<4?6:7;
    weeks.push({...test,easyKm:easy,qualityKm:easy,qualityTitle:"Locker vor dem Test",qualityDetail:"In Zone 2 laufen, ohne Endbeschleunigung.",qualitySteps:[relaxed(easy)]});
    const steps=[light(2,"warmup")];
    for(let n=0;n<count;n++){
      if(n)steps.push(light(.5,"recovery"));
      steps.push({kind:"work",km,paceMin:s,paceMax:s+10});
    }
    steps.push(light(1.5,"cooldown"));
    weeks.push({easyKm:easy,qualityKm:steps.reduce((a,b)=>a+b.km,0),qualityTitle:count+" × "+String(km).replace(".",",")+" km Tempo",
      qualityDetail:"2 km einlaufen · "+count+" × "+String(km).replace(".",",")+" km in "+pace(s)+"–"+pace(s+10)+" min/km, dazwischen 500 m traben · 1,5 km auslaufen. Nur bei kontrolliertem Tempo steigern.",
      qualitySteps:steps,longKm:dist,longDetail:"Ruhig in Zone 2 laufen. An Anstiegen nach Gefühl verlangsamen."});
  }
  weeks.push({easyKm:5,qualityKm:5,qualityTitle:"Locker vor dem letzten Test",qualitySteps:[relaxed(5)],qualityDetail:"5 km in Zone 2.",...test});
  weeks.push({easyKm:4,qualityKm:3,qualityTitle:"Beine lockern",qualitySteps:[relaxed(3)],qualityDetail:"Sehr locker, keine Intervalle.",longKm:21.0975,longTitle:"Schliersee-Halbmarathon",longDetail:"8. Mai · 14 Uhr · Ziel 1:40 h. Kontrolliert starten, auf flachen Abschnitten etwa 4:44 min/km."});
}
function strengthDay(k){
  return [1,3,5].includes(new Date(k+"T12:00:00").getDay());
}
function strengthYear(){
  return Array.from({length:365},(_,i)=>({date:new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10),pushups:100,plank:0,sets:"5 × 20 oder 10 × 10 mit kurzen Pausen"})).filter(x=>strengthDay(x.date));
}
// The source date fixes both progression and exercise IDs when a session moves.
const circuits2027=new Map();
function circuit(k){
  if(circuits2027.has(k))return circuits2027.get(k);
  const day=new Date(k+"T12:00:00Z").getUTCDay();
  const week=Math.max(0,Math.floor((Date.parse(k)-Date.parse("2027-01-04"))/604800000));
  const light=week%4===3||(k>="2027-05-01"&&k<="2027-05-10");
  const level=light?0:Math.min(4,Math.floor(week/10));
  const extra=light?0:Math.min(2,week%4);
  const reps=6+level+extra;
  const slot=day===1?0:day===3?1:2;
  const exercises=[];
  function add(group,id,name,sets,n,side,description,seconds=3){
    exercises.push({id,name,group,sets,reps:n,prescription:n+(side?" je Seite":" Wiederholungen"),
      description,work:sets*n*(side?2:1)*seconds});
  }
  const core=[
    ()=>add("Rumpf","deadbug","Dead Bug",2,reps,true,"In Rückenlage Arm und gegenüberliegendes Bein langsam strecken und zurückführen. Rücken am Boden lassen."),
    ()=>add("Rumpf","curl","Reverse Crunch",2,reps+4,false,"In Rückenlage Knie zur Brust ziehen, Becken leicht einrollen und ohne Schwung absenken."),
    ()=>add("Rumpf","diagonal","Vierfüßler diagonal",2,reps,true,"Gegenüberliegenden Arm und Bein strecken. Unter dem Bauch Ellenbogen und Knie zusammenführen.")
  ];
  const first=(slot+week)%3;
  core[first]();
  if(!light&&slot===1)core[(first+1)%3]();

  const legSets=light?2:3;
  if(slot===0)add("Beinkraft","split","Ausfallschritte rückwärts",legSets,reps,true,"Zurücktreten, beide Knie beugen und über den vorderen Fuß aufrichten. Bei Bedarf abstützen.",level>=3?4:3);
  if(slot===1)add("Beinkraft","step-up","Step-ups",legSets,reps,true,"Auf eine niedrige, stabile Stufe steigen. Über den ganzen Fuß hochdrücken und kontrolliert zurücksteigen.",level>=3?4:3);
  if(slot===2)add("Beinkraft","bridge","Hüftbrücke mit Band",legSets,reps+6,false,"Band oberhalb der Knie. Hüfte anheben und absenken, Knie leicht nach außen drücken.",level>=3?4:3);

  const sets=light?1:2;
  add("Knie","step","Step-down",sets,reps,true,"Auf einer niedrigen Stufe die freie Ferse langsam zum Boden senken. Standknie über dem Fuß führen.");
  add("Sprunggelenk","calf","Einbeiniges Wadenheben",sets,reps+3,true,"Mit Halt auf den Fußballen steigen und die Ferse langsam absenken.");
  if(slot===1)add("Knie & Sprunggelenk","step-stick","Seitliches Step & Stick",sets,Math.ceil(reps/2),true,"Seitlich auf ein Bein steigen. Zwei Sekunden stabil stehen und zurücksteigen.",5);
  else add("Knie & Sprunggelenk","star-reach","Star Reach",sets,Math.ceil(reps/3),true,"Auf einem Bein stehen. Je Runde mit dem freien Fuß vorn, seitlich und hinten auftippen. Das Standknie stabil halten.",8);
  if(!light&&slot!==1)add("Knie & Sprunggelenk","lateral-tap","Seitliche Toe Taps",2,reps,true,"Standbein leicht beugen. Mit dem freien Fuß seitlich auftippen und zurückführen. Becken gerade halten.");
  const band=level>=2&&!light?"mittleres":"leichtes";
  if(!light&&slot===0)add("Rücken","row","Rudern mit Band",2,reps+4,false,"Im Sitzen das Band sicher um die Fußmitte legen. Ellenbogen eng am Körper nach hinten ziehen.");
  if(!light&&slot===2)add("Schultern","pull","Band auseinanderziehen",2,reps+4,false,"Mit fast gestreckten Armen das Band vor der Brust nach außen ziehen, kontrolliert zurück.");

  // 5 min warm-up, 15 min push-ups including rests, 3 min cool-down.
  // Rest between sets, allow a minute for each change of exercise.
  const seconds=23*60+exercises.reduce((sum,e)=>sum+e.work+(e.sets-1)*60+60,0);
  const minutes=Math.ceil(seconds/60);
  const notes=[
    (light?"Entlastung":"Stufe "+(level+1)+" von 5")+" · ca. "+minutes+" Min. mit Pausen",
    "5 Min. aufwärmen, 15 Min. für Liegestütze, 3 Min. auslaufen oder lockern. Zwischen Sätzen und Übungen je 1 Min. Pause.",
    (slot===1?"":"Bei Bandübungen "+band+" Band wählen. ")+(level>=3?"Bei der Beinübung 3 Sekunden absenken. ":"")+"Nur steigern, wenn die Bewegung sauber bleibt. Bei Bedarf weniger Wiederholungen oder erhöhte Liegestütze.",
    "Bei Schmerzen aufhören. Nach 57 Min. zum Auslockern wechseln, nach 60 Min. beenden."
  ];
  const result={day,exercises,notes,minutes,level,light};
  circuits2027.set(k,result);
  return result;
}
const seasonEl=id=>document.getElementById(id);
function renderSeasonStrength(open){
  const modern=(open?.sourceDate||todayKey())>="2027";
  seasonEl("page-strength").classList.toggle("modern",modern);
  showStrengthGoal(todayKey());
  showRecords("strengthRecord",strengthBests(state));
  const count=Number(totals().pushups)+Number(state.todayPushups||0);
  milestone("pushMilestone","Liegestütze insgesamt",count,1000,n=>n.toLocaleString("de-DE"),"Liegestütze");
  if(modern&&!open){
    seasonEl("todayProgram").textContent=isPlanPaused()?"Plan pausiert":"Heute ist kein Krafttraining mehr offen. Frühere Einheiten findest du in der Historie.";
    seasonEl("restPanel").hidden=true;
    document.querySelector("#page-strength .actions").hidden=!(state.todayPushups||state.todayPlank);
  }
}
function clockText(sec){
  const t=Math.round(sec);
  return Math.floor(t/60)+":"+String(t%60).padStart(2,"0");
}
function describeStep(s){
  const label={easy:"Locker",work:"Tempo",warmup:"Einlaufen",cooldown:"Auslaufen",test:"Test",race:"Wettkampf",recovery:"Traben"};
  return (label[s.kind]||"Laufen")+" · "+formatRunKm(s.km)+(s.paceMin?" · "+clockText(s.paceMin)+"–"+clockText(s.paceMax)+" min/km":s.hrMin?" · "+s.hrMin+"–"+s.hrMax+" bpm":"");
}
function updateSteps(){
  if(typeof CustomEvent==="function"&&document.dispatchEvent)document.dispatchEvent(new CustomEvent("superpaul-export"));
  const target=effectiveRunEntries().find(s=>s.id===seasonEl("exportRun").value);
  seasonEl("stepsPreview").textContent=target?.steps.map(describeStep).join("\n")||"Kein Lauf verfügbar";
}
function renderSeasonRunning({open,due,selected,next}){
  for(const id of ["exportRun","runChoice"]){
    const select=seasonEl(id),prior=select.value;
    const manual=id==="runChoice";
    const list=effectiveRunEntries().filter(s=>!manual||(s.scheduledDate<=todayKey()&&!state.runDone[s.id]?.garminId&&!state.runDone[s.id]?.durationSeconds));
    select.replaceChildren(...list.map(s=>new Option(formatRunShortDate(s.scheduledDate)+" · "+s.title+" · "+formatRunKm(s.km),s.id)));
    const best=manual?[selected?.id,prior,next?.id,list.at(-1)?.id].find(v=>list.some(s=>s.id===v)):
      (list.find(s=>s.id===prior)||list.find(s=>s.scheduledDate>=todayKey()&&!state.runDone[s.id]?.done)||list.at(-1))?.id;
    if(best)select.value=best;
    if(manual){
      select.add(new Option("Freier Lauf · heute","free"));
      if(!best||(!selected&&list[list.length-1]?.scheduledDate!==todayKey()))select.value="free";
    }
  }
  updateSteps();
  renderRecentAnalysis();
}
function milestone(id,label,count,step,format,unit){
  const goal=(Math.floor(count/step)+1)*step,remaining=goal-count;
  const box=seasonEl(id);
  box.innerHTML='<small>'+label+'</small><strong>'+format(count)+'</strong>'+
    '<progress aria-label="Fortschritt zum nächsten Ziel" value="'+(count%step)+'" max="'+step+'"></progress>'+
    '<span>Noch '+format(remaining)+' bis '+format(goal)+' '+unit+'</span>';
}
function durationLabel(sec){
  const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;
  return [h?h+" h":"",m?m+" min":"",s||!sec?s+" s":""].filter(Boolean).join(" ");
}
function renderRecentAnalysis(){
  const box=seasonEl("recentAnalysis"),history=seasonEl("runHistoryMetrics");
  history.replaceChildren();
  const done=Object.entries(state.runDone||{});
  const runs=Object.values(state.garminRuns||{}).map(a=>({activity:a,date:a.date,km:a.distanceKm,time:a.durationSeconds,hr:a.avgHr,id:done.find(([,d])=>d.garminId===a.id)?.[0],source:"Garmin"}));
  for(const d of state.freeRuns||[])runs.push({recorded:d.recorded,date:d.completedDate,km:d.km,time:d.durationSeconds,source:"Manuell"});
  for(const [id,d] of done)if(!d.garminId&&d.durationSeconds)runs.push({id,recorded:d.recorded,date:d.completedDate,km:d.km,time:d.durationSeconds,source:"Manuell"});
  const seconds=runs.reduce((total,r)=>total+(Number.isFinite(r.time)&&r.time>0?Math.round(r.time):0),0);
  milestone("timeMilestone","Gesamte erfasste Laufzeit",seconds,36000,durationLabel,"");
  const data=runs.filter(a=>a.date&&a.km>0&&a.time>0).reverse().sort((a,b)=>b.date.localeCompare(a.date)||
    (b.recorded||0)-(a.recorded||0)||String(b.activity?.id||"").localeCompare(String(a.activity?.id||""),"en",{numeric:true}));
  showRecords("runningRecord",runningBests(runs,window.loadedRunBest?.()));
  box.replaceChildren();
  if(!data.length){box.textContent="Für den Vergleich einen Lauf mit Distanz und Timerzeit erfassen.";return;}
  const plan=a=>RUN_SESSIONS.find(s=>s.id===a.id);
  const a=data[0],p=plan(a),pace=a.time/a.km;
  const line=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;box.append(el);};
  line("strong",fmtDateDE(a.date)+" · "+(p?.title||"Lauf")+" · "+a.source);
  line("p",a.km.toLocaleString("de-DE",{maximumFractionDigits:2})+" km · "+clockText(a.time)+" min · "+clockText(pace)+" min/km"+(a.hr?" · Ø "+Math.round(a.hr)+" bpm":""));
  if(p){
    line("p","Plan: "+formatRunKm(p.km)+" · "+Math.round(a.km/p.km*100)+" % der Strecke. "+(p.steps.length>1?"Die Gesamtpace enthält auch lockere Abschnitte. Nur zugeordnete FIT-Runden erlauben den Tempovergleich.":""));
    if(p.steps.length===1&&p.steps[0].hrMin&&a.hr){
      const s=p.steps[0];
      line("p","Ø Puls "+(a.hr<s.hrMin?"unter":a.hr>s.hrMax?"über":"in")+" der Zielzone ("+s.hrMin+"–"+s.hrMax+" bpm).");
    }
    const prev=data.slice(1).find(b=>plan(b)?.kind===p.kind&&plan(b)?.benchmark===p.benchmark&&p.steps.length===1&&plan(b).steps.length===1&&Math.abs(b.km/a.km-1)<=.15);
    if(prev){
      const diff=Math.round(pace-prev.time/prev.km);
      line("p","Gegenüber "+fmtDateDE(prev.date)+" (ähnliche Distanz): "+(diff?Math.abs(diff)+" s/km "+(diff<0?"schneller":"langsamer"):"gleiche Pace")+(a.hr&&prev.hr?" · Puls Δ "+Math.round(a.hr-prev.hr)+" bpm":""));
    }
  }
  if(a.activity&&window.latestGarminFeedback){
    const advice=window.latestGarminFeedback(a.activity,a.id);
    if(advice)line("p",advice);
  }
  const table=document.createElement("table");
  table.className="pace-table";
  table.innerHTML='<caption>Distanz und Pace</caption><thead><tr><th scope="col">Lauftag</th><th scope="col">Distanz</th><th scope="col">Pace</th></tr></thead>';
  const rows=table.createTBody();
  for(const b of data.slice(0,8)){
    const row=rows.insertRow();
    const day=new Date(b.date+"T12:00:00");
    const values=[
      [day.toLocaleDateString("de-DE",{weekday:"long"}), day.toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit",year:"numeric"})],
      [Number(b.km).toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})+" km",b.source],
      [clockText(b.time/b.km),"min/km"]
    ];
    for(const [main,note] of values){
      const cell=row.insertCell(),small=document.createElement("small");
      cell.textContent=main;small.textContent=note;cell.append(small);
    }
  }
  history.append(table);
}
function submitRun(e){
  e.preventDefault();
  const id=seasonEl("runChoice").value,km=Number(seasonEl("runKm").value),raw=seasonEl("runTime").value.trim();
  if(!/^(?:\d{1,2}:[0-5]\d|\d{1,3}):[0-5]\d$/.test(raw))return alert("Bitte Zeit als mm:ss oder h:mm:ss eingeben.");
  const durationSeconds=raw.split(":").reduce((n,x)=>60*n+Number(x),0);
  const target=effectiveRunEntries().find(s=>s.id===id&&s.scheduledDate<=todayKey());
  if((!target&&id!=="free")||state.runDone[id]?.garminId||state.runDone[id]?.durationSeconds||!durationSeconds||!(km>0))return alert("Bitte Lauf und Werte prüfen.");
  if(id==="free"){
    (state.freeRuns??=[]).push({completedDate:todayKey(),recorded:Date.now(),km,durationSeconds});
  }else{
    state.runDone[id]={...state.runDone[id],done:true,completedDate:state.runDone[id]?.completedDate||todayKey(),recorded:Date.now(),km,durationSeconds};
    state.activeRunSessionId=id;
  }
  e.target.reset();save();render();if(window.spPages)window.spPages.finish("recentAnalysis");else seasonEl("recentAnalysis").scrollIntoView({block:"center"});
}

// FIT protocol, little endian. Fields are [number, width, base type].
function workoutBytes(run){
  const data=[];
  const le=(n,size)=>Array.from({length:size},(_,i)=>(n>>>(8*i))&255);
  function definition(id,global,fields){
    data.push(64|id,0,0,...le(global,2),fields.length,...fields.flat());
    return values=>{
      data.push(id);
      fields.forEach(([,size,t],i)=>{
        if(t===7){
          const bytes=Array.from(new TextEncoder().encode(values[i])).slice(0,size-1);
          data.push(...bytes,...Array(size-bytes.length).fill(0));
        }else data.push(...le(values[i],size));
      });
    };
  }
  const u16=132,u32=134;
  definition(0,0,[[0,1,0],[1,2,u16],[2,2,u16],[3,4,140],[4,4,u32]])([5,255,1,Number(run.scheduledDate.replaceAll("-","")),Math.floor(Date.now()/1000)-631065600]);
  definition(1,26,[[4,1,0],[6,2,u16],[8,32,7]])([1,run.steps.length,"SP "+run.scheduledDate.slice(5)+" "+(run.race?"Schliersee":run.benchmark?"5K Test":run.kind)]);
  const step=definition(2,27,[[254,2,u16],[0,16,7],[1,1,0],[2,4,u32],[3,1,0],[4,4,u32],[5,4,u32],[6,4,u32],[7,1,0]]);
  run.steps.forEach((s,i)=>{
    const target=s.hrMin?1:s.paceMin?0:2;
    const low=s.hrMin?100+s.hrMin:s.paceMax?Math.round(1e6/s.paceMax):0;
    const high=s.hrMax?100+s.hrMax:s.paceMin?Math.round(1e6/s.paceMin):0;
    if(!(s.km>0))throw Error("Fehlende Abschnittslänge");
    step([i,describeStep(s).split(" · ")[0],1,Math.round(s.km*100000),target,0,low,high,({warmup:2,cooldown:3,recovery:4})[s.kind]||0]);
  });
  const bytes=[12,16,...le(2100,2),...le(data.length,4),46,70,73,84,...data];
  let crc=0;
  for(const b of bytes){
    crc^=b;
    for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xa001:0);
  }
  return new Uint8Array([...bytes,...le(crc,2)]);
}
function exportWorkout(){
  const run=effectiveRunEntries().find(s=>s.id===seasonEl("exportRun").value);
  if(!run)return;
  const a=document.createElement("a");
  a.download="SP-"+run.scheduledDate+".fit";
  a.href=URL.createObjectURL(new Blob([workoutBytes(run)],{type:"application/octet-stream"}));
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
seasonEl("manualRun").onsubmit=submitRun;
seasonEl("exportRun").onchange=updateSteps;
seasonEl("exportFit").onclick=exportWorkout;
