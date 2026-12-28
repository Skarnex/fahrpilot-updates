const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs');
const html=JSON.parse(fs.readFileSync(__dirname+'/../release-source/FahrNext41.fpupdate.json','utf8')).html;
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const els=new Map();
const el=()=>({innerHTML:'',textContent:'',value:'',classList:{add(){},remove(){},toggle(){}},querySelector(){return null},querySelectorAll(){return []},setAttribute(){},addEventListener(){},remove(){},close(){},style:{}});
const doc={getElementById(id){if(!els.has(id))els.set(id,el());return els.get(id)},querySelectorAll(){return []},querySelector(){return null},documentElement:el(),body:{appendChild(){}},addEventListener(){},createElement:el};
const modules=['GW','B','A','AM','BE','E','F'];
const ctx={console,BUILTIN:[815,816,464,465].map(n=>['Testfrage '+n,['Test A','Test B'],[0],'GW','Vorrang – Vorrang',null,'https://www.f-online.app/at/fragenkatalog/frage/'+n+'/']),FN_EXAM_IDS:{815:'GW',816:'GW',464:'GW',465:'GW'},FN_TOPICS:{},FN_MODULES:Object.fromEntries(modules.map(m=>[m,{count:m==='GW'?4:0,installed:m==='GW',bytes:0}])),document:doc,localStorage:{getItem(){return null},setItem(){}},scrollTo(){},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},confirm(){return true}};
ctx.window=ctx;ctx.parent={document:doc,FahrNextModules:{selection:()=>['GW'],requestedSelection:()=>['GW'],needsSelection:()=>false,currentLanguage:()=>'de',accessStatus:()=>({configured:true})},FahrPilotUpdates:{version:'4.1.6',info:()=>({version:'4.1.6'}),ready(){}}};ctx.assert=assert;
vm.createContext(ctx);
vm.runInContext(js,ctx);
vm.runInContext(String.raw`
// Synthetic question texts and topics assigned to already published ID/point
// metadata. No original questions/answers or media in this test fixture.
const validPairs=[1,3,5].map((w,j)=>GROUP_IDS.filter(g=>g.length===2&&EXAM_POINTS[g[0]]===w&&EXAM_POINTS[g[1]]===j+1).slice(0,34));
assert.ok(validPairs.every(g=>g.length===34));
Q.splice(0,Q.length);GROUPS.splice(0,GROUPS.length);indexById.clear();previousInGroup.clear();
for(let k=0;k<TOPICS.GW.length;k++)for(let w=0;w<3;w++)for(let n=0;n<2;n++){
 const ids=validPairs[w][2*k+n],g=[];
 for(const id of ids){
  const i=Q.length;
  Q.push(["Synthetic "+id,["Synthetic A","Synthetic B"],[0],"GW",TOPICS.GW[k],null,"https://www.f-online.app/at/fragenkatalog/frage/"+id+"/"]);
  indexById.set(String(id),i);g.push(i);
 }
 GROUPS.push(g);previousInGroup.set(g[1],g[0]);
}
assert.equal(EXAM_POINTS[1196],1);assert.equal(EXAM_POINTS[1197],1);
const distinct=new Set(),variants=new Set(),signOrders=new Set();
for(let n=0;n<300;n++){
 const groups=pickGWGroups(),rows=groups.flat();
 assert.equal(groups.length,20);assert.equal(rows.length,40);assert.equal(new Set(rows).size,40);
 assert.equal(rows.reduce((sum,i)=>sum+questionPoints(i),0),88);
 assert.equal(groups.filter(g=>questionPoints(g[0])===1).length,9);
 assert.equal(groups.filter(g=>questionPoints(g[0])===3).length,6);
 assert.equal(groups.filter(g=>questionPoints(g[0])===5).length,5);
 assert.ok(groups.every(g=>g.length===2&&isFollow(g,1)&&Q[g[0]][4]===Q[g[1]][4]));
 const quotas=TOPICS.GW.map(t=>groups.filter(g=>Q[g[0]][4]===t).length);
 assert.ok(quotas.slice(0,4).every(v=>v===0||v===1));
 assert.equal(quotas.slice(0,4).reduce((a,b)=>a+b,0),3);
 assert.ok(quotas.slice(4).every((v,k)=>v===([4,7,12,15].includes(k+4)?2:1)));
 assert.equal(quotas.filter(v=>v===2).length,4);
 const order=groups.map(g=>TOPICS.GW.indexOf(Q[g[0]][4]));
 assert.ok(order.slice(0,3).every(k=>k>=0&&k<4));
 assert.ok(order.slice(3).every((k,j)=>k>=4&&(j===0||k>=order[j+2])));
 signOrders.add(order.slice(0,3).join(","));
 variants.add(quotas.join(","));distinct.add(rows.join(","));
}
assert.equal(variants.size,4);assert.ok(distinct.size>200);assert.ok(signOrders.size>4);
assert.equal(examReady(),true);assert.equal(examPlan().length,40);
assert.equal(pct(63,88),71);assert.equal(pct(83,90),92);assert.equal(pct(70,88),79);assert.equal(pct(71,88),80);
assert.equal(pctLabel(63,88),"71 %");assert.equal(readinessPercent(79.99),"79 %");
const r=scoreModule([{mod:"GW",status:"correct",maxPoints:3},{mod:"GW",status:"wrong",maxPoints:1}],"GW");
assert.equal(r.pass,false);
const stats=compactExamResult({m:"GW",earnedPoints:63,maxPoints:88,n:40,correct:30,skipped:2,pass:false,complete:true});
assert.ok(stats.includes("71/100 % · 80 % Ziel verfehlt"));
const all=GROUPS.slice();GROUPS.splice(0,GROUPS.length,...all.filter(g=>questionPoints(g[0])===1));
assert.equal(pickGWGroups().length,0);assert.equal(examReady(),false);
`,ctx);
console.log("PASS: 300 synthetic GW plans: 40 distinct questions, 88 points, 9/6/5 difficulty distribution, fixed topic quotas, 3 of 4 sign subtopics, floor percentages, safe failure.");
