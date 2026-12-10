import * as THREE from 'three';

/** Local light, holographic projection and instanced botanical details. */
export function createAtmosphere() {
 const root=new THREE.Group();root.name='NEXUS / optical atmosphere';
 const hologramMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.FrontSide,blending:THREE.AdditiveBlending,uniforms:{time:{value:0},energy:{value:1}},vertexShader:`varying vec3 p;varying vec3 n;varying vec3 v;void main(){p=position;n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,fragmentShader:`varying vec3 p;varying vec3 n;varying vec3 v;uniform float time;uniform float energy;
 void main(){vec3 q=normalize(p);float lat=asin(clamp(q.y,-1.,1.));float lon=atan(q.z,q.x);vec2 grid=vec2(lon*6.,lat*9.);vec2 aa=max(fwidth(grid),vec2(.01));vec2 d=abs(sin(grid));float line=1.-min(smoothstep(.025,.025+aa.x,d.x),smoothstep(.025,.025+aa.y,d.y));float rim=pow(1.-abs(dot(normalize(n),normalize(v))),2.5);float scan=pow(max(0.,cos(p.y*10.-time*1.9)),18.);float alpha=(.10+.32*line+.30*rim+.12*scan)*energy;gl_FragColor=vec4(vec3(.12,.70,1.)*(.65+.6*line+.35*scan),alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const hologram=new THREE.Mesh(new THREE.SphereGeometry(.76,48,32),hologramMaterial);hologram.position.y=3.35;root.add(hologram);
 const shadowMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{strength:{value:.28}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;uniform float strength;void main(){float r=length((u-.5)*2.);float a=pow(max(0.,1.-r*r),3.)*strength;gl_FragColor=vec4(.018,.035,.06,a);}`});
 const shadow=new THREE.Mesh(new THREE.PlaneGeometry(5.0,5.0),shadowMaterial);shadow.rotation.x=-Math.PI/2;shadow.position.y=.552;root.add(shadow);
 // A single instanced mesh replaces hundreds of individual plant objects.
 const leafGeo=new THREE.SphereGeometry(1,8,5);const leafMaterial=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.82,metalness:0});
 const leaves=new THREE.InstancedMesh(leafGeo,leafMaterial,12*18);const transform=new THREE.Object3D(),color=new THREE.Color();
 for(let i=0;i<12;i++){const a=(i+.45)*Math.PI*2/12;for(let j=0;j<18;j++){
   const t=j*2.39996,rad=.11+.24*(j%5)/4,offset=(j%6-2.5)*.24;
   transform.position.set(Math.cos(a)*10.65-Math.sin(a)*offset+Math.cos(t)*rad,.54+.16*(j%4),Math.sin(a)*10.65+Math.cos(a)*offset+Math.sin(t)*rad);
   transform.rotation.set(.55*Math.sin(t),t,.65*Math.cos(t));transform.scale.set(.105+.025*(j%3),.24+.035*(j%4),.055);transform.updateMatrix();leaves.setMatrixAt(i*18+j,transform.matrix);
   color.setHSL(.36+.022*Math.sin(j*3),.34+.08*(j%3),.19+.035*(j%4));leaves.setColorAt(i*18+j,color);
 }}leaves.instanceMatrix.needsUpdate=true;leaves.computeBoundingSphere();root.add(leaves);
 // Analytic local halo: does not require a full-screen post-processing pass.
 const pixels=new Uint8Array(64*64*4);
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
   const r=Math.hypot((x-31.5)/31.5,(y-31.5)/31.5),i=(y*64+x)*4;
   pixels[i]=114;pixels[i+1]=205;pixels[i+2]=255;pixels[i+3]=Math.round(255*Math.max(0,1-r*r)**4);
 }
 const glowTexture=new THREE.DataTexture(pixels,64,64);glowTexture.colorSpace=THREE.SRGBColorSpace;glowTexture.magFilter=THREE.LinearFilter;glowTexture.minFilter=THREE.LinearFilter;glowTexture.needsUpdate=true;
 const glowMaterial=new THREE.SpriteMaterial({map:glowTexture,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.19});
 const glow=new THREE.Sprite(glowMaterial);glow.position.y=3.35;glow.scale.set(3.1,3.1,1);root.add(glow);
 // Sky dome supplies a coherent horizon and subtle upper/lower contrast.
 const skyMaterial=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{dark:{value:0}},vertexShader:`varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 direction;uniform float dark;void main(){vec3 d=normalize(direction);float h=clamp(d.y*.75+.5,0.,1.);vec3 day=mix(vec3(.58,.70,.83),vec3(.18,.38,.57),h);vec3 night=mix(vec3(.035,.075,.13),vec3(.009,.018,.04),h);gl_FragColor=vec4(mix(day,night,dark),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(65,24,16),skyMaterial);sky.renderOrder=-100;root.add(sky);
 const floorLight=new THREE.PointLight(0x89cfff,18,5.5,2);floorLight.position.set(0,.8,0);root.add(floorLight);
 const warm=new THREE.PointLight(0xffb86a,24,8,2);warm.position.set(-4.2,4.1,-2.8);root.add(warm);
 let disposed=false;
 return {root,update(time:number,dark:number,technical:boolean,inspection:number,quality:string){
   hologram.visible=!technical;hologramMaterial.uniforms.time.value=time;hologramMaterial.uniforms.energy.value=.82+.13*inspection+.12*dark;
   hologram.rotation.y=time*.13;shadow.visible=!technical;shadowMaterial.uniforms.strength.value=.33-.12*dark;
   leaves.visible=!technical;glow.visible=!technical&&quality!=='eco';glowMaterial.opacity=.10+.11*dark+.05*inspection;skyMaterial.uniforms.dark.value=dark;floorLight.intensity=(quality==='eco'?6:16)*(1+.35*dark);warm.intensity=quality==='eco'?0:14+18*dark;
 },dispose(){if(disposed)return;disposed=true;for(const mesh of [hologram,shadow,leaves]){mesh.geometry.dispose();mesh.material.dispose();}leaves.dispose();glowTexture.dispose();glowMaterial.dispose();sky.geometry.dispose();skyMaterial.dispose();root.removeFromParent();root.clear();}};
}
