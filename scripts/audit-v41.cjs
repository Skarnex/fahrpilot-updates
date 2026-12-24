'use strict';
// Conservative release gate. It rejects unexpected capabilities; it is not a
// malware scanner or a substitute for reviewing the source diff.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const CATALOG='5a2bda9225f1df96ede4122c2ba88673daab44ae74e10ed87d305eaf64a0d0f8';
const allowedHosts=new Set(['www.f-online.app','www.fuerboeck.at','www.bos.at','www.ris.bka.gv.at','www.oesterreich.gv.at']);
function audit(raw){
 const fail=reason=>{throw Error('Release-Prüfung: '+reason)};
 if(typeof raw!=='string'||Buffer.byteLength(raw,'utf8')>300*1024)fail('Datei zu groß oder ungültig.');
 let p;try{p=JSON.parse(raw)}catch{fail('Ungültiges JSON.')}
 if(!p||Object.keys(p).sort().join(',')!=='catalogSha256,format,html,minUpdater,version'||p.format!=='fahrnext-web-update-v41'||p.minUpdater!==6||p.catalogSha256!==CATALOG||!/^\d{1,3}\.\d{1,3}(?:\.\d{1,3})?$/.test(p.version)||typeof p.html!=='string'||!/^<!doctype html>/i.test(p.html)||p.html.length<1000)fail('Falsches Format, Version oder Katalog.');
 const h=p.html;
 if(/-----BEGIN [^-]*PRIVATE KEY-----|github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9_]{20,}|\bBUILTIN\s*=/.test(h))fail('Möglicher Schlüssel oder eingebetteter Fragenkatalog.');
 const scripts=[...h.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];
 const scriptStarts=[...h.matchAll(/<script\b/gi)];
 if(scripts.length!==2||scriptStarts.length!==2||scripts[0][1].trim()!=='src="data/questions.js"'||scripts[0][2].trim()||scripts[1][1].trim())fail('Unerwartete Skriptquelle.');
 if(!h.includes('window.parent.FahrNextModules.saveSelection')||!h.includes('window.parent.FahrPilotUpdates.open()')||!h.includes('window.parent.FahrPilotUpdates.ready(window);'))fail('App-Shell-Verbindung fehlt.');
 if(/<\s*(?:iframe|object|embed|form|base)\b|<\s*meta\b[^>]*http-equiv\s*=\s*["']?refresh|javascript\s*:/i.test(h))fail('Unerwartete HTML-Funktion.');
 for(const m of h.matchAll(/https?:\/\/[^\s"'<>&)`]+/gi)){
  let url;try{url=new URL(m[0])}catch{fail('Ungültige Adresse.')}
  if(url.protocol!=='https:'||!allowedHosts.has(url.hostname)||url.username||url.password||url.port)fail('Unbekannte externe Adresse: '+url.hostname);
 }
 const js=scripts[1][2];
 const moduleCalls=[...js.matchAll(/FahrNextModules\.([A-Za-z0-9_]+)/g)];
 if(moduleCalls.some(m=>!['selection','requestedSelection','needsSelection','saveSelection','cleanupStatus','imageUrl','accessStatus','activateInvitation','activationMessage','availableLanguages','installedLanguages','currentLanguage','activateLanguage','removeLanguage'].includes(m[1])))fail('Nicht freigegebene Modul-Schnittstelle.');
 // These APIs are not required by the offline learning app. Native TTS remains
 // permitted; nativePromise may only access the two explicit audio methods.
 if(/\b(?:fetch|eval|Function|XMLHttpRequest|WebSocket|EventSource|Worker|SharedWorker|importScripts|sendBeacon)\s*\(|\bnew\s+(?:Function|XMLHttpRequest|WebSocket|EventSource|Worker|SharedWorker)\b|\bimport\s*\(|\bCapacitorHttp\b|\.\s*(?:postMessage|sendBeacon)\s*\(|document\s*\.\s*cookie|\bindexedDB\b|localStorage\s*\.\s*(?:clear|removeItem)\s*\(/.test(js))fail('Nicht freigegebene Netzwerk-, Speicher- oder Code-Ausführungsfunktion.');
 const bridges=[...js.matchAll(/nativePromise\s*\(\s*([^)]*?)\)/g)];
 if(bridges.some(m=>!/^"FahrPilotAudio"\s*,\s*"(?:speak|stop)"\s*,/.test(m[1])))fail('Nicht freigegebene native Funktion.');
 // Compile but never execute any app code in the signing runner.
 try{new vm.Script(js,{filename:'FahrNext4-release.js'})}catch(e){fail('JavaScript-Syntax: '+e.message)}
 return {version:p.version,bytes:Buffer.byteLength(raw,'utf8')};
}
if(require.main===module){
 const raw=fs.readFileSync(process.argv[2]||path.join(__dirname,'..','release-source/FahrNext41.fpupdate.json'),'utf8');
 const r=audit(raw);console.log('Release geprüft: '+r.version+' ('+r.bytes+' Bytes).');
}
module.exports={audit};
