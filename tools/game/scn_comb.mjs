export default async({p,shot,ev})=>{
 console.log(await ev(async()=>{const G=S.play;await to(29,S.world.ezs(29)+5,20);return [S.p.x,S.p.z,G.finds.map(f=>[f.k,+f.x.toFixed(1),+f.z.toFixed(1)])]}));
 await ev(async()=>{S.p.yaw=.8;await run(4,()=>S.scent)});await ev(async()=>{for(let k=0;k<8&&!S.scent;k++)await to(S.p.x-8,S.p.z,10)});await shot('scent');
 console.log(await ev(async()=>{const r=await run(14,()=>S.dog.found);return [r,S.dog.x,S.dog.z,S.scent&&[S.scent.x,S.scent.z,S.scent.k]]}));
 await ev(async()=>{const f=S.scent;await to(f.x,f.z,20,1.0);await run(.5)});await shot('at find');
 await ev(()=>{S.play.act(0)});await ev(()=>run(.55));await shot('stoop');await ev(()=>run(1.3));await shot('show');await ev(()=>run(4));
 await ev(async()=>{S.dog.x=S.p.x+1;S.play.pet();await run(2.5)});await shot('pet');
 await ev(async()=>{S.dog.pet=0;await to(S.p.x-6,S.p.z+1,8);document.getElementById('stick').classList.add('used')});await ev(async()=>{inp.y=1;await run(.6)});await shot('walk');await ev(()=>{inp.y=0});
}
