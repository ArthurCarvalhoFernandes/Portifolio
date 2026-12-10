/** Closed, indexed, dimensioned rectangular twisted duct. Dimensions in mm. */
export interface Parameters {length:number;width:number;height:number;twist:number;segments:number;}
export const defaultParameters:Parameters={length:240,width:100,height:65,twist:90,segments:24};
export function createDuct(p:Parameters){
 if(![p.length,p.width,p.height,p.twist,p.segments].every(Number.isFinite)||p.length<100||p.length>500||p.width<40||p.width>180||p.height<30||p.height>140||Math.abs(p.twist)>180||!Number.isInteger(p.segments)||p.segments<4||p.segments>80)throw new RangeError('Invalid geometry parameters');
 const vertices:number[]=[],indices:number[]=[];
 for(let i=0;i<=p.segments;i++){
  const u=i/p.segments,a=p.twist*Math.PI/180*u,c=Math.cos(a),s=Math.sin(a);
  for(const [x,y] of [[-p.width/2,-p.height/2],[p.width/2,-p.height/2],[p.width/2,p.height/2],[-p.width/2,p.height/2]])vertices.push(c*x-s*y,s*x+c*y,(u-.5)*p.length);
 }
 for(let i=0;i<p.segments;i++)for(let j=0;j<4;j++){const a=4*i+j,b=4*i+(j+1)%4;indices.push(a,b,b+4,a,b+4,a+4);}
 const k=p.segments*4;indices.push(0,2,1,0,3,2,k,k+1,k+2,k,k+2,k+3);
 let area=0,volume=0;
 for(let i=0;i<indices.length;i+=3){const [a,b,c]=indices.slice(i,i+3).map(k=>vertices.slice(k*3,k*3+3));const u=b.map((v,j)=>v-a[j]),v=c.map((v,j)=>v-a[j]);area+=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])/2;volume+=(a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6;}
 return {vertices,indices,area,volume:Math.abs(volume)};
}
export function exportObj(mesh:ReturnType<typeof createDuct>){const lines=['# NEXUS / OPTIC — parametric solid, units mm','o nexus_parametric'];for(let i=0;i<mesh.vertices.length;i+=3)lines.push('v '+mesh.vertices.slice(i,i+3).map(x=>x.toFixed(6)).join(' '));for(let i=0;i<mesh.indices.length;i+=3)lines.push('f '+mesh.indices.slice(i,i+3).map(x=>x+1).join(' '));return lines.join('\n')+'\n';}
