import * as THREE from 'three';
/** Authored, continuous elliptical superellipse ribs. No external models. */
export function createSculpturalRib(segments=56,sides=16,variation=0) {
  const vertices:number[]=[], indices:number[]=[];
  const center=(t:number)=>new THREE.Vector3(15.6-9.1*t*t+variation*.38*Math.sin(Math.PI*t),.12+10.65*t,0);
  const shape=(u:number)=>Math.sign(u)*Math.pow(Math.abs(u),.72);
  for(let j=0;j<=segments;j++){
    const t=j/segments,p=center(t),tangent=center(t+.0001).sub(center(t-.0001)).normalize();
    const radial=new THREE.Vector3(tangent.y,-tangent.x,0), width=.28+.32*Math.sin(Math.PI*t)+.16*(1-t),depth=.21+.14*Math.sin(Math.PI*t);
    for(let k=0;k<sides;k++){
      const a=k/sides*Math.PI*2;
      const v=p.clone().addScaledVector(radial,shape(Math.cos(a))*width).add(new THREE.Vector3(0,0,shape(Math.sin(a))*depth));
      vertices.push(v.x,v.y,v.z);
    }
  }
  for(let j=0;j<segments;j++)for(let k=0;k<sides;k++){
    const a=j*sides+k,b=j*sides+(k+1)%sides,c=b+sides,d=a+sides;
    indices.push(a,d,b,b,d,c);
  }
  // Cap ends, with opposite winding at the two ends.
  for(let k=1;k<sides-1;k++){indices.push(0,k,k+1);const a=segments*sides;indices.push(a,a+k+1,a+k);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
/** Profile of the stepped pedestal; curved chamfers catch highlights instead of hard edges. */
export function createPodiumShell(){
 const profile=[[0,.02],[2.86,.02],[3.04,.06],[3.19,.15],[3.22,.20],[3.18,.26],[2.94,.30],[2.88,.38],[2.67,.43],[2.59,.49],[2.56,.54],[0,.54]];
 const g=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),112);g.computeBoundingSphere();return g;
}
