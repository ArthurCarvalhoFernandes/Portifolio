// The Art of Building — original parametric ribbon geometry.
// Pure math: no rendering dependencies. Both rendering adapters use this module.
import {mix} from '../core/timeline.ts';
export type Vec3 = [number, number, number];
export interface RibbonOptions { modules?:number; segments?:number; twist?:number; }
export interface GeometryModule {band:number;module:number;positions:Float32Array;normals:Float32Array;indices:Uint16Array;wire:Uint16Array;offset:Vec3;}
const TAU = Math.PI * 2;
const add = (a:Vec3,b:Vec3):Vec3=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub = (a:Vec3,b:Vec3):Vec3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul = (a:Vec3,s:number):Vec3=>[a[0]*s,a[1]*s,a[2]*s];
const dot = (a:Vec3,b:Vec3)=>a.reduce((s,x,i)=>s+x*b[i],0);
const cross = (a:Vec3,b:Vec3):Vec3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm = (a:Vec3)=>mul(a,1/(Math.hypot(...a)||1));
export function center(u:number):Vec3{const r=1.28+.43*Math.cos(3*u);return [r*Math.cos(2*u),.43*Math.sin(3*u),r*Math.sin(2*u)];}
export function frame(u:number,twist:number){
  const c=center(u), t=norm(sub(center(u+.0001),center(u-.0001)));
  const radial:Vec3=[Math.cos(2*u),0,Math.sin(2*u)];
  const n=norm(sub(radial,mul(t,dot(radial,t)))), b=norm(cross(t,n));
  const a=twist*u; const w=add(mul(n,Math.cos(a)),mul(b,Math.sin(a)));
  return {c,t,w,d:norm(cross(t,w))};
}
function point(u:number,side:number,edge:number,band:number,twist:number){
  const {c,w,d}=frame(u,twist);
  return add(add(c,mul(w,side*.25)),mul(d,(band===0?-.17:.17)+edge*.034));
}
export function createRibbons({modules=12,segments=12,twist=2}:RibbonOptions={}):GeometryModule[]{
  if(!Number.isInteger(modules)||modules<3||modules>32||!Number.isInteger(segments)||segments<2||segments>40||!Number.isInteger(twist)||twist<0||twist>5)throw new RangeError('Parâmetros geométricos inválidos');
  const result:GeometryModule[]=[];
  for(let band=0;band<2;band++)for(let m=0;m<modules;m++){
    const lo=TAU*m/modules+.007, hi=TAU*(m+1)/modules-.007, mid=(lo+hi)/2;
    const pos:number[]=[], normals:number[]=[], indices:number[]=[], wire:number[]=[];
    const corners:[number,number][]=[[-1,-1],[1,-1],[1,1],[-1,1]];
    const push=(p:Vec3,n:Vec3)=>{pos.push(...p);normals.push(...n);};
    for(let face=0;face<4;face++){
      const a=corners[face], b=corners[(face+1)%4], start=pos.length/3;
      for(let j=0;j<=segments;j++){
        const u=mix(lo,hi,j/segments), pa=point(u,...a,band,twist),pb=point(u,...b,band,twist);
        const tangent=sub(point(u+.0001,...a,band,twist),point(u-.0001,...a,band,twist));
        const normal=norm(cross(sub(pb,pa),tangent));push(pa,normal);push(pb,normal);
        if(j<segments){const k=start+j*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);wire.push(k,k+1,k,k+2,k+1,k+3,k+1,k+2);}
        else wire.push(start+j*2,start+j*2+1);
      }
    }
    for(const [u,sign] of [[lo,-1],[hi,1]]){
      const start=pos.length/3;const normal=mul(frame(u,twist).t,sign);
      for(const a of corners)push(point(u,...a,band,twist),normal);
      // winding aligned with end normal (w × d = tangent)
      if(sign>0)indices.push(start,start+1,start+2,start,start+2,start+3);else indices.push(start,start+2,start+1,start,start+3,start+2);
      wire.push(start,start+1,start+1,start+2,start+2,start+3,start+3,start,start,start+2);
    }
    const c=center(mid), radial=norm([c[0],0,c[2]]);
    const offset=add(mul(radial,.32+.12*Math.sin(mid*3)),[0,(band===0?-.34:.34)+.29*Math.sin(mid*2),0]);
    result.push({band,module:m,positions:new Float32Array(pos),normals:new Float32Array(normals),indices:new Uint16Array(indices),wire:new Uint16Array(wire),offset});
  }
  return result;
}
export function summarize(parts:GeometryModule[]){return {modules:parts.length,vertices:parts.reduce((n,p)=>n+p.positions.length/3,0),triangles:parts.reduce((n,p)=>n+p.indices.length/3,0)};}
