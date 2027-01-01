export default async({p,shot,ev})=>{
 await ev(async()=>{S.p.yaw=Math.atan2(S.p.x+76,S.p.z-15);S.p.pitch=-.05;await run(1.2)});await shot('far');
 await ev(async()=>{S.p.x=44;S.p.z=15;S.p.yaw=.5;await run(1)});await shot('stand');
 await ev(async()=>{const c=S.places.cat;S.p.x=c[0]+7;S.p.z=c[1]-4;S.p.yaw=Math.atan2(S.p.x-S.cruise.x,S.p.z-S.cruise.z);await run(1)});await shot('boat');
 console.log(await ev(async()=>{const c=S.places.cat;S.p.x=c[0]+.3;S.p.z=c[1]-1;S.p.yaw=Math.PI;await run(.5);S.play.act(0);await run(40,()=>S.cruise.phase==='reverse');await run(4);S.p.yaw=S.cruise.ry+Math.PI+.35;await run(.4);return S.play.acts.map(a=>a[0]).join()}));await shot('deck');
 const o=[];for(const [x,z] of [[.3,-4],[1.9,2.2],[0,4.2]]) o.push(await ev(async([x,z])=>{const B=S.cruise,a=B.at(x,z);S.play.auto=S.play.busy=null;B.up=B.hoist=0;S.p.x=a[0];S.p.z=a[1];await run(.3);let md=9;S.play.act(0);const r=await run(20,()=>{const l=B.loc(S.p.x,S.p.z);md=Math.min(md,Math.hypot(l[0],l[1]-1));return B.up>.5});return [x,z,r,'closest to mast '+md.toFixed(2)].join()},[x,z]));console.log(o.join('\n'));await shot('haul');
 console.log(await ev(async()=>{const r=await run(12,()=>S.cruise.up>.99&&!S.play.busy);S.cruise.phase='sail';await run(1.5);S.p.yaw=S.cruise.ry+Math.PI+.2;await run(.5);return r+' '+JSON.stringify(S.play.book.d.done)}));await shot('net');
}
