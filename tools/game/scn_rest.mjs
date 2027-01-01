export default async({p,shot,ev})=>{
 await ev(async()=>{document.getElementById('hud').style.display='none';for(const e of document.querySelectorAll('.pad'))e.style.display='none';window.look=(px,py,pz,x,y,z)=>{S.fly=[px,py,pz];S.p.yaw=Math.atan2(px-x,pz-z);S.p.pitch=Math.atan2(y-py,Math.hypot(px-x,pz-z));};S.hero.gear=true;S.p.x=52;S.p.z=74;S.hero.swim=true;S.play.lookUnder();await new Promise(r=>setTimeout(r,900));await run(3);const p=S.reef.turtles[2].p;look(p.x+2.4,p.y+.9,p.z-1,p.x,p.y+.1,p.z)});await shot('rest');
 await ev(()=>{const T=S.reef.turtles[0],p=T.p,a=T.yaw+.7;look(p.x+Math.sin(a)*1.6,p.y+.6,p.z+Math.cos(a)*1.6,p.x,p.y,p.z)});await shot('t');
 await ev(()=>{S.clock.mins=6;S.setTime?.();const T=S.reef.turtles[0].p;look(52,-1.8,70,T.x,T.y,T.z)});await shot('dusk');
}
