const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const els=new Map(),storage=new Map();
function el(id){
 if(!els.has(id))els.set(id,{id,dataset:{},style:{},classList:{toggle(){},add(){},remove(){}},
  addEventListener(name,fn){this[name]=fn},setAttribute(){},querySelector:el,querySelectorAll:()=>[],closest:el,
  showModal(){this.open=true},close(){this.open=false},replaceChildren(){},append(){},add(){}});
 return els.get(id);
}
const quick=[el("today"),el("tomorrow")];
const document={getElementById:el,querySelector:el,querySelectorAll:q=>q==="[data-quick-date]"?quick:[],addEventListener(){},createElement:el,documentElement:el("html")};
const ctx=vm.createContext({el,quick,document,window:{addEventListener(){}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},navigator:{},assert,console,Option:class{},setTimeout(){},setInterval(){}});
for(const f of ["personal.js","season.js","app.js"]){
 const src=fs.readFileSync(f,"utf8");
 vm.runInContext(f==="app.js"?src.slice(0,src.indexOf("function bootstrapCoachApp")):src,ctx,{filename:f});
}
ctx.confirm=()=>true;
ctx.alert=msg=>{throw Error(msg)};
ctx.storage=storage;
document.createElement=tag=>({
 tag,setAttribute(){},children:[],dataset:{},append(...nodes){this.children.push(...nodes)},prepend(node){this.children.unshift(node)},
 querySelector:el,querySelectorAll:()=>[]
});
const box=el("previewContent");
box.replaceChildren=()=>box.children=[];
box.append=node=>box.children.push(node);
ctx.box=box;
vm.runInContext(`
const today="2027-01-04";
todayKey=()=>today;
state=initialTrainingState();ensurePlanControl();
queueDailyBackup=()=>{};renderBackupSummary=()=>{};render=renderCalendar;
let active=null;setActivePage=name=>active=name;
window.spPages={open:host=>assert.equal(host.id,"workoutPreview")};
const pristine=JSON.stringify(state);
function preview(type,key){
  const before=JSON.stringify(state);
  calendarSelectedDate=previewSession(type,key).date;
  renderCalendar();
  assert.ok(el("#calendarDayDetails").innerHTML.includes('data-workout-key="'+key+'"'));
  openCalendarWorkout({dataset:{workoutKey:key,calendarOpen:type==="run"?"running":"strength"}});
  assert.equal(JSON.stringify(state),before);
  return box.children.at(-1);
}
const future="2027-02-03",past="2027-01-01";
const button=preview("strength",future);
assert.equal(button.textContent,"Auf heute verschieben");
const markup=box.children.find(el=>el.innerHTML?.includes("exercise-battery-card")).innerHTML;
for(const ex of circuit(future).exercises){
  assert.ok(markup.includes(ex.name)&&markup.includes(ex.prescription)&&markup.includes("/"+ex.sets+" Sätze"));
}
assert.equal(preview("strength",past).textContent,"Auf heute verschieben");
const run=RUN_SESSIONS.find(x=>x.date==="2027-01-07");
assert.equal(preview("run",run.id).textContent,"Auf heute verschieben");
const detail=box.children.find(x=>x.className==="run-session-card");
assert.ok(detail.innerHTML.includes(run.title));
assert.equal(detail.children[0].children.length,run.steps.length);
assert.ok(box.children.some(x=>x.innerHTML?.includes("stretch-photo-item")));
assert.equal(preview("run",RUN_SESSIONS.at(-1).id).tag,"p");
assert.equal(storage.size,0);
confirm=()=>false;
preview("run",run.id).onclick();
assert.equal(JSON.stringify(state),pristine);
confirm=()=>true;
preview("run",run.id).onclick();
assert.equal(active,"running");
assert.equal(state.activeRunSessionId,run.id);
assert.equal(state.sessionActions["strength:"+today].status,"cancelled");
assert.equal(reminderCalendar().split(":")[1][0],"2");
state=initialTrainingState();ensurePlanControl();load();
assert.equal(effectiveRunEntries().find(x=>x.id===run.id).scheduledDate,today);
assert.ok(!calendarEvents().some(e=>e.date===run.date&&e.sessionKey===run.id));
state=initialTrainingState();ensurePlanControl();
state.sessionActions["run:"+run.id]={status:"moved",newDate:today};
preview("strength",past).onclick();
assert.equal(active,"strength");
assert.equal(openWorkout().sourceDate,past);
assert.equal(state.sessionActions["run:"+run.id].status,"cancelled");
assert.equal(state.sessionActions["strength:"+today].replacedBy,past);
assert.equal(calendarEvents().filter(e=>e.date===today).length,1);
assert.equal(reminderCalendar().split(":")[1][0],"1");
state=initialTrainingState();ensurePlanControl();
state.activeStrengthSessionDate=today;state.todayPushups=30;
assert.equal(preview("strength",future).tag,"p");
preview("run",run.id).onclick();
assert.equal(state.todayPushups,30);
assert.equal(reminderCalendar().split(":")[1][0],"3");
state=initialTrainingState();ensurePlanControl();
state.runDone[run.id]={done:true,completedDate:run.date};
assert.equal(preview("run",run.id).tag,"p");
state.records.push({type:"knee",kneeDate:past,kneeSessionCompleted:true,date:past},{targetDate:past,date:past,completedWorkout:true,pushups:100});
assert.equal(preview("strength",past).tag,"p");
`,ctx);
console.log("Calendar previews, active training, confirmation, conflicts and history passed");
vm.runInContext(`
state=initialTrainingState();ensurePlanControl();
const initial=JSON.stringify(state);
for(const day of strengthYear()){
 prepareWorkoutPreview("strength",day.date);
 const list=box.children.find(el=>el.innerHTML?.includes("exercise-battery-card"));
 assert.equal(list.innerHTML.match(/class="exercise-battery-card/g).length,circuit(day.date).exercises.length);
}
for(const r of RUN_SESSIONS){
 prepareWorkoutPreview("run",r.id);
 assert.ok(box.children.find(el=>el.className==="run-session-card").innerHTML.includes("run-feature-card"));
}
assert.equal(JSON.stringify(state),initial);
`,ctx);
console.log("157 strength and 72 running previews generated without state changes");
