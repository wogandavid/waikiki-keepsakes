export default async({p,shot,ev})=>{
 await ev(async()=>{const T=S.reef.turtles;S.hero.gear=true;S.p.x=52;S.p.z=70;S.play.lookUnder();await new Promise(r=>setTimeout(r,900));await run(1.5);S.play.dp.y=-1.5;S.play.openCam();S.play.flip();await run(1)});await shot('selfie under water');
 console.log(await ev(()=>JSON.stringify([S.hero.state,document.getElementById('spot').textContent,S.reef.turtles.map(t=>+Math.hypot(t.p.x-S.p.x,t.p.z-S.p.z).toFixed(1))])));
 for(let k=0;k<2;k++)console.log(await ev(async()=>{const T=S.reef.turtles.slice().sort((a,b)=>Math.hypot(a.p.x-S.p.x,a.p.z-S.p.z)-Math.hypot(b.p.x-S.p.x,b.p.z-S.p.z))[0];const ok=await run(16,()=>{const c=S.cam.position,a=Math.atan2(-(T.p.x-c.x),-(T.p.z-c.z))-S.cam.rotation.y+.38,w=Math.atan2(Math.sin(a),Math.cos(a));S.play.look(-Math.max(-14,Math.min(14,w*60)),0,.0046);return document.getElementById('spot').textContent==='You and a turtle'});return ok+' '+document.getElementById('spot').textContent}));
 await shot('with a turtle');await ev(async()=>{S.play.shoot();await run(1.2)});await shot('taken');await ev(async()=>{S.play.flip();await run(1);S.play.closeCam();await run(1)});await shot('back to swimming');
}
