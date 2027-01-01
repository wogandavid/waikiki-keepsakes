export default async({p,shot,ev})=>{
 await ev(async()=>{const x=20,e=S.world.ezs(x);await to(26,e+6,12);await run(2)});
 await ev(async()=>{S.play.startWriting();await run(1);const G=S.play,W=innerWidth,H=innerHeight;G.draw(W*.5,H*.62,true);const cx=W*.5,cy=H*.42;for(let i=0;i<=60;i++){const a=i/60*6.283,x=16*Math.sin(a)**3,y=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a);G.draw(cx+x*W*.021,cy-y*W*.021,i===0);if(i%10==0)await run(.1)}G.draw(0,0,0,true);await run(.3)});await shot('write');
 await ev(async()=>{S.play.stopWriting();await run(.8);S.play.openCam();S.p.pitch=-.75;await run(.8)});await shot('cam');
 await ev(async()=>{S.play.shoot();shot(1);});await p.waitForTimeout(400);await shot('print');
 await ev(async()=>{await new Promise(r=>setTimeout(r,2400));S.play.flip();await run(5)});await shot('selfie');
 await ev(async()=>{S.play.shoot();shot(1);S.play.closeCam();await run(.5);await to(S.p.x-9,S.p.z+1,9);S.play.openCam();S.p.yaw+=Math.PI;S.p.pitch=-.5;await run(1)});await shot('feet');
 await ev(async()=>{S.play.shoot();shot(1);await new Promise(r=>setTimeout(r,900));S.play.closeCam();S.play.book.d.finds={cowrie:3,top:1,plumeria:1,glass:2};S.play.book.open(0)});await shot('book0');await ev(()=>{document.getElementById('leaf').scrollTop=500});await shot('book0b');await ev(()=>S.play.book.show(2));await shot('book2');await ev(()=>S.play.book.show(6));await shot('snaps');
}
