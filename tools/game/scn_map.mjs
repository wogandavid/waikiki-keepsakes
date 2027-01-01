export default async({p,shot,ev})=>{
 console.log(await ev(()=>{const o=[];for(let x=60;x<=250;x+=10)o.push([x,+S.world.ezs(x).toFixed(1),+S.site.shoreZ(x).toFixed(1)].join('/'));return o.join('  ')}));
 const v=async(n,x,y,z,yaw,pitch)=>{await ev(async([x,y,z,yaw,pitch])=>{S.p.x=x;S.p.z=S.world.ezs(x)+8;S.p.v.set(0,0);await run(.3);S.fly=[x,y,z];S.p.yaw=yaw;S.p.pitch=pitch;S.play.lookT=0},[x,y,z,yaw,pitch]);await shot(n)};
 await v('a',85,16,42,0,-.45);await v('b',130,16,48,0,-.45);await v('c',175,16,52,0,-.45);await v('d',225,16,55,0,-.45);await v('e',110,9,30,-1.2,-.2);
}
