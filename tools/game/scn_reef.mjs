export default async({p,shot,ev})=>{
 await ev(async()=>{const s=S.stand.front;S.p.x=s[0]+1;S.p.z=s[1]+3.2;S.p.yaw=.35;S.p.pitch=-.1;S.p.face=.3+Math.PI;S.dog.x=s[0]+2;S.dog.z=s[1]+1;await run(1)});await shot('stand');
 await ev(async()=>{S.p.x=S.stand.front[0];S.p.z=S.stand.front[1];await run(.5);S.play.act(0);await run(.6)});await shot('mask');
 await ev(async()=>{S.p.x=48;S.p.z=62;S.hero.swim=true;S.play.sy=.12;S.p.yaw=Math.PI;await run(2)});await shot('flag');
 await ev(async()=>{S.play.act(0);await new Promise(r=>setTimeout(r,900));await run(1)});await shot('under');
 await ev(async()=>{S.p.pitch=-.4;inp.y=1;await run(3);inp.y=0;await run(.5)});await shot('dive');
 await ev(async()=>{const T=S.reef.turtles[0];S.play.dp.set(T.p.x+3,T.p.y+.3,T.p.z+2);S.p.yaw=Math.atan2(S.play.dp.x-T.p.x,S.play.dp.z-T.p.z);S.p.pitch=-.12;await run(.6)});await shot('turtle');
}
