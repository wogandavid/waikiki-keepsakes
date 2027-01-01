// export, import and the hosted layout: the game sits in /waikiki-keepsakes/ beside another site. node move.mjs web|claude
import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';const pw=createRequire('/')('playwright');
fs.mkdirSync('out',{recursive:true});const root=new URL('../../docs',import.meta.url).pathname,mt={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.webmanifest':'application/manifest+json'};
const mk=()=>http.createServer((q,s)=>{let u=decodeURI(q.url.split('?')[0]);if(!u.startsWith('/waikiki-keepsakes/')){s.writeHead(404);return s.end()}u=u.slice(19);if(!u||u.endsWith('/'))u+='index.html';fs.readFile(path.join(root,u),(e,d)=>{if(e){console.log('404',u);s.writeHead(404);s.end()}else{s.writeHead(200,{'content-type':mt[path.extname(u)]||'application/octet-stream'});s.end(d)}})});
const A=mk(),B=mk();await new Promise(r=>A.listen(0,r));await new Promise(r=>B.listen(0,r));const url=s=>`http://localhost:${s.address().port}/waikiki-keepsakes/?q=low&warm=1`;
let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,v?'':x)};
const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const jpg='data:image/jpeg;base64,'+fs.readFileSync(root+'/img/loading.jpg').toString('base64');
const rest=(p,v)=>p.evaluate(v=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>v});document.dispatchEvent(new Event('visibilitychange'))},v);
const go=async(c,s)=>{const p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});await p.goto(url(s));await p.waitForFunction("!document.getElementById('go').hidden",null,{timeout:120000});await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(600);await rest(p,true);return p};
const click=(p,q)=>p.evaluate(q=>document.querySelector(q).click(),q),note=p=>p.evaluate(()=>document.getElementById('whonote').textContent),list=p=>p.evaluate(()=>[...document.querySelectorAll('#wholist .pl')].map(e=>e.innerText.replace(/\n/g,' ')));
const mode=process.argv[2];const give=(q,f)=>q.evaluate(t=>{const d=new DataTransfer();d.items.add(new File([t],'a.json',{type:'application/json'}));const i=document.getElementById('whofile');i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}))},fs.readFileSync(f,'utf8'));
if(mode==='web'){
 const ios='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1';
 const c=await b.newContext({viewport:{width:390,height:780},acceptDownloads:true}),p=await go(c,A);
 await p.fill('#whoname','Aya');await click(p,'#whogo');await p.waitForTimeout(300);
 await p.reload();await p.waitForFunction("!document.getElementById('go').hidden",null,{timeout:120000});await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(600);
 ok('kept after reload',(await list(p))[0]?.includes('Aya'),JSON.stringify(await list(p)));
 await click(p,'[data-k=edit]');await p.screenshot({path:'out/m_edit.png'});
 const [dl]=await Promise.all([p.waitForEvent('download'),click(p,'[data-k=copy]')]);const f='out/'+dl.suggestedFilename();await dl.saveAs(f);ok('file name',dl.suggestedFilename()==='waikiki-keepsakes-aya.json',dl.suggestedFilename());
 const o=JSON.parse(fs.readFileSync(f));o.player.d.done={duck:1,ph_moana:1};o.player.d.photos={ph_moana:jpg};o.player.d.snaps=[{k:'s1',img:jpg},{k:'s2',img:'x" onerror="window.pwn=1'},{k:'s3',img:'https://evil.example/x.png'}];o.player.d.finds={cowrie:3,'<img>':1};o.player.d.coins=42;o.player.name='Aya <b>';o.player.saved-=5000;fs.writeFileSync(f,JSON.stringify(o));
 await c.close();
 // a different address: a new origin with nothing saved
 const c2=await b.newContext({viewport:{width:390,height:780},userAgent:ios,hasTouch:true,isMobile:true}),q=await go(c2,B);
 ok('iPhone tip',await q.evaluate(()=>document.getElementById('whocard').innerText.includes('Add to Home Screen')));await q.screenshot({path:'out/m_first.png'});
 await click(q,'[data-k=bring]');await q.screenshot({path:'out/m_bring.png'});
 await q.fill('#whopaste','nonsense');await click(q,'[data-k=read]');ok('nonsense refused',/complete player copy/.test(await note(q)),await note(q));
 await q.fill('#whopaste','{"game":"other"}');await click(q,'[data-k=read]');ok('other file refused',/isn’t a Waik/.test(await note(q)),await note(q));
 await give(q,f);await q.waitForSelector('#wholist');ok('brought in',(await list(q))[0]?.includes('2 things done, 2 photos'),JSON.stringify(await list(q))+await note(q));await q.screenshot({path:'out/m_in.png'});
 const d=await q.evaluate(()=>new Promise(r=>{const o=indexedDB.open('waikiki',1);o.onsuccess=()=>{const g=o.result.transaction('saves').objectStore('saves').getAll();g.onsuccess=()=>r(g.result.map(p=>({n:p.name,c:p.d.coins,f:p.d.finds,s:p.d.snaps.length,ph:Object.keys(p.d.photos)})))}}));ok('stored, and only what belongs',d.length===1&&d[0].c===42&&d[0].s===1&&d[0].ph[0]==='ph_moana'&&JSON.stringify(d[0].f)==='{"cowrie":3}',JSON.stringify(d));
 ok('nothing ran',!(await q.evaluate(()=>window.pwn)));
 await click(q,'[data-k=bring]');await give(q,f);await q.waitForTimeout(400);ok('twice is still one',(await list(q)).length===1,JSON.stringify(await list(q)));
 await click(q,'[data-k=edit]');await click(q,'[data-k=reset]');await click(q,'[data-k=reset]');await click(q,'[data-k=bring]');await give(q,f);await q.waitForTimeout(400);const l=await list(q);ok('after starting over, an old copy comes in beside',l.length===2&&l[0].includes('2 things')&&l[1].includes('Just arrived'),JSON.stringify(l));
 await rest(q,false);await click(q,'[data-k=play]');await q.waitForTimeout(400);await click(q,'#hellogo');await q.waitForTimeout(3000);ok('plays',await q.evaluate(()=>document.body.classList.contains('playing')));await q.screenshot({path:'out/m_play.png',timeout:60000});
 const mf=await (await fetch(url(A).replace(/\?.*/,'manifest.webmanifest'))).json();ok('manifest icons exist',mf.icons.every(i=>fs.existsSync(path.join(root,i.src))));
}else{ // inside Claude: with a file saver, and for somebody with only the link, who gets none
 for(const kind of ['files','none']){const c=await b.newContext({viewport:{width:390,height:780},permissions:['clipboard-read','clipboard-write']});await c.addInitScript(k=>{window.claude={use:async n=>n==='downloads'&&k==='files'?{save:async r=>{window.saved=r;return{status:'saved'}}}:null}},kind);const p=await go(c,A);await p.fill('#whoname','Aya');await click(p,'#whogo');await p.waitForTimeout(200);await p.evaluate(()=>document.getElementById('players').click());await p.waitForTimeout(200);await click(p,'[data-k=edit]');await click(p,'[data-k=copy]');await p.waitForTimeout(500);const t=kind==='files'?await p.evaluate(()=>window.saved?.data):await p.evaluate(()=>navigator.clipboard.readText());let n;try{n=JSON.parse(t).player.name}catch{}ok('in Claude, '+kind,n==='Aya',await note(p));console.log(await note(p));
  if(kind==='none'){const c2=await b.newContext({viewport:{width:390,height:780}}),q=await go(c2,B);await click(q,'[data-k=bring]');await q.fill('#whopaste',t);await click(q,'[data-k=read]');await q.waitForTimeout(200);ok('pasted at the new address',(await list(q))[0]?.includes('Aya'),await note(q));}await c.close();}
}
console.log(bad?bad+' FAILED':'all passed');await b.close();A.close();B.close();
