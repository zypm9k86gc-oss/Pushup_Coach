const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const read=f=>fs.readFileSync(f,"utf8");
const ctx=vm.createContext({document:{getElementById:()=>({})},TextEncoder,assert});
const app=read("app.js"),ui=read("interface.js");
vm.runInContext([
 read("season.js"),
 app.slice(app.indexOf("const KNEE_LIBRARY="),app.indexOf("function kneeExercise(")),
 read("photos.js"),
 ui.slice(ui.indexOf("const aliases="),ui.indexOf("function showMove")),
 `
 const ids=new Set(["pushups","plank",...Object.keys(KNEE_LIBRARY)]);
 for(const day of strengthYear())for(const item of circuit(day.date).exercises)ids.add(item.id);
 for(const id of ids){
   assert.ok(moves[id]?.description,id);
   const photos=movementPhotos[aliases[id]||id];
   assert.ok(photos?.length>=2,id);
   for(const [url,source] of photos){
     assert.match(url,/^https:/,id);
     assert.match(source,/^https:/,id);
   }
 }
 `
].join("\n"),ctx);
console.log("Exercise guide coverage passed");
