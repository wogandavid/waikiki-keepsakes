export default async({p,shot,ev})=>{
 await ev(async()=>{const x=8,z=S.site.shoreZ(x);S.p.x=x;S.p.z=z+17;await run(3);S.p.yaw=0;S.p.face=1;S.dog.x=6;S.dog.z=z-2;await run(1)});await shot('tread');
 await ev(async()=>{S.p.yaw=2.6;inp.y=1;await run(2)});await shot('swim');await ev(async()=>{inp.y=0;S.play.startFloat();S.p.pitch=-.6;await run(3)});await shot('float');
 await ev(async()=>{S.play.endFloat();await run(1);S.play.pick(S.play.put('float',S.p.x+.8,S.p.z));await run(1.9)});await shot('hold');
 await ev(async()=>{await run(5);S.play.openCam();S.play.flip();await run(1)});await shot('swimselfie');
 await ev(async()=>{S.play.closeCam();const x=8;S.p.x=x;S.p.z=S.site.shoreZ(x)-6;S.p.v.set(0,0);await run(4);S.p.yaw=1.57;inp.y=1;await run(3);inp.y=0;await run(.3)});
 await ev(async()=>{S.play.openCam();S.p.yaw+=Math.PI;S.p.pitch=-.6;await run(1)});await shot('printcam');
}
