// looking about from the air: F='x,y,z,yaw,pitch;…' REL=minutes after sunrise
export default async({p,shot,ev})=>{await ev(()=>S.hike.go());await ev(()=>new Promise(r=>setTimeout(r,2600)));await ev(async r=>{S.hike.put(2124,1158,-1.6);S.hike.rel=r;await run(1);document.getElementById('hud').hidden=true},+(process.env.REL||12));
 for(const f of process.env.F.split(';')){await ev(f=>{const [x,y,z,yaw,pitch,fov]=f.split(',').map(Number);S.fly=[x,y,z];S.p.yaw=yaw;S.p.pitch=pitch;},f);await shot(f)}}
