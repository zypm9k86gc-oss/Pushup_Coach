const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
try {
const p=await browser.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true,serviceWorkers:'block'});
p.setDefaultTimeout(6000);
await p.clock.setFixedTime(new Date('2027-01-04T12:00:00Z'));
let errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.route('**/*',r=>{let u=new URL(r.request().url()),path=u.pathname.slice(1)||'index.html';if(u.hostname==="localhost"&&/^([\w-]+\.(js|css)|index.html)$/.test(path)&&fs.existsSync(path))return r.fulfill({path});if(r.request().resourceType()==="image")return r.fulfill({path:'tmp/inspect/6-0.jpg'});return r.abort()});
await p.goto('https://localhost/');
// Run from the project root using Playwright with Chromium. All network calls are intercepted.
const tab=t=>p.click('[data-page-target="'+t+'"]');
const open=id=>p.click('#'+id+'>summary');
const back=async selector=>{
 await p.click('#subBack');
 await p.waitForSelector(selector);
};
await tab("settings");
await open("cloudFold");
await p.fill("#cloudEmail","test@example.com");
await back("#cloudFold>summary");
await open("cloudFold");
assert.equal(await p.inputValue("#cloudEmail"),"test@example.com");
await tab("history");
await open("benchmarkFold");
await open("runBenchmarkFormDetails");
await back("#benchmarkFold>p");
await back("#page-history h1");
await tab("running");
await p.locator("#fold-run-upcoming-card").scrollIntoViewIfNeeded();
const offset=await p.evaluate(()=>scrollY);
await open("fold-run-upcoming-card");
await p.locator("#runningUpcoming summary").first().click();
await p.evaluate(()=>renderRunning());
await p.waitForSelector(".run-upcoming-detail.sp-screen .run-upcoming-expanded");
await back("#runningUpcoming summary");
await back("#page-running h1");
assert(Math.abs(offset-await p.evaluate(()=>scrollY))<2);
await open("toGarmin");
await open("singleExport");
await p.goBack();await p.waitForSelector("#queueWindow");
await p.goForward();await p.waitForSelector("#exportRun");
const c=await p.context().newCDPSession(p);
const touch=(type,x)=>c.send("Input.dispatchTouchEvent",{type,touchPoints:type==="touchEnd"?[]:[{x,y:260}]});
await touch("touchStart",7);await touch("touchMove",48);await touch("touchMove",153);await touch("touchEnd");
await p.waitForSelector("#queueWindow");
assert.deepEqual(errors,[]);
console.log("Mobile navigation, forms, scroll restoration, swipe and nested screens passed");
}finally{await browser.close()}
})()
