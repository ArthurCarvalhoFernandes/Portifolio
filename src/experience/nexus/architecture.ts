import * as THREE from 'three';
import {createSculpturalRib,createPodiumShell} from './architectural-forms.ts';

// Geometry recipe migrated from the approved NEXUS prototype. Batches share material and transform.
export const exhibitAngles = [0, 1.65, 2.95, 4.22, 5.43] as const;
const tau = Math.PI * 2;
const add = (a:number[],b:number[]) => a.map((x,i)=>x+b[i]);
const sub = (a:number[],b:number[]) => a.map((x,i)=>x-b[i]);
const scale = (a:number[],s:number) => a.map(x=>x*s);
const cross = (a:number[],b:number[]) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm = (a:number[]) => scale(a,1/(Math.hypot(...a)||1));
type Kind = 'static'|'arch'|'gyro'|'orb'|'orbital'|'holo'|'labgyro'|'observatory';
export interface Assembly { mesh: THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>; kind:Kind; axis:number; angle:number; a:number; }
export function createArchitecture() {
  const root = new THREE.Group();
  const assemblies: Assembly[] = [];
  let positions:number[] = [], normals:number[] = [];
  function tri(a:number[],b:number[],c:number[],na?:number[],nb?:number[],nc?:number[]) {
    const n=norm(cross(sub(b,a),sub(c,a)));
    for (const [p,nn] of [[a,na||n],[b,nb||n],[c,nc||n]]) { positions.push(...p); normals.push(...nn); }
  }
  function quad(a:number[],b:number[],c:number[],d:number[],n?:number[]) { tri(a,b,c,n,n,n); tri(a,c,d,n,n,n); }
  function mesh(color:number[],emit=0,metal=.3,kind:Kind='static',extra:{axis?:number;angle?:number;a?:number}={}) {
    if (!positions.length) return;
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    const tint=new THREE.Color().setRGB(color[0],color[1],color[2],THREE.SRGBColorSpace);
    const material=new THREE.MeshStandardMaterial({color:tint,metalness:metal*.80,roughness:metal>.6?.29:.48,emissive:tint,emissiveIntensity:emit*2.0,side:THREE.DoubleSide});
    const object=new THREE.Mesh(geo,material);
    root.add(object);
    object.receiveShadow=kind==='static';
    object.castShadow=kind==='gyro';
    assemblies.push({mesh:object,kind,axis:extra.axis??0,angle:extra.angle??0,a:extra.a??0});
    if(kind==='arch') object.rotation.y=extra.angle??0;
    positions=[];normals=[];
  }
function appendGeometry(source:THREE.BufferGeometry){
  const g=source.index?source.toNonIndexed():source;
  positions.push(...Array.from(g.getAttribute('position').array));
  normals.push(...Array.from(g.getAttribute('normal').array));
  if(g!==source)g.dispose();source.dispose();
}
function ring(r:number,w:number,y:number,h:number,start=0,end=tau,steps=96,cy=0,cx=0){let p=(a:number,R:number,Y:number)=>[cx+Math.cos(a)*R,Y+cy,Math.sin(a)*R];for(let i=0;i<steps;i++){let a=start+(end-start)*i/steps,b=start+(end-start)*(i+1)/steps,ri=r-w/2,ro=r+w/2;let A=p(a,ri,y),B=p(b,ri,y),C=p(b,ro,y),D=p(a,ro,y),E=p(a,ri,y-h),F=p(b,ri,y-h),G=p(b,ro,y-h),H=p(a,ro,y-h);if(ri<.00001){tri(A,C,D,[0,1,0],[0,1,0],[0,1,0]);tri(H,G,E,[0,-1,0],[0,-1,0],[0,-1,0]);}else{quad(A,B,C,D,[0,1,0]);quad(B,A,E,F);quad(H,G,F,E,[0,-1,0]);}quad(D,C,G,H);if(end-start<tau-.00001){if(i===0)quad(A,D,H,E);if(i===steps-1)quad(C,B,F,G)}}}
function box(x:number,y:number,z:number,w:number,h:number,d:number,a=0){let p=(i:number,j:number,k:number)=>[x+i*w/2*Math.cos(a)+k*d/2*Math.sin(a),y+j*h/2,z-i*w/2*Math.sin(a)+k*d/2*Math.cos(a)];let A=p(-1,-1,-1),B=p(1,-1,-1),C=p(1,-1,1),D=p(-1,-1,1),E=p(-1,1,-1),F=p(1,1,-1),G=p(1,1,1),H=p(-1,1,1);quad(E,H,G,F);quad(A,B,C,D);quad(A,E,F,B);quad(B,F,G,C);quad(C,G,H,D);quad(D,H,E,A)}
function tube(fn:(t:number)=>number[],width:number,depth:number,steps=60){let prev:number[][]|null=null;for(let j=0;j<=steps;j++){let t=j/steps,p=fn(t),dir=norm(sub(fn(t+.0001),fn(t-.0001))),side=norm(cross(dir,[0,0,1]));if(Math.hypot(...side)<.01)side=norm(cross(dir,[0,1,0]));let up=norm(cross(side,dir));let q=[add(add(p,scale(side,width/2)),scale(up,depth/2)),add(add(p,scale(side,-width/2)),scale(up,depth/2)),add(add(p,scale(side,-width/2)),scale(up,-depth/2)),add(add(p,scale(side,width/2)),scale(up,-depth/2))];if(prev)for(let k=0;k<4;k++)quad(prev[k],q[k],q[(k+1)%4],prev[(k+1)%4]);else quad(q[0],q[1],q[2],q[3]);if(j===steps)quad(q[3],q[2],q[1],q[0]);prev=q}}
const titanium=[.72,.79,.85],white=[.88,.92,.95],slate=[.22,.32,.42],blue=[.055,.24,.67],cyan=[.16,.73,1.];
// The concourse: large continuous architecture with elevated walkways, structural ribs and service details.
const graphite=[.095,.15,.22], glass=[.34,.58,.72], amber=[1.,.54,.19], green=[.16,.34,.26];
function sphere(r:number,lat=14,lon=28){const p=(a:number,b:number)=>[r*Math.sin(a)*Math.cos(b),r*Math.cos(a),r*Math.sin(a)*Math.sin(b)];for(let i=0;i<lat;i++)for(let j=0;j<lon;j++){const a=i*Math.PI/lat,b=(i+1)*Math.PI/lat,c=j*tau/lon,d=(j+1)*tau/lon;let A=p(a,c),B=p(b,c),C=p(b,d),D=p(a,d);tri(A,B,C,norm(A),norm(B),norm(C));tri(A,C,D,norm(A),norm(C),norm(D))}}
function radial(a:number,r:number,y:number,w:number,h:number,d:number){box(Math.cos(a)*r,y,Math.sin(a)*r,w,h,d,-a)}
function panel(a:number,r:number,y:number,w:number,h:number){radial(a,r,y,.12,h,w)}
// Broad ceramic floor, machined joints, radial paths, inset light rails.
ring(1.8,3.6,-.08,.08,0,tau,64);mesh([.58,.66,.73],0,.25);
for(let j=0;j<10;j++){let lo=1.81+j*1.61,hi=lo+1.595;for(let i=0;i<40;i++){let a=i*tau/40+.0015,b=(i+1)*tau/40-.0015;ring((lo+hi)/2,hi-lo,-.08,.04,a,b,3)}}mesh([.69,.77,.83],0,.25);
for(let r of [3.44,5.8,9.8,13.2,16.5])ring(r,.045,-.035,.02,0,tau,80);mesh(slate,0,.4);
for(let i=0;i<16;i++){let a=i*tau/16;ring(5.8,.035,-.01,.012,a+.035,a+tau/16-.035,7);ring(12.6,.045,-.01,.012,a+.045,a+tau/16-.045,7)}mesh(cyan,.92,.1);
// Rear panoramic glazing, titanium window dividers and distant city silhouette.
for(let i=0;i<40;i++){let a=i*tau/40;ring(17.1,.18,10.7,1.3,a+.012,a+tau/40-.012,4);ring(17.1,.18,1.35,.95,a+.012,a+tau/40-.012,4);radial(a,17,5.5,.18,10.2,.10)}mesh([.32,.50,.66],0,.35);
for(let i=0;i<40;i++){let a=i*tau/40;radial(a,16.8,5.6,.28,10.5,.26)}mesh(white,0,.58);
for(let y of [1.0,5.8,10.5]){ring(16.8,.35,y,.22,0,tau,96)}mesh(slate,0,.6);
for(let i=0;i<42;i++){let a=i*tau/42+.12,r=21+3*Math.sin(i*7.1),h=2.7+8.1*(.5+.5*Math.sin(i*13.7));radial(a,r,h/2,1.25,h,1.5);radial(a,r,h+.32,.9,.64,1.15);radial(a,r,h+.94,.12,1.2,.12)}mesh([.34,.48,.61],0,.42);
for(let i=0;i<42;i++){let a=i*tau/42+.12,r=21+3*Math.sin(i*7.1),h=2.7+8.1*(.5+.5*Math.sin(i*13.7));for(let j=.55;j<h-.35;j+=.75)radial(a,r-.64,j,.025,.07,.95)}mesh([.49,.80,.94],.55,.1);
// Three elevated public galleries, segmented balustrades, underside structures.
for(let k=0;k<2;k++){let y=3.9+k*3.6,r=13.8+k*.85;ring(r,3.8,y,.42,0,tau,100);ring(r-1.9,.26,y+.12,.32,0,tau,100);ring(r+1.8,.21,y+.12,.32,0,tau,100)}mesh(white,0,.55);
for(let k=0;k<2;k++){let y=3.9+k*3.6,r=13.8+k*.85;ring(r-1.96,.13,y-.15,.18,0,tau,100);ring(r-1.75,.06,y+.17,.07,0,tau,100);ring(r-1.9,.07,y+1.02,.08,0,tau,100);for(let i=0;i<64;i++){let a=i*tau/64;radial(a,r-1.9,y+.59,.055,.84,.06)}}mesh(graphite,0,.6);
for(let k=0;k<2;k++){let y=3.9+k*3.6,r=13.8+k*.85;ring(r-1.94,.05,y-.24,.065,0,tau,100)}mesh(cyan,.95,.1);
// Transparent architectural balustrades, recessed into the existing rails.
for(let k=0;k<2;k++){let y=3.9+k*3.6,r=13.8+k*.85;for(let i=0;i<32;i++){let a=i*tau/32;ring(r-1.91,.026,y+.94,.66,a+.018,a+tau/32-.018,5)}}
mesh(glass,0,.15);
const glazing=assemblies.at(-1)!.mesh.material;glazing.transparent=true;glazing.opacity=.23;glazing.depthWrite=false;glazing.roughness=.13;
// Tall, sculptural, curved structural ribs, with recessed luminous inner strips.
for(let i=0;i<12;i++){
 let a=i*tau/12+.12;appendGeometry(createSculpturalRib(56,16,Math.sin(i*1.8)));mesh(white,0,.52,'arch',{angle:a});
 const curve=(t:number)=>[15.6-9.1*t*t-.24, .12+10.65*t,0];
 tube(curve,.075,.10,48);mesh(cyan,.85,.2,'arch',{angle:a});
 // Inlaid secondary spine. It follows the supporting member rather than floating in space.
 tube(t=>[15.6-9.1*t*t+.38,.12+10.65*t,.14],.16,.16,48);mesh(titanium,0,.83,'arch',{angle:a});
}
ring(7.2,1.25,11.0,.52,0,tau,100);ring(6.4,.21,10.65,.15,0,tau,96);mesh(titanium,0,.7);ring(6.5,.08,10.56,.035,0,tau,96);mesh(cyan,.98,.1);
// Planters and greenery, architectural details that contrast with the metallic environment.
for(let i=0;i<12;i++){let a=(i+.45)*tau/12;radial(a,10.65,.22,1.1,.48,2.15);radial(a,10.65,.48,.94,.12,1.92)}mesh(titanium,0,.5);

// Core podium, tiered ring structure, vents and luminous segments.
appendGeometry(createPodiumShell());mesh(graphite,0,.83);
for(let i=0;i<16;i++){let a=i*tau/16;ring(3.17,.37,.14,.13,a+.05,a+tau/16-.05,6);ring(2.83,.31,.28,.13,a+.05,a+tau/16-.05,6)}mesh(titanium,0,.7);
for(let i=0;i<24;i++){let a=i*tau/24;ring(2.38,.07,.43,.03,a+.03,a+tau/24-.03,5);ring(3.29,.04,.16,.03,a+.03,a+tau/24-.03,5)}mesh(cyan,.98,.1);
for(let i=0;i<8;i++){let a=i*tau/8;radial(a,2.75,.39,.11,.12,.4)}mesh(amber,.9,.1);
// Gyroscopic nucleus: three independently moving mechanical armatures.
for(let k=0;k<3;k++){let r=2.25+k*.28;for(let i=0;i<12;i++){let a=i*tau/12;ring(r,.23,.06,.12,a+.023,a+tau/12-.023,8);ring(r+.15,.08,.02,.07,a+.08,a+tau/12-.08,6)}mesh(k===1?slate:titanium,0,.9,'gyro',{axis:k});for(let i=0;i<12;i++){let a=i*tau/12;ring(r,.055,.085,.025,a+.055,a+tau/12-.055,8)}mesh(k===1?amber:cyan,.98,.2,'gyro',{axis:k});}
sphere(.47);mesh([.10,.54,.88],.90,.45,'orb');
for(let k=0;k<4;k++){ring(.89+k*.065,.025,0,.018,0,tau,64);mesh(cyan,.98,.1,'orbital',{axis:k});}
// Four distinct exhibits connected by radial corridors. Each is oriented towards the central atrium.

for(let i=1;i<5;i++){let a=exhibitAngles[i],r=8.4;radial(a,r,.11,3.8,.32,4.8);radial(a,r,.32,3.4,.15,4.3);mesh(i%2?graphite:titanium,0,.5);radial(a,r-1.77,.41,.06,.03,4.1);mesh(i%2?amber:cyan,.95,.1);}
// Engineering: upright cutaway banks, conduits and stepped machines.
{let a=exhibitAngles[1];for(let j=-2;j<=2;j++){let b=a+j*.105;radial(b,9.0,1.45,.55,2.7,.64);radial(b,9.0,2.95,.85,.3,.85);radial(b,8.69,1.48,.09,1.9,.32)}mesh(titanium,0,.8);for(let j=-2;j<=2;j++){let b=a+j*.105;radial(b,8.64,1.48,.035,1.7,.21);radial(b,9,3.14,.70,.04,.7)}mesh(cyan,.95,.1);}
// Archive: layered exhibit panels, luminous frame and inset display bands.
{let a=exhibitAngles[2];for(let j=-1;j<=1;j++){let b=a+j*.18;panel(b,9.3,2.0,1.6,2.7);radial(b,9.3,.59,.60,.24,1.76)}mesh(graphite,0,.55);for(let j=-1;j<=1;j++){let b=a+j*.18;panel(b,9.20,2.1,1.32,2.2)}mesh([.13,.36,.53],.18,.4);for(let j=-1;j<=1;j++){let b=a+j*.18;for(let k=0;k<5;k++)radial(b,9.13,1.25+k*.32,.025,.055,1.02-k*.08)}mesh(cyan,.93,.1);}
// Playground: experiment station with an independent gyroscope on a table.
{let a=exhibitAngles[3];radial(a,8.8,.85,1.7,1.05,2.5);radial(a,8.8,1.43,2.05,.16,2.8);mesh(graphite,0,.65);radial(a,8.8,1.53,1.78,.035,2.5);mesh([.13,.40,.60],.5,.1);for(let k=0;k<3;k++){ring(.80+k*.18,.052,0,.035,0,tau,48);mesh(cyan,.97,.1,'labgyro',{axis:k,a});}sphere(.35,10,20);mesh(amber,.8,.3,'labgyro',{axis:3,a});}
// Observatory: raised crescent lounge with panoramic frame and horizon light.
{let a=exhibitAngles[4];for(let j=-2;j<=2;j++){let b=a+j*.09;radial(b,9.0,.69,1.1,.43,.7);radial(b,9.43,1.0,.25,.8,.7)}mesh([.36,.47,.59],0,.35);for(let j=-2;j<=2;j++){let b=a+j*.09;radial(b,10.2,2.30,.09,3.3,.035)}mesh(titanium,0,.6);ring(10.2,.08,4.0,.05,a-.27,a+.27,18);mesh(cyan,.93,.1);}
// IMMERSIVE: secondary architecture, panelized sky canopy and engineering details.
// Curved balcony fascia and tapered secondary trusses: architectural rather than decorative.
for(let k=0;k<2;k++){let y=3.9+k*3.6,r=13.8+k*.85;for(let i=0;i<24;i++){let a=i*tau/24;ring(r-1.63,.42,y-.41,.23,a+.025,a+tau/24-.025,7);radial(a,r-1.36,y-.63,.78,.17,.20)}}mesh(titanium,0,.70);
for(let i=0;i<16;i++){let a=i*tau/16+.18;ring(8.6,.16,10.9,.18,a+.02,a+tau/16-.02,7);ring(10.1,.21,11.4,.18,a+.02,a+tau/16-.02,7);radial(a,9.4,11.2,3.1,.14,.12)}mesh(slate,0,.65);
for(let i=0;i<16;i++){let a=i*tau/16+.18;ring(8.6,.04,10.78,.04,a+.05,a+tau/16-.05,7)}mesh(cyan,.95,.1);
// Sculptural suspended ramps on two sides of the atrium, with illuminated undersides.
for(let i=0;i<2;i++){let a=3.0+i*1.5;const ramp=(t:number)=>{let b=a+t*.92,r=11.8-2.2*Math.sin(t*Math.PI);return [r*Math.cos(b),1.15+2.55*t,r*Math.sin(b)]};tube(ramp,1.15,.24,42);mesh(white,0,.65);tube(t=>add(ramp(t),[0,-.15,0]),.14,.035,42);mesh(cyan,.94,.1);}
// Floor paths to real destinations: radial optical guidance tracks.
for(let i=1;i<5;i++){let a=exhibitAngles[i];for(let j=0;j<9;j++){let r=3.65+j*.43;radial(a,r,-.007,.29,.025,.055)}}mesh(cyan,.96,.1);
// Fine mechanical shell around the central podium; repeated vents, bolts and amber insets.
for(let i=0;i<32;i++){let a=i*tau/32;radial(a,3.04,.28,.16,.20,.16);radial(a,2.66,.51,.13,.10,.10);radial(a,2.15,.53,.09,.055,.10)}mesh(titanium,0,.85);
for(let i=0;i<24;i++){let a=i*tau/24;radial(a,3.13,.29,.035,.10,.055)}mesh(amber,.95,.1);
// Mechanical ribs and inner energy strips attached to rotating gyroscopic assemblies.
for(let k=0;k<3;k++){let r=2.25+k*.28;for(let i=0;i<12;i++){let a=i*tau/12;radial(a,r+.22,-.04,.18,.19,.28);radial(a,r-.16,-.035,.12,.15,.21);ring(r-.18,.04,-.065,.04,a+.065,a+tau/12-.065,7)}mesh(k===1?graphite:white,0,.88,'gyro',{axis:k});for(let i=0;i<12;i++){let a=i*tau/12;radial(a,r+.24,.065,.05,.032,.13)}mesh(k===1?amber:cyan,.98,.1,'gyro',{axis:k});}
// Holographic navigation sphere: three-dimensional latitude and longitude traces.
for(let k=0;k<7;k++){let y=(k-3)*.19,r=Math.sqrt(.82*.82-y*y);ring(r,.013,y,.012,0,tau,48)}mesh(cyan,.97,.1,'holo',{axis:0});
for(let k=0;k<6;k++){ring(.83,.014,0,.014,0,tau,48);mesh(cyan,.94,.1,'holo',{axis:k+1})}
// Archive terminals: actual project entry points are provided by the accessible HTML index.
{let a=exhibitAngles[2];for(let j=-1;j<=1;j++){let b=a+j*.18;radial(b,8.13,.94,.55,.19,1.3);radial(b,8.22,.55,.25,.75,.36)}mesh(titanium,0,.7);for(let j=-1;j<=1;j++){let b=a+j*.18;radial(b,8.13,1.05,.43,.025,1.05)}mesh(cyan,.85,.1);}
// Observatory layered panorama with suspended orbital model.
{let a=exhibitAngles[4];ring(10.8,.12,3.9,.12,a-.34,a+.34,24);ring(10.8,.12,1.0,.12,a-.34,a+.34,24);for(let j=-3;j<=3;j++)radial(a+j*.1,10.8,2.45,.17,3.0,.11);mesh(white,0,.68);for(let k=0;k<3;k++){ring(.57+k*.21,.027,0,.025,0,tau,48);mesh(cyan,.9,.1,'observatory',{axis:k,a});}}


// Distinct architectural frames for the four wings. Two finish layers, one light guide.
for(let i=1;i<5;i++){
 const a=exhibitAngles[i],r=10.8;
 const frame=(t:number)=>{const u=(t-.5)*Math.PI;const x=r+.38*Math.sin(Math.PI*t),z=2.55*Math.sin(u);return [x*Math.cos(a)-z*Math.sin(a),.5+4.7*Math.cos(u),x*Math.sin(a)+z*Math.cos(a)];};
 tube(frame,.34,.29,48);mesh(i%2?slate:white,0,.73);
 tube(t=>add(frame(t),[-.16*Math.cos(a),0,-.16*Math.sin(a)]),.06,.045,48);mesh(i%2?amber:cyan,.84,.15);
}
// Service seams in the podium shell and engraved annular rails.
for(let i=0;i<24;i++){let a=i*tau/24;ring(3.01,.052,.285,.026,a+.018,a+tau/24-.018,5)}mesh(titanium,0,.85);
  return {root,assemblies,dispose(){for(const {mesh} of assemblies){mesh.geometry.dispose();mesh.material.dispose();}root.removeFromParent();root.clear();}};
}
