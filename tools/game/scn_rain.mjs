// a shower and its rainbow
export default async({p,shot,ev})=>{const E=process.env.PART||'a';
 await ev(async E=>{S.p.x=10;S.p.z=S.site.shoreZ(10)-7;S.p.yaw=E=='a'?-1.85:2.2;S.p.pitch=.05;S.play.lookT=0;S.clock.mins=E=='a'?100:40;S.play.book.d.target=S.clock.mins;await run(.5)},E);await shot('dry');
 await ev(async()=>{S.weather.start();await run(9);S.play.lookT=0});await ev(()=>run(7));await shot('rain');if(E=='b'){await ev(()=>{S.weather.t=0;S.p.yaw=-1.8});await ev(()=>run(10))}
 await ev(async()=>{S.weather.t=Math.max(S.weather.t,40);await run(12)});await shot('bow');await ev(async()=>{S.play.openCam();await run(.6)});await shot('cam');await ev(()=>{S.play.shoot();shot(1)});await ev(()=>new Promise(r=>setTimeout(r,900)));console.log(await ev(()=>JSON.stringify(S.play.book.d.done)));
 if(E=='a'){await ev(async()=>{S.play.closeCam();S.weather.t=124;await run(4)});console.log(await ev(()=>[S.weather.on,S.weather.wait,S.weather.bow].join()))}}
