export default async({p,shot,ev})=>{
 await ev(async()=>{const c=S.places.cat;S.p.x=c[0]+3;S.p.z=c[1]-3.4;S.p.yaw=Math.atan2(S.p.x-S.cruise.x,S.p.z-S.cruise.z)+.25;S.p.pitch=0;S.p.face=S.p.yaw+Math.PI;S.dog.x=c[0]+2;S.dog.z=c[1]-3;S.play.book.d.way='sail';await run(1)});await shot('beach');
 console.log(await ev(()=>JSON.stringify([S.places.cat,S.cruise.at(0,0),S.p.x,S.p.z,S.play.acts.map(a=>a[0])])));
 await ev(async()=>{S.p.x=S.places.cat[0]+.3;S.p.z=S.places.cat[1];await run(.4);S.play.act(0);await run(3.4)});await shot('climb');
 console.log(await ev(async()=>{const r=await run(16,()=>S.cruise.phase==='reverse');return r+' '+S.cruise.phase+' '+S.dog.x.toFixed(1)}));await shot('on');
 console.log(await ev(async()=>{const r=await run(34,()=>S.cruise.phase==='sail');return r+' '+S.cruise.phase+' '+S.site.dist(S.cruise.x,S.cruise.z).toFixed(0)+' m '+S.clock.mins.toFixed(0)}));await shot('turned');
 await ev(async()=>{const a=S.cruise.at(-.75,1.45);S.p.x=a[0];S.p.z=a[1];await run(.4);S.play.act(0);await run(.45)});await shot('haul');
 console.log(await ev(async()=>{for(let i=0;i<8&&S.cruise.up<.99;i++){await run(.8);S.play.act(0)}await run(8);return S.cruise.up+' '+JSON.stringify(S.play.book.d.done)}));await ev(()=>{S.p.yaw=S.cruise.ry+Math.PI-.5;S.p.pitch=.12});await ev(()=>run(.2));await shot('sails');
}
