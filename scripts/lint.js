const {execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');let bad=0;
for(const f of['core.js','app.js','sw.js','electron/main.js','electron/preload.js','scripts/serve.js','scripts/lint.js']){try{execFileSync(process.execPath,['--check',path.join(root,f)]);}catch{console.error('Syntax error:',f);bad++;}}
const secret=/(ghp_[A-Za-z0-9]{20,}|gho_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|sk-[A-Za-z0-9]{32,})/;
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){if(e.name==='.git'||e.name==='node_modules')continue;const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(/\.(js|json|md|html|css|yml)$/.test(e.name)&&secret.test(fs.readFileSync(p,'utf8'))){console.error('Possible secret:',p);bad++;}}})(root);
for(const f of['index.html','styles.css','app.js','core.js','manifest.json','README.md','LICENSE']){if(!fs.existsSync(path.join(root,f))){console.error('Missing',f);bad++;}}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
if(/(href|src)="\//.test(html)){console.error('Absolute asset path breaks GitHub Pages project site');bad++;}
console.log(bad?'Lint FAILED':'Lint OK: syntax, secret scan, required files, relative paths');process.exit(bad?1:0);
