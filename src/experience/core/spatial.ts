import { mix } from './timeline.ts';
import { smoothUnit } from './cinematic.ts';
export type Vec3 = readonly [number, number, number];
export interface Pose { eye: Vec3; target: Vec3; dark: number }
export const spatialAngles = [0, 1.65, 2.95, 4.22, 5.43] as const;
export function sectorPose(index:number,mobile=false):Pose {
  if(index===0) return {eye:mobile?[4.35,3.75,8.6]:[5.4,3.85,10.1],target:[0,3.05,0],dark:0};
  const a=spatialAngles[index]??0,r=mobile?5.8:5;
  return {eye:[Math.cos(a-.56)*r,index===4?2.65:3.45,Math.sin(a-.56)*r],target:[Math.cos(a)*8.4,index===4?2.05:2.25,Math.sin(a)*8.4],dark:index===1||index===3?1:0};
}
export function interpolatePose(from:Pose,to:Pose,progress:number):Pose {
  const t=smoothUnit(progress), a=Math.atan2(from.eye[2],from.eye[0]),b=Math.atan2(to.eye[2],to.eye[0]);
  const angle=a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
  const turn=Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)))/Math.PI;
  const arc=Math.sin(Math.PI*t)**2*turn;
  const radius=mix(Math.hypot(from.eye[0],from.eye[2]),Math.hypot(to.eye[0],to.eye[2]),t)+.75*arc;
  return {eye:[Math.cos(angle)*radius,mix(from.eye[1],to.eye[1],t)+.35*arc,Math.sin(angle)*radius],target:[mix(from.target[0],to.target[0],t),mix(from.target[1],to.target[1],t),mix(from.target[2],to.target[2],t)],dark:mix(from.dark,to.dark,t)};
}
export type Quality = 'eco'|'balanced'|'high'|'cinematic';
export const qualityProfiles = {eco:{dpr:1,pixels:900000,fps:30},balanced:{dpr:1.25,pixels:1500000,fps:60},high:{dpr:1.5,pixels:2200000,fps:60},cinematic:{dpr:2,pixels:3500000,fps:60}} as const;
export function pixelRatio(w:number,h:number,dpr:number,quality:Quality):number {
  if(![w,h,dpr].every(n=>Number.isFinite(n)&&n>0))return 1;
  const q=qualityProfiles[quality];return Math.min(dpr,q.dpr,Math.sqrt(q.pixels/(w*h)));
}

// Normalized device coordinates to an unobstructed optical annotation area.
export function annotationProjection(x:number,y:number,z:number,width:number,settled:boolean) {
  const left=(x+1)*50,top=(1-y)*50;
  const visible=settled&&width>1100&&[x,y,z,width].every(Number.isFinite)&&left>43&&left<83&&top>12&&top<72&&z>-1&&z<1;
  return {x:left,y:top,visible};
}
