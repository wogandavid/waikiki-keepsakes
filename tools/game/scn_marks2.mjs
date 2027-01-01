export default async({p,shot,ev})=>{
 await ev(()=>run(1.2));await shot('start');
 const at=(x,z,tx,tz,o=.12)=>ev(async([x,z,tx,tz,o])=>{S.p.x=x;S.p.z=z;S.p.yaw=Math.atan2(x-tx,z-tz)+o;S.p.pitch=-.12;S.dog.x=x+1;S.dog.z=z+1;await run(1)},[x,z,tx,tz,o]);
 const [s,c]=await ev(()=>[S.stand.front,S.places.cat]);await at(s[0]-22,s[1]+7,...s);await shot('stand far');await at(s[0]-3,s[1]+4,...s);await shot('stand near');await at(c[0]+26,c[1]-4,...c);await shot('boat far');await at(c[0]+4,c[1]-4,...c);await shot('boat near');
 await ev(async([x,z])=>{S.hero.gear=true;S.p.x=44;S.p.z=48;S.hero.swim=true;S.play.sy=.12;const b=S.stand.buoy.position;S.p.yaw=Math.atan2(44-b.x,48-b.z);await run(1.5)},s);await shot('flag');
}
