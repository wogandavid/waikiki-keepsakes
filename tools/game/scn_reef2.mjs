// close looks under water: free camera, no interface
export default async({p,shot,ev})=>{
 await ev(async()=>{document.body.classList.add('nohud');document.getElementById('hud').style.display='none';for(const e of document.querySelectorAll('.pad'))e.style.display='none';window.look=(px,py,pz,x,y,z)=>{S.fly=[px,py,pz];S.p.yaw=Math.atan2(px-x,pz-z);S.p.pitch=Math.atan2(y-py,Math.hypot(px-x,pz-z));};S.hero.gear=true;S.p.x=52;S.p.z=74;S.hero.swim=true;S.play.lookUnder();await new Promise(r=>setTimeout(r,900));await run(3)});
 const T=i=>ev(async i=>{const T=S.reef.turtles[i],p=T.p,a=T.yaw+(i==2?.5:1.1);look(p.x+Math.sin(a)*1.7,p.y+.45,p.z+Math.cos(a)*1.7,p.x,p.y,p.z)},i);await T(0);await shot('turtle');await ev(()=>{const p=S.reef.turtles[1].p;look(p.x+.8,p.y+1.7,p.z-.9,p.x,p.y,p.z)});await shot('top');await T(2);await shot('rest');
 const F=(k,j,d,b=1.4)=>ev(([k,j,d,b])=>{const s=S.reef.schools.filter(s=>s.k==k)[j],f=s.f[0],a=Math.atan2(f.h.x,f.h.z)+b;look(f.p.x+Math.sin(a)*d,f.p.y+.1*d,f.p.z+Math.cos(a)*d,f.p.x,f.p.y,f.p.z)},[k,j,d,b]);
 await F('tang',0,2.6);await shot('tang');await F('manini',0,1.0);await shot('manini');await F('humu',0,.8);await shot('humu');await F('idol',0,.9);await shot('idol');await F('uhu',0,1.3);await shot('uhu');
 await ev(()=>look(52,-2.2,74,60,-3.4,82));await shot('wide');await ev(()=>look(52,-1.4,66,44,-3.6,82));await shot('wide2');await ev(()=>{const o=S.reef.solid[3];look(o[0]+2.2,o[3]+1.2,o[1]+2.2,o[0],o[3]-.2,o[1])});await shot('coral');await ev(()=>look(52,-3.5,74,56,-.5,77));await shot('up');
}
