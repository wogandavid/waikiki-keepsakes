// Writes docs/sw.js, which keeps the game on the device. Run after every change in docs/: node tools/offline.mjs   (--check only looks)
import fs from 'fs';import path from 'path';import {createHash} from 'crypto';
const root=new URL('../docs/',import.meta.url).pathname,skip=/^(sw\.js|\.nojekyll|.*\.DS_Store)$/;
const all=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?all(path.join(d,e.name)):[path.relative(root,path.join(d,e.name))]);
const files=Object.fromEntries(all(root).filter(f=>!skip.test(f)).sort().map(f=>[f,createHash('sha256').update(fs.readFileSync(root+f)).digest('hex').slice(0,20)]));
const out=fs.readFileSync(new URL('./sw.template.js',import.meta.url),'utf8').replace('__FILES__',()=>JSON.stringify(files,null,1));
if(process.argv[2]==='--check'){const ok=fs.existsSync(root+'sw.js')&&fs.readFileSync(root+'sw.js','utf8')===out;console.log(ok?'sw.js is up to date':'sw.js is out of date: run node tools/offline.mjs');process.exit(ok?0:1)}
fs.writeFileSync(root+'sw.js',out);console.log(Object.keys(files).length+' files');
