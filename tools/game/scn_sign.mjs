// the day trip sign on the terrace
export default async({p,shot,ev})=>{await ev(async()=>{S.p.x=31.5;S.p.z=S.places.hike[1]-3.2;S.p.yaw=3.5;S.play.lookT=0;await run(1)});await shot('sign');await ev(async()=>{S.p.x=29;S.p.z=-16;S.p.yaw=3.3;await run(1)});await shot('far')}
