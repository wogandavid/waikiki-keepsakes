export default async({p,shot,ev})=>{
 const act=()=>ev(()=>S.play.acts.map(a=>a[0]).join()),go=(a,b)=>ev(async q=>{const [x,z]=S.cafe.at(...q);return await to(x,z,9,.35)},[a,b]);
 await ev(async()=>{const [a,b]=S.cafe.at(1.5,8.5);S.p.x=a;S.p.z=b;S.dog.x=a+1;S.dog.z=b;S.dog.trail=[];S.p.yaw=S.cafe.ry+.05;S.p.pitch=-.02;S.play.lookT=0;await run(1)});await shot('front');
 console.log('walk',await go(0,5),await go(0,1),await go(0,-3.9),await act());await ev(()=>run(.8));await shot('window');
 console.log(await ev(async()=>{const c=S.play.book.d.coins;S.play.act(0);await run(1.5);return c+'->'+S.play.book.d.coins}));await shot('cooking');
 console.log(await ev(async()=>{await run(5,()=>S.cafe.st==='ready');await run(.5);return S.cafe.st}),await go(-1.9,-3.9),await go(-3.2,-4.1),await act());
 await ev(async()=>{S.play.act(0);await run(1.4)});await shot('seated');console.log(await act());
 console.log(await ev(async()=>{S.play.openCam();await run(.8);return document.getElementById('spot').textContent}));await shot('plate');
 await ev(()=>S.play.shoot());await shot('snap');await ev(async()=>{await new Promise(r=>setTimeout(r,900));S.play.closeCam();await run(.6);S.play.act(0);await run(.6)});await shot('bite');
 console.log(await ev(async()=>{await run(1.2);S.play.act(1);await run(1.2);return S.play.acts.map(a=>a[0]).join()}));await shot('moon');
 console.log(await ev(async()=>{await run(2);for(let i=0;i<5;i++){S.play.act(0);await run(1.6)}return S.play.acts.map(a=>a[0]).join()+JSON.stringify(S.play.book.d.done)}));await shot('empty');
 console.log(await ev(async()=>{S.play.act(0);await run(.8);return S.cafe.st}),await go(-1.7,-4.2),await go(-.2,-4.1),await act());
 await ev(async()=>{S.play.act(0);await new Promise(r=>setTimeout(r,1500));await run(2)});await shot('recipe');console.log(await ev(()=>JSON.stringify(S.play.book.d.keep)));}
