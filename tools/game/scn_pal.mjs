// David: PART=a waiting, sail, selfie, home; b walking along, high five, water, far; c canoe; d cafe; e evening
export default async({p,shot,ev})=>{
 const st=()=>ev(()=>{const q=S.pal;return JSON.stringify({mode:q.mode,spot:q.spot,w:q.with,st:q.state,x:+q.p.x.toFixed(1),z:+q.p.z.toFixed(1),d:+q.d.toFixed(2),y:+(q.y-S.hero.y).toFixed(2),vis:q.b.group.visible,out:q.b.outfit,bub:[...document.querySelectorAll('.bub')].map(b=>b.textContent).join('|')})});
 const act=n=>ev(n=>{const i=S.play.acts.findIndex(a=>a[0].startsWith(n));if(i>=0)S.play.act(i);return i>=0},n),P=process.env.PART||'a',run=s=>ev(s=>run(s),s);
 const near=(k,a,b)=>ev(async([k,a,b])=>{const c=S.places[k];S.p.x=c[0]+a;S.p.z=c[1]+b;S.dog.x=c[0]+a+1;S.dog.z=c[1]+b-.4;S.dog.trail=[];await run(.3)},[k,a,b]);
 if(P==='a'){
  await ev(()=>{S.p.yaw=0});await near('cat',1.5,-6);await ev(async()=>{S.p.yaw=Math.atan2(S.p.x-S.pal.p.x,S.p.z-S.pal.p.z);S.p.pitch=-.08;S.play.lookT=0;await run(1.2)});console.log(await st());await shot('hello');
  await ev(async()=>{const q=S.pal.p;await to(q.x+.9,q.z-1.3,8,.4);S.p.face=Math.atan2(q.x-S.p.x,q.z-S.p.z);S.p.yaw=S.p.face+Math.PI+.5;await run(.5)});await shot('close');
  await ev(async()=>{const c=S.places.cat;await to(...c,6,.5);await run(.3)});console.log(await act('Hop'),await st());await run(5);await shot('climb');console.log(await st());
  console.log(await ev(()=>run(22,()=>S.cruise.phase==='reverse')),await st());await ev(async()=>{S.p.yaw=S.cruise.ry+.3;S.p.pitch=-.1;await run(.5)});await shot('ondeck');
  console.log(await ev(()=>run(40,()=>S.cruise.phase==='sail')));for(let i=0;i<14;i++){if(await ev(()=>S.cruise.up>.99))break;await act('Raise');await run(1)}await run(14);await ev(async()=>{S.p.yaw=S.cruise.ry+Math.PI+.4;S.p.pitch=-.12;await run(.3)});console.log(await st());await shot('sail');
  await ev(async()=>{const q=S.cruise.at(.2,2.4);S.p.x=q[0];S.p.z=q[1];S.p.yaw=S.cruise.ry+.3;await run(.2);S.play.openCam();await run(.3);S.play.flip();await run(3)});console.log(await st(),await ev(()=>document.getElementById('spot').textContent));await shot('selfie');
  await ev(async()=>{S.play.closeCam();await run(.3);const q=S.cruise.at(-.3,3.9);S.p.x=q[0];S.p.z=q[1];await run(.4)});console.log(await act('Lie'));await run(5);console.log(await st());await shot('net');
  await act('Get up');await run(1);await ev(()=>{S.cruise.back()});await run(3);console.log(await st());console.log(await ev(()=>run(60,()=>S.cruise.phase==='moored')));await run(.5);console.log(await act('Step'));console.log(await ev(()=>run(25,()=>S.cruise.phase==='dock')),await st());await shot('ashore');await run(4);console.log(await st());await shot('after');
 }
 if(P==='b'){
  await near('cat',2,-4);await ev(async()=>{const q=S.pal.p;S.p.x=q.x+1;S.p.z=q.z-1;S.p.yaw=Math.atan2(-(q.x-S.p.x),-(q.z-S.p.z));await run(.6)});console.log(await st(),await act('Ask'));await run(.6);await shot('ask');
  const walk=async(x,z,s)=>{console.log(await ev(async([x,z,s])=>{let m=0,n=0,a=0;const r=await run(s,()=>{const dx=x-S.p.x,dz=z-S.p.z;m=Math.max(m,S.pal.d);a+=S.pal.d;n++;if(Math.hypot(dx,dz)<1){inp.x=inp.y=0;return true}S.p.yaw=Math.atan2(-dx,-dz);inp.y=1});inp.y=0;return r+' max '+m.toFixed(1)+' mean '+(a/n).toFixed(2)},[x,z,s]),await st())};
  const c=await ev(()=>S.places.cat);await walk(c[0]+12,c[1]-7,14);await shot('walk');await walk(c[0]+12,c[1]-12,8);await run(2.5);await shot('stand');
  await ev(async()=>{const q=S.pal.p;S.p.face=Math.atan2(q.x-S.p.x,q.z-S.p.z);S.p.yaw=S.p.face+Math.PI+1.2;S.p.pitch=-.1;S.play.lookT=0;await run(.4)});console.log(await ev(()=>S.play.acts.map(a=>a[0]).join()),await act('High'));await run(1.1);await shot('five');await run(2);
  await ev(async()=>{S.play.openCam();await run(.3);S.play.flip();await run(3)});console.log(await st());await shot('selfie');await ev(async()=>{S.play.closeCam();await run(.5)});
  await ev(async()=>{const z=S.site.shoreZ(S.p.x);S.p.z=z+9;window.L_=[];await run(5,i=>{if(i%8==0){const q=S.pal;L_.push([q.p.x,q.p.z,q.face,q.v,q.stuck,q.shore?.[0]??0,q.shore?.[1]??0,q.via?.[0]??0,q.via?.[1]??0].map(v=>+v.toFixed(2)).join())}});S.p.yaw=0;await run(.3)});console.log(await st(),await ev(()=>L_.join('\n')));await shot('water');await ev(async()=>{S.p.z=S.site.shoreZ(S.p.x)-3;await run(4)});console.log(await st());
  await ev(async()=>{S.p.x+=70;S.p.z=S.site.shoreZ(S.p.x)-8;await run(3)});console.log('far',await st());await act('x');
 }
 if(P==='c'){
  await ev(()=>{S.p.yaw=1.5});await near('canoe',-14,-9);await ev(async()=>{S.p.yaw=1.5;await run(2)});console.log(await st());await ev(async()=>{const c=S.places.canoe;S.p.x=c[0]-3;S.p.z=c[1]-1;S.dog.x=c[0]-4;S.dog.z=c[1]-1;await run(.5);S.p.yaw=Math.atan2(S.p.x-S.pal.p.x,S.p.z-S.pal.p.z);S.play.lookT=0;await run(1)});console.log(await st());await shot('canoe');
  await ev(async()=>{const c=S.places.canoe;await to(...c,6,.5);await run(.3)});console.log(await act('Join'));await ev(()=>new Promise(r=>setTimeout(r,1500)));await run(1);await act('Paddle');await run(5);await ev(async()=>{S.p.yaw=S.canoe.ry+.8;S.p.pitch=-.2;S.play.lookT=0;await run(.3)});console.log(await st());await shot('row');
  await ev(async()=>{S.play.openCam();await run(.3);S.play.flip();await run(.8)});await shot('crew');await ev(async()=>{S.play.closeCam();S.canoe.ashore();await new Promise(r=>setTimeout(r,1500));await run(3)});console.log(await st());await shot('back');
 }
 if(P==='d'){
  await ev(async()=>{const [a,b]=S.cafe.at(-1,7.5);S.p.x=a-26;S.p.z=b+2;S.dog.x=a-25;S.dog.z=b;S.dog.trail=[];S.p.yaw=1.5;await run(2)});console.log(await st());const go=(a,b)=>ev(async q=>to(...S.cafe.at(...q),14,.4),[a,b]);await ev(async()=>{const [a,b]=S.cafe.at(0,1.2);{const q=S.cafe.at(-2,26);S.p.x=q[0];S.p.z=S.site.shoreZ(q[0])-2;S.p.yaw=S.cafe.ry;await run(2);console.log('x')}S.p.x=a;S.p.z=b;S.dog.x=a+1;S.dog.z=b;S.dog.trail=[];S.p.yaw=S.cafe.ry+.45;S.play.lookT=0;await run(1)});console.log(await st());await shot('saved');
  await go(0,1);await go(0,-3.9);console.log(await act('Order'));await run(6);await go(-1.9,-3.9);await go(-3.2,-4.1);console.log(await act('Sit'));await ev(async()=>{await run(1);S.p.yaw=S.cafe.ry+2.2;S.play.lookT=0;await run(.5)});console.log(await st());await shot('bench');await act('Eat');await run(2);console.log(await st());await ev(async()=>{for(let i=0;i<6;i++){S.play.act(0);await run(1.6)}});console.log(await act('Get up'));await run(.5);console.log(await st());
  // asked along: he comes in and sits down
  await ev(()=>S.pal.come());await run(2.5);console.log(await st());await go(-1.7,-4.2);await go(0,-4);await run(1);console.log(await act('Order'));await run(7);console.log(await st());await ev(async()=>{S.p.yaw=S.cafe.ry-1.9;S.play.lookT=0;await run(.3)});await shot('joins');
 }
 if(P==='e'){
  await ev(async()=>{S.p.x=29;S.p.z=-11;S.dog.x=30;S.dog.z=-11;S.dog.trail=[];S.play.book.d.done.torches=1;await run(.5)});console.log(await act('Stay'));await run(3);await ev(async()=>{S.p.yaw=0;S.play.lookT=0;await run(.3)});console.log(await st());await shot('eve');
  console.log(await act('Join'));await run(6);console.log(await st());await shot('hula');await run(3);await ev(()=>S.evening.stop());await run(1);console.log(await st());
  await ev(async()=>{S.p.x=31;S.p.z=S.site.shoreZ(31)-9;S.dog.x=32;S.dog.z=S.p.z;S.dog.trail=[];await run(4)});console.log(await st());console.log(await act('Look'));await run(1.6);console.log(await st());await shot('lie');await run(5);await shot('sky');await act('Get up');await run(2);console.log(await st());await ev(()=>S.evening.morning());await ev(()=>new Promise(r=>setTimeout(r,1500)));await run(3);console.log(await st());await shot('morning');
 }
 if(P==='f'){
  await ev(async()=>{S.play.book.d.done={hoist:1,net:1,ph_dh:1,ph_moon:1,ph_sun:1};S.play.book.open(3);await new Promise(r=>setTimeout(r,900))});await shot('book');
 }
}
