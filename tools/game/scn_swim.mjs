export default async({p,shot,ev})=>{
 await ev(async()=>{window.real=false;const x=8,z=S.site.shoreZ(x);S.p.x=x;S.p.z=z+3;S.dog.x=x;S.dog.z=z-2;await run(2)});await shot('wade');
 await ev(async()=>{for(let i=0;i<40;i++){S.p.yaw=Math.PI;inp.y=1;await run(.4);if(S.hero.swim)break}});await ev(()=>run(1.5));await shot('swim');
 console.log(await ev(async()=>{const o=[];window.real=true;inp.y=0;for(let i=0;i<40;i++){await run(.2);o.push([+(S.play.sy-S.play.sm).toFixed(2),+S.play.rise.toFixed(2)].join('/'))}window.real=false;return S.site.dist(S.p.x,S.p.z).toFixed(0)+' m: '+o.join(' ')}));await shot('tread');
 await ev(async()=>{S.play.duck();await run(.7)});await shot('duck');await ev(()=>run(1.5));
 await ev(async()=>{S.play.startFloat();await run(12)});await shot('float');
 await ev(async()=>{S.play.endFloat();await run(.5);S.p.yaw=Math.atan2(-(35-S.p.x),-(-34-S.p.z));S.play.openCam();await run(.8);S.p.pitch=.12;await run(.3)});await shot('cam');
 await ev(async()=>{S.play.shoot();shot(1);S.p.yaw=Math.atan2(-(S.dog.x-S.p.x),-(S.dog.z-S.p.z));S.p.pitch=-.02;S.play.zoomBy(5);await run(.4)});await shot('dogcam');
 await ev(async()=>{S.play.shoot();shot(1);await new Promise(r=>setTimeout(r,900));S.play.closeCam();await run(8,()=>S.play.finds.some(f=>f.k==='float'))});await ev(async()=>{await run(10,()=>S.play.acts[0]?.[0]==='Pick up')});await shot('float in');
 await ev(async()=>{S.play.act(0);await run(1.9)});await shot('keep');await ev(()=>run(5));await ev(()=>S.play.book.open(1));await shot('book');
}
