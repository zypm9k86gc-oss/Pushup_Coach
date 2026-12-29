// Synthetic fixtures: no personal activity data is included.
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const root=process.argv[2]||path.join(__dirname,"..");
const read=name=>fs.readFileSync(path.join(root,name),"utf8");
global.window={};vm.runInThisContext(read("coach.js"));
const C=window.SuperPaulCoach;
const warm={kind:"warmup",km:2,hrMin:98,hrMax:136},work={kind:"work",km:.35,paceMin:320,paceMax:330},rest={kind:"recovery",km:.3,hrMin:98,hrMax:136},cool={kind:"cooldown",km:1,hrMin:98,hrMax:136};
const steps=[warm,...Array.from({length:6},(_,i)=>i===5?[work]:[work,rest]).flat(),cool],target={title:"Test-Intervalle",km:6.6,steps};
let t=0;
function lap(distance,speed,hr,index=null){
 const timer=distance/speed,r={distanceMeters:distance,avgSpeed:speed,timerSeconds:timer,elapsedSeconds:timer,startSeconds:t,avgHr:hr,maxHr:hr+10,intensity:"interval",workoutStepIndex:index};t+=timer;return r;
}
const speeds=[3.05,3.09,3.15,3.20,3.25,3.30],distances=[385,398,403,399,410,285],recoveries=[310,225,210,260,245];
const laps=[lap(1000,2.3,130),lap(1000,2.4,142)];
speeds.forEach((speed,i)=>{laps.push(lap(distances[i],speed,150+i));if(i<5)laps.push(lap(recoveries[i],2.1,145+i));});
laps.push(lap(620,2.25,144));
const total=laps.reduce((n,l)=>n+l.distanceMeters,0),activity={id:"1",date:"2026-12-01",distanceKm:total/1000,durationSeconds:t,paceSeconds:t*1000/total,avgHr:150,maxHr:170};
const detail={laps,series:[]},result=C.analyze(activity,target,detail);
assert.equal(result.detailed.blockSource,"lap-pattern");
assert.deepEqual(result.segments.map(x=>x.lapNumbers),[[3],[5],[7],[9],[11],[13]]);
assert.deepEqual(result.segments.map(x=>x.pace),speeds.map(s=>1000/s));
assert.deepEqual(result.segments.map(x=>x.distance),distances);
assert.deepEqual(result.segments.map(x=>x.avgHr),[150,151,152,153,154,155]);
assert.equal(result.detailed.blocks[0].distance,2000);
assert.equal(result.detailed.blocks[0].pace,(laps[0].timerSeconds+laps[1].timerSeconds)/2);
assert.deepEqual(result.detailed.blocks[0].lapNumbers,[1,2]);
assert.equal(result.detailed.blocks.at(-1).distance,620);
assert.equal(result.detailed.blocks[11].distance,285);
assert.equal(C.sectionDistance(350),"350 m");
assert.equal(C.sectionDistance(404.6),"405 m");
assert.equal(C.lapPace({distanceMeters:400,timerSeconds:128}),320);
assert.equal(C.lapPace({distanceMeters:0,timerSeconds:128}),null);
// Explicit step indexes take precedence, even when the executed pace is slow.
t=0;
const indexedTarget={km:4,steps:[warm,work,rest,work,cool]};
const indexed=[lap(1000,2.3,130,0),lap(1000,2.4,140,0),lap(350,2.5,145,1),lap(300,2.7,155,2),lap(350,2.45,146,3),lap(1000,2.1,142,4)];
const explicit=C.analyze(activity,indexedTarget,{laps:indexed,series:[]});
assert.equal(explicit.detailed.blockSource,"fit-step");
assert.deepEqual(explicit.segments.map(x=>x.lapNumbers),[[3],[5]]);
assert.equal(explicit.segments[0].pace,400);
// Explicit labeled phases, with unknown workout indexes.
const roleNames=["warmup","warmup","active","recovery","active","cooldown"];
const roleLaps=indexed.map((l,i)=>({...l,workoutStepIndex:null,intensity:roleNames[i]}));
assert.equal(C.mapLaps(indexedTarget,{laps:roleLaps}).source,"fit-role");
// Ordinary kilometer splits and an ambiguous partition aren't falsely labelled intervals.
t=0;const kmTarget={km:5,steps:[warm,work,rest,work,cool].map(s=>({...s,km:1}))};
const kmLaps=Array.from({length:5},(_,i)=>lap(1000,i%2?3.4:2.2,140));
assert.equal(C.mapLaps(kmTarget,{laps:kmLaps}).source,"unmatched");
assert.ok(C.analyze(activity,kmTarget,{laps:kmLaps,series:[]}).segments.every(x=>x.pace===null));
t=0;const ambiguous={km:2.5,steps:kmTarget.steps.map(s=>({...s,km:.5}))};
const ambiguousLaps=Array.from({length:6},(_,i)=>lap(500,i%2?3.4:2.2,140));
assert.equal(C.mapLaps(ambiguous,{laps:ambiguousLaps}).source,"unmatched");
// No FIT laps: even a complete distance series is not evidence of actual interval boundaries.
const series=Array.from({length:4001},(_,i)=>[i,i*2,150,2]);
assert.ok(C.analyze(activity,target,{laps:[],series}).segments.every(x=>x.pace===null));
assert.deepEqual(C.analyze(activity,target,{laps,series}).segments.map(x=>x.pace),speeds.map(s=>1000/s));
assert.equal(C.mapLaps(target,{laps:[...laps].reverse()}).source,"unmatched");
assert.equal(C.mapLaps({steps:[{kind:"easy",km:5}]},detail).source,"whole-run");
// Historical timed plans use the same lap references and actual distances.
const timed={historical:true,km:4,timedSteps:indexedTarget.steps.map(s=>({...s,seconds:s.km*300,km:undefined}))};
const timedResult=C.analyze(activity,timed,{laps:indexed,series:[]});
assert.equal(timedResult.segments.length,2);assert.equal(timedResult.segments[0].pace,400);
// Verify coaching report uses the same source, distances and paces as app.
const report=read("coach-report.js");
const reportCtx=vm.createContext({window:{},SuperPaulCoach:C,addDateKey:(date,delta)=>{const d=new Date(date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+delta);return d.toISOString().slice(0,10);},document:{getElementById:()=>null}});
vm.runInContext(report.replace('const el=id=>document.getElementById(id);','window.reportText=reportText;const el=id=>document.getElementById(id);'),reportCtx);
const reportText=reportCtx.window.reportText({today:"2026-12-01",start:"2026-11-25",days:7,activities:[activity],runs:[{activity,target,scheduledDate:activity.date,title:target.title,status:"erledigt",stretch:{count:0,total:1},feedback:{}}],strength:[],benchmarks:[],daysActual:[],details:new Map([[activity.id,detail]]),detailState:"geladen",actions:[],nextRuns:[],nextStrength:[]});
assert.match(reportText,/Intervall 1 \(Runde 3\): Soll 350 m .*Ist 385 m @ 5:28 min\/km/);
assert.match(reportText,/Soll-Abschnitt 12 work \(Runde 13\): Ist 285 m @ 5:03 min\/km/);
assert.ok(!reportText.includes("aus Distanzgrenzen und verstrichener Zeit"));
// Exercise the rendered interval rows, detail panel and original laps with a minimal DOM.
const makeNode=(tag)=>({tag,children:[],querySelector(){return this.children.find(x=>x.className==="coach-body")},append(...items){this.children.push(...items)},setAttribute(){},addEventListener(){}});
const cloud=read("cloud.js"),uiSource=cloud.slice(cloud.indexOf("function plannedSectionText"),cloud.indexOf("function garminAuto"));
const uiContext=vm.createContext({SuperPaulCoach:C,cachedDetail:()=>detail,RUN_SESSIONS:[{id:"test",...target}],state:{runCoachFeedback:{}},node:(tag,text,className)=>Object.assign(makeNode(tag),{textContent:text,className}),detailPlot:()=>null,formatRunKm:n=>n+" km",formatRunClock:n=>C.paceText(n).replace("/km",""),garminDuration:n=>Math.floor(n/60)+":"+String(Math.round(n%60)).padStart(2,"0"),Option:function(text){this.textContent=text},detailBusy:false});
vm.runInContext(uiSource,uiContext);
const dom=vm.runInContext("coachPanel({id:'1',date:'2026-12-01',distanceKm:6.1},['test',{plannedTarget:RUN_SESSIONS[0]}])",uiContext);
function collect(n){return [n.textContent,...(n.children||[]).flatMap(collect)].filter(Boolean).join(" "); }
assert.equal(dom.children.length,1);
dom.prepareView();dom.prepareView();
assert.equal(dom.children.length,2);
const rendered=collect(dom);
assert.match(rendered,/Intervall 1 · Runde 3 Soll: 350 m · 5:20–5:30\/km Ist: 385 m · 5:28\/km/);
assert.match(rendered,/12\. Intervall · Runde 13 Soll: 350 m .*Ist: 285 m · 5:03\/km/);
assert.match(rendered,/13\. 285 m .*Ø Pace 5:03\/km/);

console.log("Interval mapping regression checks passed.");
