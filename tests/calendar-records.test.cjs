const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const els=new Map();
function el(id){
 if(!els.has(id))els.set(id,{id,innerHTML:"",dataset:{},style:{},classList:{toggle(){},add(){},remove(){}},addEventListener(){},setAttribute(){},querySelector:el,querySelectorAll:()=>[],closest:el,replaceChildren(...nodes){this.children=nodes},append(...nodes){this.children=nodes},add(){}});
 return els.get(id);
}
const document={getElementById:el,querySelector:el,querySelectorAll:()=>[],addEventListener(){},createElement:tag=>({...el(tag),dataset:{}}),documentElement:el('html')};
const ctx=vm.createContext({document,window:{addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},navigator:{},assert,console,Option:class{},setTimeout(){},setInterval(){}});
for(const f of ["personal.js","season.js","app.js"]){
 const src=fs.readFileSync(f,"utf8");
 vm.runInContext(f==="app.js"?src.slice(0,src.indexOf("function bootstrapCoachApp")):src,ctx,{filename:f});
}
vm.runInContext(`
todayKey=()=>"2026-12-28";
calendarMonthKey="2026-12";calendarSelectedDate=todayKey();
state.sessionActions={
 "strength:2026-12-28":{status:"cancelled",reason:"Pause"},
 "strength:2026-12-30":{status:"moved",newDate:"2026-12-31"},
 "strength:2026-12-31":{status:"cancelled",replacedBy:"2026-12-30"},
 "run:run-w06-easy":{status:"cancelled",reason:"Pause"}
};
renderCalendar();
const grid=()=>document.querySelector("#calendarGrid").innerHTML;
const next=()=>document.querySelector("#calendarNextSessions").innerHTML;
assert.equal(grid().match(/data-calendar-date=/g).length,42);
assert.equal(next().match(/calendar-next-row/g).length,7);
assert.ok(!next().includes("abgesagt"));
assert.ok(document.querySelector("#calendarChangesList").children.some(row=>row.children.some(btn=>btn.dataset.sessionKey==="2026-12-28"&&btn.dataset.sessionAction==="undo")));
const events=calendarEvents();
assert.ok(!events.some(x=>x.undoKey));
assert.ok(!events.some(x=>["2026-12-28","2026-12-29","2026-12-30"].includes(x.date)));
assert.equal(events.filter(x=>x.date==="2026-12-31").length,2);
assert.ok(!events.some(x=>x.date==="2027-01-02"));
assert.equal(sessionMoveProblem("strength","2027-01-01","2027-01-02"),"");
assert.equal(sessionMoveProblem("run","run-w06-long","2027-01-02"),"");
assert.match(sessionMoveProblem("run","run-w06-long","2027-05-08"),/Wettkampf/);
assert.equal(reminderCalendar().split(":")[1].slice(0,10),"0003102121");
assert.equal(events.filter(x=>x.category==="strength"&&x.date==="2026-12-31"&&x.status==="planned").length,1);
calendarShiftMonth(1);
assert.ok(grid().includes('2027-01-15'));
`,ctx);
console.log("Calendar, cancellations and preview passed");
vm.runInContext(`
const sample={records:[{date:"2026-12-27",pushups:50},{date:"2026-12-28",pushups:20},{type:"knee",date:"2026-12-28",pushups:80}],todayDate:todayKey(),todayPushups:35};
const best=strengthBests(sample);
assert.equal(best[0].value,"55");assert.equal(best[0].fresh,true);
assert.equal(best[1].value,"55");
const actual=runningBests([{date:todayKey(),km:10,time:3000},{date:"2026-12-25",km:5,time:1450}],null);
assert.equal(actual[0].value,"10 km");assert.equal(actual[1].value,"4:50 min/km");
assert.ok(!actual.some(x=>x.label.includes("voller km")));
showRecords("strengthRecord",best);
const recordBox=document.getElementById("strengthRecord");
assert.match(recordBox.innerHTML,/Neuer Bestwert/);
recordBox.onclick();assert.match(recordBox.innerHTML,/Kalenderwoche/);
showStrengthGoal("2026-12-31");
assert.match(document.getElementById("strengthGoal").innerHTML,/356 Liegestütze.*3:00 min Plank/);
showStrengthGoal("2027-01-01");
assert.match(document.getElementById("strengthGoal").innerHTML,/Getting Stronger/);
`,ctx);
const cloud=fs.readFileSync("cloud.js","utf8");
vm.runInContext(fs.readFileSync("coach.js","utf8"),ctx);
vm.runInContext(`
const SuperPaulCoach=window.SuperPaulCoach;
const recentGarminRuns=()=>[{id:"fixture",date:"2027-01-01"}];
let example={series:Array.from({length:201},(_,i)=>[i*3,i*10])};
const cachedDetail=()=>example;
`+cloud.slice(cloud.indexOf("const bestSplits"),cloud.indexOf("function renderGarmin()"))+`
assert.equal(window.loadedRunBest().seconds,300);
example={series:example.series.slice(0,95)};
assert.equal(window.loadedRunBest(),null);
`,ctx);
console.log("Daily totals, rotating records, goal switch and full FIT splits passed");
