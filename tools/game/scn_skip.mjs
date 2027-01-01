// skipping to the evening from the menu, the list, the scrapbook; from the water, the cafe and the boat; and back to the day
export default async({p,shot,ev})=>{
 const w=ms=>ev(ms=>new Promise(r=>setTimeout(r,ms)),ms),st=()=>ev(()=>JSON.stringify({on:S.evening.on,x:+S.p.x.toFixed(1),z:+S.p.z.toFixed(1),y:+(S.hero.y-2.62).toFixed(2),m:+S.clock.mins.toFixed(0),st:S.hero.state,out:S.hero.b.outfit,moon:+Math.hypot(S.dog.x-S.p.x,S.dog.z-S.p.z).toFixed(1),pal:+S.pal.d.toFixed(1),say:document.getElementById('say').textContent,acts:S.play.acts.map(a=>a[0]).join()}));
 const done=async l=>{await w(2400);await ev(()=>run(1.5));console.log(l,await st())},menu=async()=>{await ev(()=>document.getElementById('gear').click())},hit=s=>ev(s=>{const e=document.querySelector(s);const d=e.disabled;e.click();return d+' '+e.textContent.slice(0,40)},s);
 await ev(async()=>{S.play.title=true;S.hello.open(true,()=>S.play.begin());document.querySelector('[data-go2=evening]').click()});await done('picked on the first card');await ev(()=>S.evening.skip());await done('next day');
 await ev(async()=>{S.p.x=60;S.p.z=S.site.shoreZ(60)+14;await run(3)});await menu();await shot('menu');console.log(await hit('#tonight'));await done('from the water');await shot('evening');
 await menu();console.log(await hit('#tonight'));await done('next day');
 await ev(()=>S.hello.open(true));await w(300);await shot('list');console.log(await hit('[data-go2=evening]'));await done('from the list');await ev(()=>S.hello.open(true));console.log(await ev(()=>document.querySelector('[data-go2=evening]').disabled));await ev(()=>S.hello.close());
 await ev(()=>S.evening.skip());await done('next day');
 await ev(async()=>{const [a,b]=S.cafe.at(-3.95,-3.1);S.p.x=a;S.p.z=b;S.cafe.st='ready';S.cafe.left=6;S.cafe.sitDown();await run(1)});await ev(()=>S.play.book.open(7));await w(800);await shot('page');console.log(await hit('[data-way=evening]'));await done('from the cafe');
 await ev(()=>S.evening.skip());await done('next day');
 await ev(async()=>{const c=S.places.cat;S.p.x=c[0];S.p.z=c[1];await run(.3);S.cruise.board();await run(1);S.evening.skip();await run(.5)});console.log('boat',await st());
}
