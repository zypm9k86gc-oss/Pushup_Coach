const assert=require("node:assert/strict"),fs=require("fs"),vm=require("vm"),{webcrypto:crypto}=require("node:crypto");
const cloud=fs.readFileSync("cloud.js","utf8");
const doc={importBadge:{dataset:{},setAttribute(){}},syncBadge:{dataset:{},setAttribute(){}},sendGarmin:{},sendStatus:{dataset:{}},exportRun:{value:"run-w06-easy"},queueWindow:{},refreshMac:{},macReason:{},macStats:{}};
const run={id:doc.exportRun.value,title:"Zone 2",scheduledDate:"2026-12-30"};
let rows=[],saved={},owner="abc";
const table={async select(){return {data:rows}},async upsert(items){rows=items;return {}}};
const ctx=vm.createContext({el:id=>doc[id],garminMeta:()=>({}),garminBusy:false,document:{addEventListener(){}},session:{user:{id:owner}},
 window:{addEventListener(){}},localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v},crypto,
 state:{runDone:{}},navigator:{onLine:false},todayKey:()=>"2026-12-28",isPlanPaused:()=>false,formatRunShortDate:x=>x,addDateKey:()=>"2027-02-21",
 effectiveRunEntries:()=>[run],client:{from:()=>table},fmtDateDE:v=>v,confirm:()=>true,meta:()=>({owner,revision:1,hash:"test"}),
 recovering:false,decision:null,digest:async()=>"test",backupLoadOK:true,assertAccount(){},schedule(){},armCheck(){}});
vm.runInContext(cloud.slice(cloud.indexOf("const macReasons"),cloud.indexOf("let garminBusy")),ctx);
(async()=>{
 ctx.exportSelection();assert.equal(doc.syncBadge.dataset.phase,"error");
 ctx.queueMac("window");ctx.queueMac("window");
 assert.equal(doc.syncBadge.dataset.phase,"pending");
 assert.match(doc.sendStatus.textContent,/Ausstehend seit/);
 assert.match(doc.macReason.textContent,/offline/);
 ctx.navigator.onLine=true;
 await ctx.refreshMac(true);assert.equal(rows.length,1);
 assert.match(doc.macReason.textContent,/Rückmeldung/);
 const report={scope:"report",payload:{checked:new Date().toISOString(),days:{[run.id]:run.scheduledDate},last:new Date().toISOString()}};
 rows.push(report);await ctx.refreshMac(true);
 assert.match(doc.macReason.textContent,/möglicherweise offline/);
 rows=[report];await ctx.refreshMac(true);
 assert.equal(doc.sendStatus.textContent,"Synchronisiert");
 assert.equal(doc.syncBadge.dataset.phase,"ready");
 ctx.garminBusy=true;ctx.renderConnection();assert.equal(doc.syncBadge.dataset.phase,"ready");assert.equal(doc.importBadge.dataset.phase,"pending");
 ctx.garminBusy=false;ctx.garminMeta=()=>({failed:true,lastAttempt:1});ctx.renderConnection();
 assert.equal(doc.syncBadge.dataset.phase,"ready");assert.equal(doc.importBadge.dataset.phase,"warning");
 ctx.garminMeta=()=>({lastSuccess:"2026-12-28"});ctx.renderConnection();assert.equal(doc.importBadge.dataset.phase,"ready");
 ctx.garminMeta=()=>({failed:false});ctx.renderConnection();assert.equal(doc.syncBadge.dataset.phase,"ready");
 run.scheduledDate="2027-01-03";ctx.exportSelection();assert.match(doc.sendStatus.textContent,/Ausstehend/);
 assert.equal(doc.syncBadge.dataset.phase,"pending");
 report.payload.reason="login";await ctx.refreshMac(true);assert.match(doc.macReason.textContent,/Anmeldung/);
 assert.equal(doc.syncBadge.dataset.phase,"error");
 console.log("Mac queue, offline, refresh, automatic changes and errors passed");
})().catch(err=>{console.error(err);process.exitCode=1});
