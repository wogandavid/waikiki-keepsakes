import {aboard,deck} from './sea.mjs';
export default async({p,shot,ev})=>{ await aboard(ev,5,2.2,240,690,-1.6);
 await deck(ev,1.7,2.4,0);await ev(async()=>{const L=S.sky.sun;S.p.yaw=Math.atan2(-L.x,-L.z);S.p.pitch=-.05;await run(5)});await ev(()=>{const L=S.sky.sun;S.p.yaw=Math.atan2(-L.x,-L.z)});await shot('west');
 await ev(async()=>{S.play.openCam();await run(.7);const L=S.sky.sun;S.p.yaw=Math.atan2(-L.x,-L.z);S.p.pitch=.02;await run(.2)});console.log(await ev(()=>JSON.stringify([S.play.judge(),S.clock.mins,S.clock.text])));await shot('sun');
 await ev(async()=>{S.play.shoot();shot(1);await new Promise(r=>setTimeout(r,900));S.play.closeCam();for(const k of ['net','ph_dh','ph_moon'])S.play.book.d.done[k]=1;await run(1.5)});console.log(await ev(()=>JSON.stringify([S.play.book.d.done,S.play.acts.map(a=>a[0])])));
 await ev(async()=>{S.play.acts.find(a=>a[0]=='Head back in')?.[1]();await new Promise(r=>setTimeout(r,2300));await run(2)});await shot('in');
 console.log(await ev(async()=>{const r=await run(60,()=>S.cruise.phase==='moored');await new Promise(r=>setTimeout(r,1700));await run(1.4);return r+' '+S.cruise.phase}));await shot('gift');
 console.log(await ev(async()=>{await run(6);const a=S.play.acts.map(a=>a[0]).join();S.play.act(0);const r=await run(25,()=>!S.cruise.aboard);return a+' '+r+' '+S.p.z.toFixed(1)}));await shot('ashore');
 await ev(async()=>{await new Promise(r=>setTimeout(r,5200));await run(.5)});await shot('next');
}
