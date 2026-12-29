// Exercise the real synchronizer against an in-memory revision endpoint.
const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const code=fs.readFileSync("cloud.js","utf8");
const reads=[],events=[];
let revision=4;
const client={from(table){
 assert.equal(table,"training_snapshots");
 return {select(fields){reads.push(fields);return this},eq(k,v){assert.equal(v,"test");return this},order(){return this},limit(){return this},
 async maybeSingle(){return {data:reads.at(-1)==="revision"?{revision}:{revision,data:{todayPushups:12}}}}};
}};
const m={owner:"test",revision},ctx=vm.createContext({
 crypto:require("node:crypto").webcrypto,TextEncoder,client,meta:()=>m,session:{user:{id:"test"}},
 state:{todayPushups:10},navigator:{onLine:true},backupLoadOK:true,decision:null,busy:false,pending:false,recovering:false,
 validTrainingState:()=>true,status(){},ui(){},armCheck(){},renderConnection(){},refreshGarmin(){},
 remember(){events.push("same")},upload(){events.push("push")},adopt(){events.push("pull")},console
});
const part=(start,end)=>code.slice(code.indexOf(start),code.indexOf(end));
vm.runInContext(part("function canonical(","async function getClient(")+part("function assertAccount(","async function remember(")+part("async function run(","function schedule("),ctx);
(async()=>{
 m.hash=await ctx.digest(ctx.state);
 await ctx.run();
 assert.deepEqual(reads,["revision"]);
 ctx.state.todayPushups=11;await ctx.run();
 assert.deepEqual(reads,["revision","revision"]);
 revision++;await ctx.run();
 assert.equal(ctx.decision.remote.data.todayPushups,12);
 assert.deepEqual(reads.slice(-2),["revision","revision,data,created_at"]);
 ctx.decision=null;ctx.state.todayPushups=10;await ctx.run();
 assert.deepEqual(events,["same","push","pull"]);
 ctx.backupLoadOK=false;await ctx.run();
 assert.equal(reads.at(-1),"revision,data,created_at");
 assert.equal(ctx.decision.remote.data.todayPushups,12);
 console.log("Revision probe, changes, conflict and recovery passed");
})().catch(err=>{console.error(err);process.exitCode=1});
