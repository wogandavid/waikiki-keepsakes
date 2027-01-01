export default async({p,shot,ev})=>{
 const inf=()=>ev(()=>{const D=S.dog,q=S.p;return JSON.stringify({d:+Math.hypot(D.x-q.x,D.z-q.z).toFixed(1),found:D.found,scent:!!S.scent,called:!!S.called,tag:document.getElementById('pawtag').className,m:document.getElementById('pawm').textContent,dir:document.getElementById('pawdir').className+document.getElementById('pawdir').style.transform,btn:document.getElementById('paw').className,say:document.getElementById('say').textContent.slice(0,60)})});
 await ev(async()=>{S.p.x=5;S.p.z=S.world.ezs(5)+7;S.dog.x=6;S.dog.z=S.p.z+1;S.dog.trail=[];for(const f of [...S.play.finds])S.play.drop(f);S.play.cool=-1;S.play.put('glass',5,S.p.z+12.5);S.p.yaw=Math.PI;S.play.lookT=0;await run(7)});await shot('Moon by a find, ahead');console.log(await inf());
 await ev(async()=>{S.p.yaw=.6;S.play.lookT=0;await run(5,()=>{S.p.yaw=.6;S.play.lookT=0;return false})});await shot('turned away');console.log(await inf());
 console.log('came',await ev(async()=>{document.getElementById('paw').click();const t0=S.play.t;const ok=await run(9,()=>!S.called);return [ok,+(S.play.t-t0).toFixed(1)].join()}));await shot('she came');console.log(await inf());
 console.log('back to it',await ev(async()=>{for(let i=0;i<4&&!S.scent;i++)await run(3);return !!S.scent}));console.log(await inf());
}
