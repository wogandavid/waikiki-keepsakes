import {aboard,deck} from './sea.mjs';
export default async({p,shot,ev})=>{ await aboard(ev,2,26,190,410,1.2);
 await ev(()=>{const B=S.cruise,a=B.at(17,6);S.fly=[a[0],3.2,a[1]];S.p.yaw=Math.atan2(a[0]-B.x,a[1]-B.z);S.p.pitch=.14});await shot('boat');await ev(()=>{S.fly=null});
 await deck(ev,1.2,1.9,0);await ev(()=>run(2.5));await shot('bow');
 await ev(async()=>{S.p.yaw=Math.atan2(S.p.x-2140,S.p.z-1160);S.play.openCam();await run(.7);S.p.pitch=.06;await run(.3)});console.log(await ev(()=>JSON.stringify([S.play.judge(),S.cruise.loc(S.dog.x,S.dog.z)])));await shot('dh');
 await ev(async()=>{S.play.shoot();shot(1);const D=S.dog;S.p.yaw=Math.atan2(S.p.x-D.x,S.p.z-D.z);S.p.pitch=-.36;await run(.4)});console.log(await ev(()=>JSON.stringify(S.play.judge())));await shot('moon');
 await ev(async()=>{S.play.shoot();shot(1);await new Promise(r=>setTimeout(r,900));S.play.closeCam();await run(1)});await deck(ev,-.6,4.0,0);console.log(await ev(async()=>{const a=S.play.acts.map(a=>a[0]).join();S.play.act(0);await run(4);return a}));await shot('net');
 console.log(await ev(async()=>{await run(6);const d=JSON.stringify(S.play.book.d.done);S.play.act(0);await run(1);return d}));await deck(ev,-1.6,-4.1,-.3,-.05);await shot('stern');
}
