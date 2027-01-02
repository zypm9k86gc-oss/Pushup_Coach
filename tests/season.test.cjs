// Run from repository root with node tests/season.test.cjs.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const read=f=>fs.readFileSync(f,"utf8");
const ctx=vm.createContext({document:{getElementById:()=>({})},TextEncoder,assert});
const app=read("app.js");
vm.runInContext(read("season.js")+"\n"+app.slice(0,app.indexOf("const shortRunDate"))+"\n"+app.slice(app.indexOf("function dateKeyFromDate"),app.indexOf("function latestKneeDateOnOrBefore")),ctx);
vm.runInContext(`
assert.equal(RUN_SESSIONS.length,72);
assert.equal(RUN_SESSIONS.filter(x=>x.race).length,1);
assert.equal(RUN_SESSIONS.at(-1).date,"2027-05-08");
assert.deepEqual(RUN_SESSIONS.filter(x=>x.benchmark).map(x=>x.date),RUN_BENCHMARK_DATES);
const year=strengthYear();
assert.equal(year.length,157);
assert.ok(year.every(x=>[1,3,5].includes(new Date(x.date).getUTCDay())));
assert.ok(!RUN_SESSIONS.some(r=>year.some(x=>x.date===r.date)));
assert.deepEqual(RUN_SESSIONS.filter(r=>new Date(r.date).getUTCDay()===6).map(r=>r.date),["2027-05-08"]);
for(const day of year){
  assert.equal(day.pushups,100);
  assert.equal(day.plank,0);
  const items=circuit(day.date).exercises;
  const count=group=>items.filter(x=>x.group===group).length;
  assert.ok([1,2].includes(count("Rumpf")));
  assert.equal(count("Beinkraft"),1);
  assert.ok([3,4].includes(count("Knie")+count("Sprunggelenk")+count("Knie & Sprunggelenk")));
  assert.ok(count("Knie")&&count("Sprunggelenk"));
  assert.equal(new Set(items.map(x=>x.id)).size,items.length);
  assert.ok(items.every(x=>x.reps>0&&x.sets>0));
  const seconds=23*60+items.reduce((sum,e)=>sum+e.work+60*e.sets,0);
  assert.equal(circuit(day.date).minutes,Math.ceil(seconds/60));
  assert.ok(seconds<=3600);
  assert.ok(items[0].sets>=2);
  assert.ok(items.every(x=>x.name&&x.prescription&&x.description));
}
assert.ok(circuit("2027-01-11").exercises[0].reps>circuit("2027-01-04").exercises[0].reps);
assert.ok(circuit("2027-01-25").light&&circuit("2027-05-07").light);
assert.equal(circuit("2027-11-08").level,4);
assert.ok(circuit("2027-11-08").exercises[0].reps>circuit("2027-01-04").exercises[0].reps);
for(const session of RUN_SESSIONS){
  const bytes=workoutBytes({...session,scheduledDate:session.date});
  const view=new DataView(bytes.buffer);
  assert.equal(view.getUint32(4,true),bytes.length-14);
  assert.equal(String.fromCharCode(...bytes.slice(8,12)),".FIT");
  let crc=0;
  const table=[0,0xcc01,0xd801,0x1400,0xf001,0x3c00,0x2800,0xe401,0xa001,0x6c00,0x7800,0xb401,0x5000,0x9c01,0x8801,0x4400];
  for(const byte of bytes){
    crc=(crc>>4)^table[(crc^byte)&15];
    crc=(crc>>4)^table[(crc^(byte>>4))&15];
  }
  assert.equal(crc,0);
  let i=12,steps=0,distance=0;
  const defs={};
  while(i<bytes.length-2){
    const header=bytes[i++],id=header&15;
    if(header&64){
      const global=view.getUint16(i+2,true),count=bytes[i+4];i+=5;
      const fields=[];
      for(let f=0;f<count;f++,i+=3)fields.push([bytes[i],bytes[i+1]]);
      defs[id]={global,fields};
    }else{
      const {global,fields}=defs[id],data={};
      for(const [key,size] of fields){
        if(size<=4)data[key]=size===1?bytes[i]:size===2?view.getUint16(i,true):view.getUint32(i,true);
        i+=size;
      }
      if(global===0)assert.equal(data[0],5);
      if(global===26)assert.equal(data[6],session.steps.length);
      if(global===27){
        assert.equal(data[254],steps++);assert.equal(data[1],1);
        assert.ok(data[6]>=data[5]);
        distance+=data[2];
      }
    }
  }
  assert.equal(i,bytes.length-2);
  assert.equal(steps,session.steps.length);
  assert.equal(distance,Math.round(session.km*100000));
}
`,ctx);
console.log("2027 season and FIT structure checks passed.");
