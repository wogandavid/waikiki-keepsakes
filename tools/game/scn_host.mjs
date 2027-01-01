export default async({p,shot,ev})=>{
 await ev(async()=>{const c=S.places.cat;S.p.x=c[0]-1.5;S.p.z=c[1]-6;S.play.book.d.way='sail';S.dog.x=c[0]-3;S.dog.z=c[1]-6;await to(c[0]+.2,c[1]-1.8,14,.4);S.p.yaw=Math.atan2(S.p.x-S.cruise.host.x,S.p.z-S.cruise.host.z);await run(1.5)});await shot('host');
 await ev(async()=>{S.play.act(0);await run(18,()=>S.cruise.phase==='reverse');await run(3);const a=S.cruise.at(-.75,1.45);S.p.x=a[0];S.p.z=a[1];await run(.4);S.play.act(0);await run(.45);const c=S.cruise.at(-3.6,3.2);S.fly=[c[0],3.2,c[1]];S.p.yaw=Math.atan2(c[0]-S.p.x,c[1]-S.p.z);S.p.pitch=-.12});await shot('haul');
}
