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
function strengthYear(){
  return Array.from({length:365},(_,i)=>({date:new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10),pushups:100,plank:0,sets:"5 × 20 oder 10 × 10 über den Tag"}));
}
function circuit(k){
  const day=new Date(k+"T12:00:00").getDay();
  const week=Math.floor((Date.parse(k)-Date.parse("2027-01-01"))/604800000);
  const light=week%4===3||(k>="2027-05-01"&&k<="2027-05-10");
  const exercise=(id,name,reps,description)=>({id,name,sets:light?2:3,prescription:reps,description});
  const core=[
    exercise("deadbug","Dead Bug","12 je Seite","In Rückenlage Arm und gegenüberliegendes Bein langsam strecken und zurückführen. Rücken am Boden lassen."),
    exercise("curl","Reverse Crunch","15 Wiederholungen","In Rückenlage die gebeugten Knie zur Brust ziehen, Becken leicht anrollen und langsam absenken."),
    exercise("diagonal","Vierfüßler diagonal","12 je Seite","Gegenüberliegenden Arm und Bein ausstrecken, dann Ellenbogen und Knie unter dem Bauch zusammenführen.")
  ];
  const extras=[
    [],
    [exercise("row","Rudern mit Band","15 Wiederholungen","Im Sitzen Band um die Fußmitte legen. Ellenbogen eng am Körper nach hinten ziehen.")],
    [exercise("split","Ausfallschritte rückwärts","10 je Bein","Zurücktreten, beide Knie beugen und über den vorderen Fuß aufrichten. Bei Bedarf abstützen."),exercise("calf","Wadenheben einbeinig","12 je Bein","Mit Halt auf die Zehenspitzen steigen und langsam absenken.")],
    [exercise("pull","Band auseinanderziehen","15 Wiederholungen","Mit fast gestreckten Armen das Band vor der Brust nach außen ziehen, kontrolliert zurück.")],
    [],
    [exercise("step","Step-down","10 je Bein","Auf niedriger Stufe stehen und freie Ferse langsam zum Boden senken. Standknie über dem Fuß führen."),exercise("bridge","Hüftbrücke mit Band","15 Wiederholungen","Band oberhalb der Knie. Hüfte anheben und absenken, Knie leicht nach außen drücken.")],
    [exercise("biceps","Bizepscurls mit Band","12 je Arm","Auf das Band stellen, Ellenbogen am Körper lassen und Hände zur Schulter ziehen.")]
  ];
  const exercises=[core[Math.floor(Date.parse(k)/86400000)%3],...(k>="2027-05-04"&&k<="2027-05-10"?[]:extras[day])];
  return {day,exercises,notes:[light?"Entlastung · leichtes Band wählen.":"Erst bei sauberen Wiederholungen den Bandwiderstand erhöhen.","Liegestütze mit Reserve ausführen, bei Bedarf erhöht. Bei Schmerzen pausieren."]};
}

const seasonEl=id=>document.getElementById(id);
function renderSeasonStrength(open){
  const modern=(open?.sourceDate||todayKey())>="2027";
  seasonEl("page-strength").classList.toggle("modern",modern);
  seasonEl("strengthGoal").innerHTML=modern?
    "<small>Tagesziel · 2027</small><strong>100 Liegestütze</strong>5 × 20 oder 10 × 10 · dynamischer Rumpf":
    "<small>Ziel · 31. Dezember 2026</small><strong>356 Liegestütze</strong>3:00 min Plank · ab Januar täglich 100 Liegestütze und dynamischer Rumpf";
  seasonEl("strengthFit").hidden=!open;
  if(seasonEl("liftReview").dataset.key!==open?.sourceDate)seasonEl("liftReview").replaceChildren();
  if(modern&&!open){
    seasonEl("todayProgram").textContent=isPlanPaused()?"Plan pausiert":"Heute ist keine Einheit mehr offen. Ältere Einheiten findest du in der Historie.";
    seasonEl("restPanel").hidden=true;
    document.querySelector("#page-strength .actions").hidden=true;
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
  const target=effectiveRunEntries().find(s=>s.id===seasonEl("exportRun").value);
  seasonEl("stepsPreview").textContent=target?.steps.map(describeStep).join("\n")||"Kein Lauf verfügbar";
}
function renderSeasonRunning({open,due,selected,next}){
  for(const id of ["exportRun","runChoice"]){
    const select=seasonEl(id),prior=select.value;
    const manual=id==="runChoice";
    const list=effectiveRunEntries().filter(s=>!manual||(s.scheduledDate<=todayKey()&&!state.runDone[s.id]?.garminId&&!state.runDone[s.id]?.durationSeconds));
    select.replaceChildren(...list.map(s=>new Option(formatRunShortDate(s.scheduledDate)+" · "+s.title+" · "+formatRunKm(s.km),s.id)));
    const best=[selected?.id,prior,next?.id,...list.slice(-1).map(s=>s.id)].find(v=>list.some(s=>s.id===v));
    if(best)select.value=best;
    if(manual){
      select.add(new Option("Freier Lauf · heute","free"));
      if(!best||(!selected&&list.at(-1)?.scheduledDate!==todayKey()))select.value="free";
    }
  }
  updateSteps();
  renderRecentAnalysis();
}
function renderRecentAnalysis(){
  const box=seasonEl("recentAnalysis");
  const done=Object.entries(state.runDone||{});
  const runs=Object.values(state.garminRuns||{}).map(a=>({date:a.date,km:a.distanceKm,time:a.durationSeconds,hr:a.avgHr,id:done.find(([,d])=>d.garminId===a.id)?.[0],source:"Garmin"}));
  for(const d of state.freeRuns||[])runs.push({date:d.completedDate,km:d.km,time:d.durationSeconds,source:"Manuell"});
  for(const [id,d] of done)if(!d.garminId&&d.durationSeconds)runs.push({id,date:d.completedDate,km:d.km,time:d.durationSeconds,source:"Manuell"});
  const data=runs.filter(a=>a.km>0&&a.time>0).sort((a,b)=>b.date.localeCompare(a.date));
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
  const history=document.createElement("details");
  history.innerHTML="<summary>Letzte Läufe · Distanz und Pace</summary>";
  for(const b of data.slice(0,8)){
    const row=document.createElement("p");
    row.textContent=fmtDateDE(b.date)+" · "+formatRunKm(b.km)+" · "+clockText(b.time/b.km)+" min/km · "+b.source;
    history.append(row);
  }
  box.append(history);
}
function submitRun(e){
  e.preventDefault();
  const id=seasonEl("runChoice").value,km=Number(seasonEl("runKm").value),raw=seasonEl("runTime").value.trim();
  if(!/^(?:\d{1,2}:[0-5]\d|\d{1,3}):[0-5]\d$/.test(raw))return alert("Bitte Zeit als mm:ss oder h:mm:ss eingeben.");
  const durationSeconds=raw.split(":").reduce((n,x)=>60*n+Number(x),0);
  const target=effectiveRunEntries().find(s=>s.id===id&&s.scheduledDate<=todayKey());
  if((!target&&id!=="free")||state.runDone[id]?.garminId||state.runDone[id]?.durationSeconds||!durationSeconds||!(km>0))return alert("Bitte Lauf und Werte prüfen.");
  if(id==="free"){
    (state.freeRuns??=[]).push({completedDate:todayKey(),km,durationSeconds});
  }else{
    state.runDone[id]={...state.runDone[id],done:true,completedDate:state.runDone[id]?.completedDate||todayKey(),km,durationSeconds};
    state.activeRunSessionId=id;
  }
  e.target.reset();save();render();seasonEl("recentAnalysis").scrollIntoView({block:"center"});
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
async function reviewStrength(e){
  const file=e.target.files[0],key=openWorkout()?.sourceDate,box=seasonEl("liftReview");
  e.target.value="";
  if(!key||!file)return;
  box.dataset.key=key;
  box.textContent="Lese Sätze …";
  try{
    if(file.size>20000000)throw Error();
    const {Decoder,Stream}=await import("https://cdn.jsdelivr.net/npm/@garmin/fitsdk@21.217.0/+esm");
    const decoder=new Decoder(Stream.fromByteArray(new Uint8Array(await file.arrayBuffer())));
    if(!decoder.isFIT()||!decoder.checkIntegrity())throw Error();
    const {messages,errors}=decoder.read();
    if(errors.length)throw Error();
    const sets=(messages.setMesgs||[]).filter(s=>s.setType!=="rest"&&s.setType!==0&&Number.isInteger(s.repetitions)&&s.repetitions>0&&s.repetitions<1000);
    if(!sets.length){box.textContent="Keine Sätze mit Wiederholungen gefunden. Bitte manuell eintragen.";return;}
    if(key!==openWorkout()?.sourceDate)return;
    const ref=String(messages.fileIdMesgs?.[0]?.timeCreated||file.name)+"-"+file.size;
    box.textContent="Nur Liegestütze auswählen · "+fmtDateDE(key);
    const checks=sets.map((s,i)=>{
      const label=document.createElement("label"),c=document.createElement("input");
      c.type="checkbox";label.append(c," Satz "+(i+1)+" · "+String(s.category??"Übung")+" · "+s.repetitions+" Wdh.");box.append(label);return c;
    });
    const button=document.createElement("button");button.textContent="Auswahl übernehmen";
    button.onclick=()=>{
      if(key!==openWorkout()?.sourceDate)return;
      if(state.records.some(r=>r.fitRef===ref))return alert("Diese Datei wurde bereits übernommen.");
      const pushups=sets.reduce((n,s,i)=>n+(checks[i].checked?s.repetitions:0),0);
      if(!pushups||!confirm(pushups+" Liegestütze für "+fmtDateDE(key)+" übernehmen?"))return;
      state.records.push({id:createRecordId(),targetDate:key,date:todayKey(),pushups,plank:0,fitRef:ref});
      box.textContent=pushups+" Liegestütze gespeichert.";save();render();
    };
    box.append(button);
  }catch{box.textContent="Import fehlgeschlagen. Internetverbindung und originale Garmin-FIT-Datei prüfen.";}
}
seasonEl("liftFile").onchange=reviewStrength;
seasonEl("manualRun").onsubmit=submitRun;
seasonEl("exportRun").onchange=updateSteps;
seasonEl("exportFit").onclick=exportWorkout;
