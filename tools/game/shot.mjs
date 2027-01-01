import {createRequire} from 'module';const require=createRequire('/');let pw;try{pw=require('playwright')}catch{pw=(await import('module')).createRequire(import.meta.url)('playwright')}
import http from 'http';import fs from 'fs';fs.mkdirSync('out',{recursive:true});import path from 'path';
const root=new URL('../../docs',import.meta.url).pathname,pages=new URL('../pages',import.meta.url).pathname,mt={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg'};
export const srv=http.createServer((q,s)=>{const f=path.join(root,decodeURI(q.url.split('?')[0]));const g=fs.existsSync(f)?f:path.join(pages,path.basename(f));fs.readFile(g,(e,d)=>{if(e){s.writeHead(404);s.end()}else{s.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});s.end(d)}})});
export async function open(url,w=1100,h=900,extra={}){if(!srv.listening)await new Promise(r=>srv.listen(0,r));
 const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:w,height:h},...extra});const seen=new Map();p.on('console',m=>{const t=m.text();const k=t.replace(/0x\w+/g,'').slice(0,160);seen.set(k,(seen.get(k)||0)+1);if(seen.get(k)>2)return;if(!/GPU stall|swiftshader|GL Driver/i.test(t))console.log('['+m.type()+']',t.slice(0,1800))});p.on('pageerror',e=>console.log('ERR',e.message));
 p.on('requestfailed',q=>console.log('FAIL',q.url()));
 await p.goto(`http://localhost:${srv.address().port}/${url}`);return{b,p}}
