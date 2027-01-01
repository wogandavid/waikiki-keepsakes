// node hero.mjs out cols 'js array of show() options'
import {open,srv} from './shot.mjs';const SC='out/';const [,,out,W=420,H=640,js]=process.argv;const {b,p}=await open('test_hero.html'+(process.env.PAL?'?pal':''),+W,+H);
try{await p.waitForFunction('window.ok',null,{timeout:60000})}catch{console.log('not ready')}const n=await p.evaluate(j=>{window.L_=eval(j);return L_.length},js);for(let i=0;i<n;i++){await p.evaluate(i=>show(L_[i]),i);await p.screenshot({path:SC+out+i+'.png'})}await b.close();srv.close();
