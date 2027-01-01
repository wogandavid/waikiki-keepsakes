export default async({p,shot,ev})=>{
 await ev(async()=>{S.p.x=S.places.canoe[0];S.p.z=S.places.canoe[1];await run(1);S.canoe.board();await new Promise(r=>setTimeout(r,2400));S.play.sayT=0;S.canoe.pad=true;const n=S.canoe;n.x+=Math.sin(n.out)*95;n.z+=Math.cos(n.out)*95;n.ry=n.out+Math.PI;n.go('wait');await run(2);S.play.act(0);await run(12,()=>n.phase==='ride');await run(3)});
 console.log(await ev(()=>JSON.stringify({d:S.site.dist(S.p.x,S.p.z),y:S.canoe.y,rx:S.canoe.rx,w:S.canoe.wave,u:S.ground.u.uRide?.value})));await shot('own view');
 const fly=async(n,a,h,b,pt)=>{await ev(async q=>{const [a,h,b,pt]=q,c=S.canoe,[x,z]=c.at(a,b);S.fly=[x,c.y+h,z];S.p.yaw=Math.atan2(-(c.x-x),-(c.z-z));S.p.pitch=pt},[a,h,b,pt]);await shot(n);await ev(()=>{S.fly=null})};
 await fly('side',22,2.2,3,-.03);await ev(()=>run(.6));await fly('front',8,1.6,20,0);await ev(()=>run(.6));await fly('above',20,14,12,-.5);
 await ev(async()=>{S.p.yaw=S.canoe.ry+Math.PI+.62;S.p.pitch=-.3;await run(2)});await shot('later');}
