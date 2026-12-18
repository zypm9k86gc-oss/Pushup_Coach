const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const source = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "cloud.js"),"utf8");
const logic = source.slice(source.indexOf("let garminBusy="),source.indexOf('el("garminSync").addEventListener'));
assert.ok(logic.includes("async function fetchGarmin"));
const makeActivity=(id,date)=>({id,date,name:"Lauf",type:"running",distanceKm:6});
const makeDetail=(laps,points)=>({laps:Array.from({length:laps},()=>({})),series:Array.from({length:points},()=>[0])});
const a=makeActivity("200","2026-12-15"),b=makeActivity("100","2026-11-28"),c=makeActivity("300","2026-12-17");
const original=makeDetail(6,2248),older=makeDetail(7,1832),raceWinner=makeDetail(4,100);
const persistence=new Map();
function makeContext({fail=true,rows=new Map([[a.id,original],[b.id,older]]),activities=[a,b],cache=persistence}={}){
 let listCalls=0,fitCalls=0,dbWrites=0,saveCalls=0,statusText="",allow=true,writeOpts;
 const localStorage={getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v)};
 localStorage.setItem("superPaul.garminAuto.v1","1");
 const state={garminRuns:{[a.id]:a,[b.id]:b},runDone:{}};
 const fakeNode=(tag)=>({tag,children:[],dataset:{},append(...children){this.children.push(...children)},setAttribute(){},addEventListener(){},querySelector(){return {open:false}}});
 const fakeDocument={createElement:fakeNode};
 const elements=new Map();
 const ctx=vm.createContext({console,Map,Date,JSON,AbortSignal,Uint8Array,localStorage,state,document:fakeDocument,navigator:{onLine:true},window:{},session:{user:{id:"owner"}},URL:"https://test.invalid",KEY:"public-test",recovering:false,decision:null,busy:false,backupLoadOK:true,meta:()=>({owner:"owner",revision:1}),assertAccount:id=>assert.equal(id,"owner"),canonical:v=>JSON.stringify(v),save:()=>{saveCalls++},backupDateLabel:s=>s,fmtDateDE:d=>d,formatRunKm:d=>String(d),effectiveRunEntries:()=>[],SuperPaulCoach:{decodeFit:async()=>makeDetail(99,99)},el:id=>{if(!elements.has(id))elements.set(id,{textContent:"",checked:false,disabled:false});return elements.get(id)},client:{auth:{getSession:async()=>({data:{session:{user:{id:"owner"},access_token:"test"}}})},from:()=>({
    select(){return this},eq(k,v){if(k==="activity_id")this.id=v;return this},
    in(k,ids){return Promise.resolve({data:ids.filter(id=>rows.has(id)).map(id=>({activity_id:id,data:rows.get(id)}))})},
    async maybeSingle(){return {data:rows.has(this.id)?{data:rows.get(this.id)}:null}},
    async upsert(row,opts){dbWrites++;writeOpts=opts;if(!rows.has(row.activity_id))rows.set(row.activity_id,raceWinner);else if(!opts.ignoreDuplicates)rows.set(row.activity_id,row.data);return {error:null}}
 })},fetch:async(url,opts)=>{
   const payload=JSON.parse(opts.body);
   if(payload.activityId){fitCalls++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(16)};}
   listCalls++;
   return fail?{ok:false,status:502,json:async()=>({error:"Garmin-Serverfehler beim Tokenabruf (HTTP 500)."})}:{ok:true,json:async()=>({activities})};
 }});
 vm.runInContext(logic+"\nrenderGarmin=()=>{renderGarminLastSuccess()};coachPanel=()=>document.createElement('details');",ctx);
 return {ctx,run:code=>vm.runInContext(code,ctx),stats:()=>({listCalls,fitCalls,dbWrites,saveCalls,writeOpts}),status:()=>elements.get("garminStatus")?.textContent};
}
(async()=>{
 const t=makeContext();
 await t.run("fetchGarmin()");
 assert.match(t.status(),/HTTP 500/);
 assert.equal(t.run("cachedDetail('200').laps.length"),6);
 assert.equal(t.run("cachedDetail('100').series.length"),1832);
 assert.equal(t.run("cachedDetail('200').series.length"),2248);
 assert.equal(t.stats().fitCalls,0);
 assert.equal(t.stats().dbWrites,0);
 assert.match(t.run("garminCard(state.garminRuns['200']).children.map(x=>x.textContent).join(' ')"),/6 originale FIT-Runden · 2.248 Messpunkte/);
 assert.match(t.run("garminCard(state.garminRuns['100']).children.map(x=>x.textContent).join(' ')"),/7 originale FIT-Runden · 1.832 Messpunkte/);
 await t.run("fetchGarmin()");
 assert.match(t.status(),/HTTP 500/);
 assert.equal(t.stats().fitCalls,0);
 const reload=makeContext();
 await reload.run("fetchGarmin(true)");
 assert.equal(reload.stats().listCalls,0);
 assert.match(reload.status(),/HTTP 500/);
 await reload.run("hydrateGarminDetails()");
 assert.equal(reload.run("cachedDetail('200').laps.length"),6);
 const ok=makeContext({fail:false,activities:[a,b,c,c],cache:new Map()});
 await ok.run("fetchGarmin()");
 assert.match(ok.status(),/3 Läufe abgerufen · 1 neu/);
 assert.equal(ok.stats().fitCalls,1);
 assert.equal(ok.stats().dbWrites,1);
 assert.equal(ok.stats().writeOpts.ignoreDuplicates,true);
 assert.equal(ok.run("cachedDetail('300').laps.length"),4);
 assert.equal(ok.run("cachedDetail('200').laps.length"),6);
 assert.ok(ok.run("garminMeta().lastSuccess"));
 await ok.run("fetchGarmin()");
 assert.match(ok.status(),/0 neu oder aktualisiert/);
 assert.equal(ok.stats().dbWrites,1);
 assert.equal(ok.stats().fitCalls,1);
 console.log("Garmin sync regression checks passed: failed token request, per-activity counts, read-only hydration, reload cooldown, successful list sync, duplicate IDs, immutable FIT import and repeated sync.");
})().catch(err=>{console.error(err);process.exitCode=1;});
