'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {audit}=require('./audit-v31.cjs');
const raw=fs.readFileSync(path.join(__dirname,'..','release-source/FahrNext31.fpupdate.json'),'utf8'),p=JSON.parse(raw);
assert.equal(audit(raw).version,p.version);
for(const patch of [{minUpdater:3},{format:'fahrnext-web-update-v3'},{catalogSha256:'wrong'},{html:p.html.replace('</script></body>','\nconst BUILTIN=[];\n</script></body>')},{html:p.html.replace('</script></body>','\nfetch("https://www.f-online.app/");\n</script></body>')},{html:p.html.replace('</script></body>','\nwindow.parent.FahrNextModules.change("B",true);\n</script></body>')}])assert.throws(()=>audit(JSON.stringify({...p,...patch})));
console.log('FahrNext 3.1 Audit-Selbsttest erfolgreich.');
