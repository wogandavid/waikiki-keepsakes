// the camera steps aside so she does not hide who she bumped; walker, wader, repeat offender
export default async({p,shot,ev})=>{
 await ev(()=>{window.hit=async(q,h,D,run_,wait=1.3)=>{window.Q=q;S.play.busy=null;S.p.x=q.x+Math.sin(h)*D;S.p.z=q.z+Math.cos(h)*D;S.play.finds.length=0;S.scent=null;S.play.cool=99;S.dog.x=S.p.x+1;S.dog.z=S.p.z;await run(.1);S.play.lookT=9;S.p.pitch=-.14;inp.y=1;inp.run=run_;const r=await run(5,()=>{if(q.re)return true;S.p.yaw=Math.atan2(S.p.x-q.x,S.p.z-q.z)});inp.y=0;inp.run=false;await run(wait);return [q.pose,r,S.hero.state,q.hits,q.re?.g,S.react.bubs.map(b=>b.e.textContent).join('|')].join()};shot(3,.05)});
 console.log(await ev(()=>{const q=S.world.beach.walkers.find(w=>w.x>-60&&w.x<15||w.x>60&&w.x<110);return hit(q,q.dir>0?1.57:-1.57,2.2,false)}));await shot('walker');
 console.log(await ev(()=>{const q=S.world.beach.float.find(w=>!w.sw&&Math.abs(w.x)<90);return hit(q,0,2,false)}));await shot('wader');
 await ev(()=>{window.lone=(p)=>{const I=S.world.beach.P.items;return I.filter(q=>q.solid&&p.includes(q.pose)&&Math.abs(q.x)<150).map(q=>[q,[1.57,-1.57,.9,-.9,2.3,-2.3].map(a=>q.ry+a).find(h=>[1,1.4,1.8,2.2,2.6].every(d=>S.play.ok(q.x+Math.sin(h)*d,q.z+Math.cos(h)*d)))]).find(a=>a[1]!=null)}});
 for(let i=0;i<3;i++){console.log(await ev(async i=>{window.L??=lone(['supine']);const r=await hit(L[0],L[1],1.7,false);if(i<2)await run(6.5);return r},i))}await shot('third');
 console.log(await ev(async()=>{await run(7);const l=lone(['chair']);return hit(l[0],l[1],2.6,true,.8)}));await shot('jog');
 console.log(await ev(async()=>{await run(10);return ['left over',S.react.on.length,S.react.bubs.length,S.pose,S.world.beach.P.items.filter(q=>q.mix||q.hop).length].join()}));
}
