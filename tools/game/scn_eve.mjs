// the evening, start to finish
export default async({p,shot,ev})=>{
 const act=()=>ev(()=>S.play.acts.map(a=>a[0]).join());const E=process.env.PART||'a';
 await ev(async()=>{S.p.x=29;S.p.z=-11.5;S.p.yaw=0;S.play.lookT=0;S.p.pitch=-.05;S.play.book.d.way='evening';await run(1)});await shot('offer');
 if(E==='a'){await ev(async()=>{S.play.act(0);await new Promise(r=>setTimeout(r,2400));await run(1)});await shot('dusk');
  for(let i=0;i<4;i++)console.log(await ev(async i=>{const t=[[26.0,-18.5],[26.6,-12.7],[31.3,-12.7],[32.2,-18.4]][i];await to(...t,9,.3);await run(.3);const a=S.play.acts[0]?.[0];S.play.act(0);await run(2);return a+S.evening.n},i));
  await ev(async()=>{S.p.x=29;S.p.z=-11;S.p.yaw=0;S.p.pitch=-.03;await run(2.5)});await shot('band');console.log(await act());}
 else await ev(async()=>{S.play.book.complete('torches');S.evening.set(true);S.clock.mins=-56;S.evening.lit=[1,1,1,1];S.evening.wicks();await run(1)});
 if(E==='b'){await ev(async()=>{S.play.act(0);await run(1.9);S.play.act(S.evening.dance.dir>0?1:0);await run(1.1)});await shot('mid');await ev(()=>{S.evening.stop()});await ev(()=>run(.6));console.log(await ev(async()=>{S.play.act(0);for(let i=0;i<9&&S.evening.dance;i++){await run(1.9+(i?.8:0));if(S.evening.dance?.dir)S.play.act(S.evening.dance.dir>0?1:0);if(i===3){await run(.9)}}return JSON.stringify(S.evening.dance)+document.getElementById('goals').textContent}));await shot('hula');
  await ev(async()=>{await run(14,()=>!S.evening.dance);S.p.z=-11.6;S.play.openCam();await run(1)});await shot('photo');await ev(()=>{S.play.shoot()});await shot('snap');await ev(()=>new Promise(r=>setTimeout(r,900)));console.log(await ev(()=>JSON.stringify(S.play.book.d.done)))}
 if(E==='c'){await ev(async()=>{S.play.closeCam();S.p.x=24;S.p.z=S.site.shoreZ(24)-9;S.dog.x=25;S.dog.z=S.p.z;S.dog.trail=[];await run(1)});console.log(await act());await ev(async()=>{const a=S.play.acts.findIndex(a=>/stars/.test(a[0]));S.play.act(a);await run(1.8)});await shot('lie');await ev(()=>run(2.6));await shot('sky');
  for(let k=0;k<2;k++){console.log(await ev(async()=>{const g=S.evening.gaze;const c=g.want.c;const t=g.tip;S.p.yaw=Math.atan2(-c.x,-c.z);S.p.pitch=Math.asin(c.y);await run(1.7);return t+'|'+document.getElementById('say').textContent+S.evening.stars.up.map(p=>p.id)}));await shot('pic');await ev(()=>run(5))}
  await ev(()=>{S.play.act(0);return run(1.5)})}
 if(E==='d'){await ev(async()=>{S.p.x=24;S.p.z=S.site.shoreZ(24)-9;S.p.yaw=Math.PI;S.p.pitch=.12;S.play.lookT=0;await run(5.5);S.play.lookT=0;});await ev(()=>run(9,()=>S.evening.fire.bright));await shot('fire');await ev(async()=>{S.play.lookT=0;S.play.openCam();S.p.pitch=.3;await run(9,()=>S.evening.fire.bright&&S.evening.fire.t-S.evening.fire.last.t>.6)});await shot('firephoto');
  await ev(async()=>{S.play.closeCam();for(const k of ['hula','ph_hula','stars','ph_fire'])S.play.book.complete(k);S.p.x=29;S.p.z=-12;S.p.yaw=0;await run(1)});console.log(await act());await ev(async()=>{S.play.act(0);await new Promise(r=>setTimeout(r,1700));await run(2)});await shot('uke');}
}
