import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createArchitecture } from './architecture';
import { createParametricSculpture } from '../rendering/three/geometry';
import { formationRemaining, FORMATION_DURATION } from '../core/formation.ts';
import { sectorPose, interpolatePose, pixelRatio, qualityProfiles, type Pose, type Quality } from '../core/spatial.ts';
export interface Telemetry { fps:number; triangles:number; calls:number; width:number; height:number; }
export interface Settings {sector:number; reduced:boolean; quality:Quality; technical:boolean; spread:number; replay:number;}
export function createNexusRuntime(container:HTMLElement,initial:Settings,onStats:(s:Telemetry)=>void,onLost:()=>void) {
  const scene=new THREE.Scene();
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false});
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
  const camera=new THREE.PerspectiveCamera(58,1,.1,100);
  const architecture=createArchitecture();scene.add(architecture.root);
  const sculpture=createParametricSculpture({profile:'sculptural'});scene.add(sculpture.group);sculpture.group.position.y=3.35;sculpture.group.scale.setScalar(1.12);
  const room=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),env=pmrem.fromScene(room,.04);scene.environment=env.texture;room.dispose();pmrem.dispose();
  const ambient=new THREE.HemisphereLight(0xe9f6ff,0x334456,2.2);scene.add(ambient);
  const key=new THREE.DirectionalLight(0xe6f5ff,3);key.position.set(-5,10,8);scene.add(key);
  const fill=new THREE.DirectionalLight(0x8fc8ff,1.4);fill.position.set(8,5,-6);scene.add(fill);
  const coreLight=new THREE.PointLight(0x60cfff,28,9,2);coreLight.position.set(0,3.35,0);scene.add(coreLight);
  const blue=new THREE.Color('#b5c9d9'),dark=new THREE.Color('#0c1c30');scene.background=blue.clone();scene.fog=new THREE.FogExp2(blue.clone(),.025);
  let settings={...initial},disposed=false,raf=0,dirty=true,last=0,lastDraw=0,elapsed=0,formation=initial.reduced?FORMATION_DURATION:0,labAge=1.4;
  let pose=sectorPose(initial.sector,container.clientWidth<=850),from:Pose=pose,to:Pose=pose,travel=1,frames=0,statsTime=performance.now();
  let pointerX=0,pointerY=0;
  const size=new THREE.Vector2();
  const offsets=sculpture.modules.map(m=>new THREE.Vector3(...m.offset));
  function resize(){if(disposed)return;const w=Math.max(1,container.clientWidth),h=Math.max(1,container.clientHeight),mobile=w<=850;camera.aspect=w/h;camera.fov=mobile?68:58;camera.updateProjectionMatrix();camera.projectionMatrix.elements[8]=mobile?0:-.40;camera.projectionMatrix.elements[9]=0;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();renderer.setPixelRatio(pixelRatio(w,h,window.devicePixelRatio||1,settings.quality));renderer.setSize(w,h,false);to=sectorPose(settings.sector,mobile);from=pose;travel=settings.reduced?1:0;if(settings.reduced)pose=to;dirty=true;schedule();}
  function apply(){const d=pose.dark;camera.position.set(...pose.eye);if(!settings.reduced){camera.position.x+=pointerX;camera.position.y+=pointerY;}camera.lookAt(...pose.target);(scene.background as THREE.Color).copy(blue).lerp(dark,d);(scene.fog as THREE.FogExp2).color.copy(scene.background as THREE.Color);ambient.intensity=2.2-1.55*d;key.intensity=3-2.35*d;fill.intensity=1.4-.45*d;scene.environmentIntensity=.9-.5*d;sculpture.group.rotation.y=.18+Math.sin(elapsed*.33)*.14;sculpture.group.position.y=3.35+Math.sin(elapsed*.55)*.09;
    sculpture.meshes.forEach((m,i)=>{const mod=sculpture.modules[i],remaining=formationRemaining(formation,mod.module*2+mod.band,24);m.position.copy(offsets[i]).multiplyScalar(1.6*remaining+(settings.sector===1?.65:0));});
    for(const a of architecture.assemblies){const {mesh,kind,axis:k}=a;if(kind==='static'||kind==='arch')continue;mesh.position.set(0,3.35,0);mesh.rotation.set(0,0,0);const gyro=(t:number)=>mesh.rotation.set(.70+k*.56+t*.08,k*.75+t*(k===1?-.19:.15),0,'YXZ');if(kind==='gyro')gyro(elapsed);if(kind==='orbital')gyro(elapsed*.8);if(kind==='holo'){mesh.rotation.y=k*Math.PI/6+elapsed*.2;mesh.rotation.x=k?Math.PI/2:0;}if(kind==='labgyro'){const gap=k===3?0:(1-Math.min(1,labAge/1.4))*.75+settings.spread*.43;const off=gap*(k-1);mesh.position.set(Math.cos(a.a)*8.8+Math.sin(a.a)*off,2.55+(k===1?gap*.4:0),Math.sin(a.a)*8.8-Math.cos(a.a)*off);gyro(elapsed*(.5+settings.spread*2));}if(kind==='observatory'){mesh.position.set(Math.cos(a.a)*9.4,2.35,Math.sin(a.a)*9.4);gyro(elapsed*.4);}}
  }
  function schedule(){if(!disposed&&!raf&&!document.hidden)raf=requestAnimationFrame(frame);}
  function frame(now:number){raf=0;if(disposed||document.hidden)return;const dt=last?Math.min(.1,(now-last)/1000):0;last=now;if(!settings.reduced){elapsed+=dt;formation=Math.min(FORMATION_DURATION,formation+dt);labAge+=dt;travel=Math.min(1,travel+dt/1.35);pose=interpolatePose(from,to,travel);}
    if(dirty||(!settings.reduced&&now-lastDraw>=1000/qualityProfiles[settings.quality].fps-1)){apply();try{renderer.render(scene,camera);}catch(error){console.warn('[NEXUS] Render failed:',error);onLost();return;}lastDraw=now;dirty=false;frames++;if(now-statsTime>=750||settings.reduced){renderer.getDrawingBufferSize(size);onStats({fps:settings.reduced?0:Math.round(frames*1000/Math.max(1,now-statsTime)),triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,width:size.x,height:size.y});statsTime=now;frames=0;}}
    if(!settings.reduced)schedule();
  }
  function update(next:Settings){if(disposed)return;const old=settings;settings={...next};if(old.sector!==next.sector){from=pose;to=sectorPose(next.sector,container.clientWidth<=850);travel=0;}if(next.replay!==old.replay){if(next.sector===3)labAge=0;else formation=0;}if(next.reduced){pose=to;travel=1;formation=FORMATION_DURATION;labAge=1.4;}if(old.reduced!==next.reduced){last=0;frames=0;statsTime=performance.now();}if(old.technical!==next.technical){for(const a of architecture.assemblies)a.mesh.material.wireframe=next.technical;for(const m of sculpture.meshes)m.material.wireframe=next.technical;}if(old.quality!==next.quality)resize();dirty=true;schedule();}
  const move=(e:PointerEvent)=>{if(e.pointerType==='mouse'&&!settings.reduced){pointerX=(e.clientX/window.innerWidth-.5)*.22;pointerY=(e.clientY/window.innerHeight-.5)*.12;}};
  const visibility=()=>{last=0;if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;}else{dirty=true;schedule();}};
  const lost=()=>{onLost();};
  renderer.domElement.addEventListener('webglcontextlost',lost);container.append(renderer.domElement);const observer=new ResizeObserver(resize);observer.observe(container);window.addEventListener('pointermove',move);document.addEventListener('visibilitychange',visibility);for(const a of architecture.assemblies)a.mesh.material.wireframe=initial.technical;for(const m of sculpture.meshes)m.material.wireframe=initial.technical;resize();update(initial);
  return {update,dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('pointermove',move);document.removeEventListener('visibilitychange',visibility);renderer.domElement.removeEventListener('webglcontextlost',lost);architecture.dispose();sculpture.dispose();env.dispose();renderer.dispose();renderer.domElement.remove();}};
}
