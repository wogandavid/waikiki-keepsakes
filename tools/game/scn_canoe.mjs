export default async({p,shot,ev})=>{
 const act=()=>ev(()=>S.play.acts.map(a=>a[0]).join());
 await ev(async()=>{const [a,b]=S.canoe.at(-3.2,-4.5);S.p.x=a;S.p.z=b;S.dog.x=a-1;S.dog.z=b;S.dog.trail=[];S.p.yaw=Math.atan2(-(S.canoe.x-a),-(S.canoe.z-b));S.play.lookT=0;await run(1.2)});await shot('dock');
 console.log('walk',await ev(async()=>await to(...S.places.canoe,8,.6)),await act());
 await ev(async()=>{S.play.act(0);await new Promise(r=>setTimeout(r,2500));await run(1)});console.log(await act(),await ev(()=>S.canoe.phase));await shot('off');
 await ev(async()=>{S.play.act(0);await run(4)});await shot('paddling');
 console.log('stroke',await ev(async()=>{await run(12,()=>S.canoe.n>=8);await run(.4);return JSON.stringify(S.play.book.d.done)+S.canoe.n+' d'+S.site.dist(S.p.x,S.p.z).toFixed(0)}),await act());
 await ev(async()=>{S.play.act(0);await new Promise(r=>setTimeout(r,800));await run(1.6)});await shot('switch');
 await ev(async()=>{S.play.openCam();S.p.yaw=S.canoe.ry;S.p.pitch=-.1;await run(.8)});await shot('crew');
 console.log(await ev(async()=>{const o=[document.getElementById('spot').textContent];S.play.flip();await run(.8);o.push(document.getElementById('spot').textContent);return o.join()}));await shot('selfie');
 await ev(()=>S.play.shoot());await shot('snap');console.log(await ev(async()=>{await new Promise(r=>setTimeout(r,900));S.play.closeCam();S.p.yaw=S.canoe.ry+Math.PI+.62;S.p.pitch=-.3;await run(30,()=>S.canoe.phase==='wait');return S.canoe.phase+JSON.stringify(S.play.book.d.done)}));
 await ev(()=>run(1));await shot('wait');console.log(await act());
 console.log(await ev(async()=>{S.play.act(0);await run(12,()=>S.canoe.phase==='ride');await run(2.5);return S.canoe.phase+' off '+S.canoe.off.toFixed(1)+' a '+S.canoe.wave.a.toFixed(2)}));await shot('ride');
 await ev(()=>run(2));await shot('ride2');
 console.log(await ev(async()=>{await run(16,()=>S.canoe.phase==='glide');await run(1.8);return S.canoe.phase+JSON.stringify(S.play.book.d.done)}),await act());await shot('glide');
 await ev(async()=>{S.play.act(0);await new Promise(r=>setTimeout(r,2600));await run(.3);await new Promise(r=>setTimeout(r,2800));await run(2.2)});await shot('keep');console.log(await ev(()=>JSON.stringify([S.play.book.d.keep,S.canoe.phase,S.canoe.aboard])));}
