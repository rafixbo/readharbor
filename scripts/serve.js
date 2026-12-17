const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
http.createServer((req,res)=>{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(root,p);
if(!f.startsWith(root)||!fs.existsSync(f)){res.writeHead(404);return res.end('Not found');}
res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);}).listen(process.env.PORT||4173,()=>console.log('ReadHarbor demo at http://localhost:'+(process.env.PORT||4173)));
