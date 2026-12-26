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
const pair=[indexById.get("815"),indexById.get("816")],other=[indexById.get("464"),indexById.get("465")];
function session(list,simulation=true){
 E={list,n:0,ans:list.map(()=>[]),status:Array(list.length).fill(null),t:1800,fin:false,mod:"GW",simulation,step:0};
 if(simulation){E.queue=list.map((_,k)=>k);E.deferredOnce=new Set();}
 return E;
}
function submit(sel=[]){E.ans[E.n]=sel;examAdvance(E,E.n,E.step);}
home();assert.match(A.innerHTML,/Prüfungssimulation/);
let s=session([...pair,...other]);
assert.equal(examActionLabel(s),"Später beantworten");
submit();
assert.equal(s.queue.join(","),"2,3,0,1");assert.equal(s.n,2);
assert.equal(s.status.every(x=>x===null),true);
assert.equal(examHasAnswered(s),false);
submit([0]);assert.equal(s.n,3);
submit([0]);assert.equal(s.n,0);assert.equal(s.deferredOnce.has(0),true);
submit([0]);assert.equal(s.n,1);assert.equal(s.deferredOnce.has(1),false);
submit();assert.equal(s.n,1);
assert.equal(examActionLabel(s),"Leer abgeben");
submit();assert.equal(s.fin,true);
assert.equal(s.status.join(","),"correct,unanswered,correct,correct");
assert.equal(examHistory[0].simulation,true);
assert.equal(examHistory[0].questions.length,4);
assert.match(A.innerHTML,/Neue Simulation/);
const oldExamCount=S.exams;finish();assert.equal(S.exams,oldExamCount);
s=session([...pair,...other]);submit();submit([1]);
assert.equal(s.status[2],"wrong");assert.equal(s.status[3],"skipped");assert.equal(s.n,0);
submit();assert.equal(s.status[0],"unanswered");assert.equal(s.status[1],"skipped");assert.equal(s.fin,true);
s=session([...pair,...other]);submit([0]);submit();
assert.equal(s.queue.join(","),"2,3,1");submit([0]);submit([0]);assert.equal(s.n,1);
submit([0]);assert.equal(s.status.every(x=>x==="correct"),true);assert.equal(s.fin,true);
// All blank questions terminate after each eligible question's second visit.
s=session([...pair,...other]);for(let k=0;k<8&&!s.fin;k++)submit();
assert.equal(s.fin,true);assert.equal(s.status.join(","),"unanswered,skipped,unanswered,skipped");
// Old click handler after a one-question deferral cannot submit the next turn.
s=session([pair[0]]);const stale=s.step;submit();examAdvance(s,0,stale);assert.equal(s.fin,false);
submit([0]);assert.equal(s.fin,true);assert.equal(s.status[0],"correct");
// Timeout credits the currently selected deferred main, leaves follow-up unanswered.
s=session([...pair,...other]);submit();submit([0]);submit([0]);s.ans[s.n]=[0];s.t=0;finish();
assert.equal(s.status.join(","),"correct,unanswered,correct,correct");
// Standard exam still counts an empty main as wrong and auto-skips its follow-up.
s=session([...pair,...other],false);submit();assert.equal(s.status[0],"wrong");assert.equal(s.status[1],"skipped");assert.equal(s.n,2);
submit([0]);submit([0]);assert.equal(s.fin,true);assert.equal(examHistory[0].simulation,false);
assert.match(A.innerHTML,/Neuer Test/);
const markup=compactExamResult({m:"GW",earnedPoints:83,maxPoints:90,n:39,correct:33,skipped:2,pass:true,complete:true});
assert.match(markup,/92,2\/100 % · 80 % Ziel erreicht/);assert.match(markup,/<div>83\/90 Punkte<\/div>/);
assert.match(markup,/<div>33\/39 Fragen richtig<\/div>/);assert.match(markup,/2 Folgefrage/);
assert.equal(compactExamReward({points:83,streak:1}),"+83 Lernpunkte · Serie 1");
assert.doesNotMatch(compactExamResult({m:"AM",earnedPoints:33,maxPoints:40,n:40,correct:33,skipped:0,pass:true,complete:true}),/Punkte/);
S.streak=4;s=session([...pair,...other]);submit();examAbort();assert.equal(S.streak,4);
s=session([...pair,...other]);submit([0]);examAbort();assert.equal(S.streak,0);
`,ctx);
console.log("PASS: simulation deferral of main and follow-ups, second empty, timeout, stale click, history, compact score, normal exam and streak abort.");
