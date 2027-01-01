import {open,srv} from './shot.mjs';const [,,q]=process.argv;const {b,p}=await open('index.html?warm=4&q='+q,390,780);
await p.addInitScript(()=>{});await p.evaluate(()=>{const o=window.requestAnimationFrame;window.LOG=[];window.requestAnimationFrame=f=>o(t=>{f(t);window.LOG.push([Math.round(t),document.getElementById('go').hidden])})});
await p.waitForFunction("!document.getElementById('go').hidden",null,{timeout:80000});await p.waitForTimeout(12000);console.log(JSON.stringify(await p.evaluate(()=>window.LOG.slice(0,12))));await b.close();srv.close();
