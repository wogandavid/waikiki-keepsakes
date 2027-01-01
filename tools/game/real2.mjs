// what a player sees from first paint to title: q W H dpr
import {open,srv} from './shot.mjs';const SC='out/';const [,,q,W,H,dpr=1]=process.argv;const T0=Date.now(),L=(...a)=>console.log(((Date.now()-T0)/1000).toFixed(0)+'s',...a);
const {b,p}=await open('index.html?warm=4'+(q=='auto'?'':'&q='+q),+W,+H,{deviceScaleFactor:+dpr,hasTouch:true,isMobile:true});p.on('pageerror',e=>L('ERR',e.message));
await p.waitForTimeout(3000);await p.screenshot({path:SC+`t_${q}_a.png`,timeout:60000}).catch(()=>L('no early shot'));
await p.waitForFunction("!document.getElementById('go').hidden",null,{timeout:100000});L('ready');await p.waitForFunction("document.getElementById('intro').classList.contains('live')",null,{timeout:60000});await p.waitForTimeout(1600);await p.screenshot({path:SC+`t_${q}_b.png`,timeout:90000});L('title',await p.evaluate(()=>[document.getElementById('quality').value,document.getElementById('view').width]));await b.close();srv.close();
