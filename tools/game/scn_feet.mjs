export default async({p,shot,ev})=>{
 for(const [d,n] of [[-9,'dry'],[-2.2,'damp']]){await ev(async(d)=>{if(S.play.photo)S.play.closeCam();const x=8;S.p.x=x;S.p.z=S.site.shoreZ(x)+d;S.p.v.set(0,0);await run(1.5);S.p.yaw=1.57;inp.y=1;for(let i=0;i<40;i++){await run(.1);S.sand.update(.03,S.water,2)}inp.y=0;await run(.3);S.play.openCam();S.p.yaw+=Math.PI;S.p.pitch=-.5;await run(.8);for(let i=0;i<4;i++)S.sand.update(.03,S.water,2)},d);await shot(n);}
}
