/** Frame-rate independent motion for the mechanical core and inspection mode. */
export function approach(current:number,target:number,dt:number,rate=7):number {
  if(!Number.isFinite(dt)||dt<=0)return current;
  return target+(current-target)*Math.exp(-rate*dt);
}
export function smoothUnit(value:number):number {
  const t=Math.max(0,Math.min(1,value));return t*t*t*(t*(t*6-15)+10);
}
export function mechanicalPose(axis:number,time:number,inspection:number,formation:number) {
  const opened=smoothUnit(inspection), assembled=1-smoothUnit(formation);
  const speed=1-.85*opened;
  return {height:(axis-1)*(.54*opened+.48*assembled),
    radius:1+.12*opened+.09*assembled,
    x:.70+axis*.56+Math.sin(time*.22+axis)*.13*speed,
    y:axis*.75+time*(axis===1?-.13:.105),
    z:Math.sin(time*.19+axis*1.4)*.12*speed};
}
