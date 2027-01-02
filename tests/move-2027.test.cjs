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
vm.runInContext(`
todayKey=()=>"2027-01-02";
state=initialTrainingState();
queueDailyBackup=()=>{};renderBackupSummary=()=>{};render=renderCalendar;
const date=el("#sessionNewDate"),confirmButton=el("#sessionActionConfirm"),dialog=el("#sessionActionDialog");
const source="2026-12-30";
state.records.push({id:"old",date:source,pushups:20,plank:10});
setKneeSetDone(source,kneePlanFor(source).exercises[0].id,1,true);
openSessionAction("strength",source,"move");
assert.ok(dialog.open);assert.equal(date.value,todayKey());assert.ok(date.min<=date.max);
date.value="";date.input();assert.equal(confirmButton.disabled,true);
quick[0].onclick();assert.equal(confirmButton.disabled,false);
confirmButton.click();
assert.ok(!dialog.open);
assert.equal(calendarSelectedDate,todayKey());assert.equal(calendarMonthKey,"2027-01");
state=initialTrainingState();load();
assert.ok(backupLoadOK);
assert.equal(state.sessionActions["strength:"+source].newDate,todayKey());
assert.ok(!calendarEvents().some(e=>e.date===source&&e.category==="strength"));
assert.equal(calendarEvents().filter(e=>e.date===todayKey()&&e.category==="strength").length,1);
assert.equal(openWorkout().sourceDate,source);assert.equal(openWorkout().progressPush,20);
assert.equal(openWorkout().progressPlank,10);assert.equal(combinedKneeProgress(source).completed,1);
assert.equal(reminderCalendar().split(":")[1][0],"1");
openSessionAction("strength",source,"move");
date.value="2027-01-04";date.change();assert.equal(confirmButton.textContent,"Training ersetzen");confirmButton.click();
assert.equal(state.sessionActions["strength:2027-01-04"].replacedBy,source);
openSessionAction("strength",source,"move");quick[0].onclick();confirmButton.click();
assert.ok(!state.sessionActions["strength:2027-01-04"]);
assert.ok(sessionMoveProblem("strength","2027-01-01",todayKey()));
assert.ok(sessionMoveProblem("strength","2027-01-01","2027-05-08"));
openSessionAction("strength","2027-01-01","move");date.value="2027-01-09";date.input();confirmButton.click();
assert.equal(state.sessionActions["strength:2027-01-01"].newDate,"2027-01-09");
openSessionAction("run","run-w06-easy","move");quick[0].onclick();confirmButton.click();
assert.equal(state.sessionActions["run:run-w06-easy"].newDate,todayKey());
assert.equal(reminderCalendar().split(":")[1][0],"3");
`,ctx);
console.log("Year boundary, quick dates, save/reload, partial progress, replacement, race, Saturday and run passed");
