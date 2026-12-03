// The Art of Building — original parametric ribbon geometry.
// Pure math: no rendering dependencies. Both rendering adapters use this module.
import {mix} from '../core/timeline.ts';
export type Vec3 = [number, number, number];
export type RibbonProfile = 'classic' | 'sculptural';
export interface RibbonOptions {
  modules?: number;
  segments?: number;
  twist?: number;
  profile?: RibbonProfile;
}

const profiles = {
  classic: { heightScale: 1, halfWidth: .25, halfThickness: .034, bandOffset: .17, widthVariation: 0, gap: .007 },
  sculptural: { heightScale: 1.65, halfWidth: .30, halfThickness: .012, bandOffset: .19, widthVariation: .22, gap: .00025 },
} as const;
export interface GeometryModule {band:number;module:number;positions:Float32Array;normals:Float32Array;indices:Uint16Array;wire:Uint16Array;offset:Vec3;}
const TAU = Math.PI * 2;
const add = (a:Vec3,b:Vec3):Vec3=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub = (a:Vec3,b:Vec3):Vec3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul = (a:Vec3,s:number):Vec3=>[a[0]*s,a[1]*s,a[2]*s];
const dot = (a:Vec3,b:Vec3)=>a.reduce((s,x,i)=>s+x*b[i],0);
const cross = (a:Vec3,b:Vec3):Vec3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm = (a:Vec3)=>mul(a,1/(Math.hypot(...a)||1));
export function center(u:number,heightScale=1):Vec3{const r=1.28+.43*Math.cos(3*u);return [r*Math.cos(2*u),heightScale*.43*Math.sin(3*u),r*Math.sin(2*u)];}
export function frame(u:number,twist:number,heightScale=1){
  const c=center(u,heightScale), t=norm(sub(center(u+.0001,heightScale),center(u-.0001,heightScale)));
  const radial:Vec3=[Math.cos(2*u),0,Math.sin(2*u)];
  const n=norm(sub(radial,mul(t,dot(radial,t)))), b=norm(cross(t,n));
  const a=twist*u; const w=add(mul(n,Math.cos(a)),mul(b,Math.sin(a)));
  return {c,t,w,d:norm(cross(t,w))};
}
function point(u:number,side:number,edge:number,band:number,twist:number,profile:RibbonProfile){
  const p=profiles[profile];
  const {c,w,d}=frame(u,twist,p.heightScale);
  const width=p.halfWidth*(1+p.widthVariation*Math.cos(3*u+band*Math.PI/2));
  return add(add(c,mul(w,side*width)),mul(d,(band===0?-p.bandOffset:p.bandOffset)+edge*p.halfThickness));
}
export function createRibbons({modules=12,segments=12,twist=2,profile='classic'}:RibbonOptions={}):GeometryModule[]{
  if(!Number.isInteger(modules)||modules<3||modules>32||!Number.isInteger(segments)||segments<2||segments>40||!Number.isInteger(twist)||twist<0||twist>5)throw new RangeError('Parâmetros geométricos inválidos');
  if(profile!=='classic'&&profile!=='sculptural')throw new RangeError('Perfil geométrico inválido');
  const config=profiles[profile];
  const result:GeometryModule[]=[];
  for(let band=0;band<2;band++)for(let m=0;m<modules;m++){
    const lo=TAU*m/modules+config.gap, hi=TAU*(m+1)/modules-config.gap, mid=(lo+hi)/2;
    const pos:number[]=[], normals:number[]=[], indices:number[]=[], wire:number[]=[];
    const corners:[number,number][]=[[-1,-1],[1,-1],[1,1],[-1,1]];
    const push=(p:Vec3,n:Vec3)=>{pos.push(...p);normals.push(...n);};
    for(let face=0;face<4;face++){
      const a=corners[face], b=corners[(face+1)%4], start=pos.length/3;
      for(let j=0;j<=segments;j++){
        const u=mix(lo,hi,j/segments), pa=point(u,...a,band,twist,profile),pb=point(u,...b,band,twist,profile);
        const tangent=sub(point(u+.0001,...a,band,twist,profile),point(u-.0001,...a,band,twist,profile));
        const normal=norm(cross(sub(pb,pa),tangent));push(pa,normal);push(pb,normal);
        if(j<segments){const k=start+j*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);wire.push(k,k+1,k,k+2,k+1,k+3,k+1,k+2);}
        else wire.push(start+j*2,start+j*2+1);
      }
    }
    for(const [u,sign] of [[lo,-1],[hi,1]]){
      const start=pos.length/3;const normal=mul(frame(u,twist,config.heightScale).t,sign);
      for(const a of corners)push(point(u,...a,band,twist,profile),normal);
      // winding aligned with end normal (w × d = tangent)
      if(sign>0)indices.push(start,start+1,start+2,start,start+2,start+3);else indices.push(start,start+2,start+1,start,start+3,start+2);
      wire.push(start,start+1,start+1,start+2,start+2,start+3,start+3,start,start,start+2);
    }
    const c=center(mid,config.heightScale), radial=norm([c[0],0,c[2]]);
    const offset=add(mul(radial,.32+.12*Math.sin(mid*3)),[0,(band===0?-.34:.34)+.29*Math.sin(mid*2),0]);
    result.push({band,module:m,positions:new Float32Array(pos),normals:new Float32Array(normals),indices:new Uint16Array(indices),wire:new Uint16Array(wire),offset});
  }
  return result;
}
export function summarize(parts:GeometryModule[]){return {modules:parts.length,vertices:parts.reduce((n,p)=>n+p.positions.length/3,0),triangles:parts.reduce((n,p)=>n+p.indices.length/3,0)};}
