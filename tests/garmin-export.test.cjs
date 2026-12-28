const assert=require("node:assert/strict"),fs=require("fs"),vm=require("vm");
const cloud=fs.readFileSync("cloud.js","utf8");
const doc={sendGarmin:{},sendStatus:{},exportRun:{value:"run-w06-easy"}};
let inserts=0,job,callback;
const table={
 select(){return this},eq(){return this},async maybeSingle(){return {data:job}},
 async insert(row){inserts++;job={...row,created_at:new Date().toISOString(),state:"waiting"};return {}}
};
const run={id:doc.exportRun.value,title:"Zone 2",scheduledDate:"2026-12-30"};
const ctx=vm.createContext({el:id=>doc[id],document:{addEventListener(){}},session:{user:{id:"local"}},
 state:{runDone:{}},navigator:{onLine:true},todayKey:()=>"2026-12-28",garminAllowed:()=>true,
 effectiveRunEntries:()=>[run],client:{from:()=>table},fmtDateDE:v=>v,clearTimeout(){},
 setTimeout(fn){callback=fn},confirm:()=>true});
vm.runInContext(cloud.slice(cloud.indexOf("let exportBusy"),cloud.indexOf("let garminBusy")),ctx);
(async()=>{
 await Promise.all([ctx.sendGarmin(),ctx.sendGarmin()]);
 assert.equal(inserts,1);
 assert.equal(job.day,run.scheduledDate);
 job.state="working";await callback();assert.match(doc.sendStatus.textContent,/läuft/);
 job.state="sent";await callback();assert.match(doc.sendStatus.textContent,/eingeplant/);
 run.scheduledDate="2027-01-03";await ctx.sendGarmin();assert.match(doc.sendStatus.textContent,/geändert/);
 assert.equal(inserts,1);
 ctx.state.runDone[run.id]={done:true};ctx.exportSelection();assert(doc.sendGarmin.disabled);
 console.log("Garmin queue, duplicate clicks, dates and status passed");
})().catch(err=>{console.error(err);process.exitCode=1});
