// trying things on at Hibiscus Mart
export default async({p,shot,ev})=>{const tap=s=>ev(async s=>{document.querySelector(s).click();await new Promise(r=>setTimeout(r,120))},s);
 await ev(async()=>{const q=S.shop,[x,z]=q.at(-2.9,-1.45);S.play.book.d.coins=90;S.p.x=x;S.p.z=z;S.p.y=2.6;S.p.yaw=q.ry+Math.PI/2;S.p.pitch=-.12;S.play.lookT=0;await run(1)});await shot('hats');
 await ev(async()=>{const q=S.shop,[x,z]=q.at(3.2,-1.45);S.p.x=x;S.p.z=z;S.p.yaw=q.ry-Math.PI/2;S.p.pitch=-.1;S.play.lookT=0;await run(1)});await shot('dresses');
 console.log(await ev(()=>S.play.acts.map(a=>a[0]).join()));await ev(()=>S.play.act(0));await tap('[data-b=pay]');await shot('bought');await tap('[data-b=use]');await tap('[data-b=back]');for(const k of['sunhat','hearts']){await tap(`[data-item=${k}]`);await tap('[data-b=pay]');await tap('[data-b=use]');await tap('[data-b=back]')}await ev(()=>{document.querySelector('[data-item=sunhat]').scrollIntoView()});await shot('list');await tap('[data-b=shut]');
 await ev(async()=>{S.p.x=10;S.p.z=S.site.shoreZ(10)-7;S.p.yaw=2;S.p.pitch=-.05;S.play.lookT=0;await run(3);});await shot('walk');await ev(async()=>{S.play.openCam();S.play.flip();await run(1.5)});await shot('selfie');
 console.log(await ev(()=>JSON.stringify([S.play.book.d.worn,S.play.book.d.dress,S.play.book.d.specs,S.play.book.d.coins])));
 await ev(async()=>{S.play.closeCam();S.p.z=S.site.shoreZ(10)+9;await run(3)});await shot('swim');await ev(()=>{S.bag.open()});await shot('bag')}
