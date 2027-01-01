export default async({p,shot,ev})=>{
 console.log(await ev(async()=>{await to(29,S.world.ezs(29)+6,12);const o=[];const L=()=>o.push([S.dog.x.toFixed(1),S.dog.z.toFixed(1),S.dog.v.toFixed(2),S.dog.found,S.dog.sit.toFixed(1),S.scent?S.scent.k+' '+S.scent.x.toFixed(1)+' '+S.scent.z.toFixed(1):'-'].join(','));await run(12,()=>S.dog.found);L();const f=S.scent;if(f){await to(f.x-.9,f.z+1.6,8,.3);L();await run(1.5);L();S.play.openCam();S.p.yaw=Math.atan2(-(S.dog.x-S.p.x),-(S.dog.z-S.p.z));S.p.pitch=-.55;await run(1);L()}return o.concat([S.p.x+','+S.p.z,S.p.yaw])}));await shot('dogfind');
 await ev(async()=>{S.play.closeCam();S.scent=null;S.play.cool=99;S.dog.x=S.p.x+1;S.dog.z=S.p.z;S.play.pet();await run(4)});await shot('pet');
}
