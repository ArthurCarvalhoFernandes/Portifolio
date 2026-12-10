import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createArchitecture } from './architecture';
import { createAtmosphere } from './atmosphere';
import { approach, mechanicalPose, smoothUnit } from '../core/cinematic.ts';
import { createParametricSculpture } from '../rendering/three/geometry';
import { formationRemaining, FORMATION_DURATION } from '../core/formation.ts';
import { sectorPose, interpolatePose, pixelRatio, qualityProfiles, spatialAngles, annotationProjection, type Pose, type Quality } from '../core/spatial.ts';
export interface Telemetry { fps:number; triangles:number; calls:number; width:number; height:number; }
export interface AnnotationProjection {x:number;y:number;visible:boolean;}
export interface Settings {sector:number; reduced:boolean; quality:Quality; technical:boolean; spread:number; replay:number; inspection?:boolean;}
export function createNexusRuntime(container:HTMLElement,initial:Settings,onStats:(s:Telemetry)=>void,onLost:()=>void,onAnnotation?:(p:AnnotationProjection)=>void,onInspect?:()=>void) {
  const scene=new THREE.Scene();
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false});
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  const camera=new THREE.PerspectiveCamera(58,1,.1,100);
  const architecture=createArchitecture();scene.add(architecture.root);
  const atmosphere=createAtmosphere();scene.add(atmosphere.root);
  const sculpture=createParametricSculpture({profile:'sculptural'});scene.add(sculpture.group);sculpture.group.position.y=3.35;sculpture.group.scale.setScalar(1.12);
  const room=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),env=pmrem.fromScene(room,.04);scene.environment=env.texture;room.dispose();pmrem.dispose();
  const ambient=new THREE.HemisphereLight(0xe9f6ff,0x263344,1.15);scene.add(ambient);
  const key=new THREE.DirectionalLight(0xe6f5ff,3.2);key.position.set(-5,10,8);scene.add(key);
  key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-5.6;key.shadow.camera.right=5.6;key.shadow.camera.top=5.6;key.shadow.camera.bottom=-5.6;key.shadow.camera.near=.5;key.shadow.camera.far=27;key.shadow.normalBias=.035;key.shadow.bias=-.00025;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const fill=new THREE.DirectionalLight(0x8fc8ff,.85);fill.position.set(8,5,-6);scene.add(fill);
  const coreLight=new THREE.PointLight(0x60cfff,20,9,2);coreLight.position.set(0,3.35,0);scene.add(coreLight);
  const blue=new THREE.Color('#b5c9d9'),dark=new THREE.Color('#0c1c30');scene.background=blue.clone();scene.fog=new THREE.FogExp2(blue.clone(),.025);
  let settings={...initial},disposed=false,raf=0,dirty=true,last=0,lastDraw=0,elapsed=0,formation=initial.reduced?FORMATION_DURATION:0,labAge=1.4;
  let pose=sectorPose(initial.sector,container.clientWidth<=850),from:Pose=pose,to:Pose=pose,travel=1,frames=0,statsTime=performance.now();
  let pointerX=0,pointerY=0,viewX=0,viewY=0;
  let inspection=initial.inspection?1:0;
  let mobileLayout=container.clientWidth<=850;
  const size=new THREE.Vector2();
  const annotationPoint=new THREE.Vector3();
  let annotationTime=0;
  // World-space anchors for the exhibits. Project after the camera has rendered.
  function projectAnnotation(now:number){
    if(!onAnnotation)return;
    if(travel<.999){onAnnotation({x:0,y:0,visible:false});return;}
    if(!settings.reduced&&now-annotationTime<80)return;
    annotationTime=now;
    const a=spatialAngles[settings.sector]??0;
    if(settings.sector===0)annotationPoint.set(0,5.5,0);
    else annotationPoint.set(Math.cos(a)*8.5,settings.sector===3?3.65:3.55,Math.sin(a)*8.5);
    annotationPoint.project(camera);
    onAnnotation(annotationProjection(annotationPoint.x,annotationPoint.y,annotationPoint.z,container.clientWidth,true));
  }
  const offsets=sculpture.modules.map(m=>new THREE.Vector3(...m.offset));
  function resize(){if(disposed)return;const w=Math.max(1,container.clientWidth),h=Math.max(1,container.clientHeight),mobile=w<=850;camera.aspect=w/h;camera.fov=mobile?68:58;camera.updateProjectionMatrix();camera.projectionMatrix.elements[8]=mobile?0:-.40;camera.projectionMatrix.elements[9]=0;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();renderer.setPixelRatio(pixelRatio(w,h,window.devicePixelRatio||1,settings.quality));renderer.setSize(w,h,false);renderer.shadowMap.enabled=settings.quality==='high'||settings.quality==='cinematic';if(mobile!==mobileLayout){mobileLayout=mobile;to=sectorPose(settings.sector,mobile);from=pose;travel=settings.reduced?1:0;if(settings.reduced)pose=to;}dirty=true;schedule();}
  function apply(){const d=pose.dark;camera.position.set(...pose.eye);if(!settings.reduced){camera.position.x+=viewX;camera.position.y+=viewY;}camera.lookAt(...pose.target);(scene.background as THREE.Color).copy(blue).lerp(dark,d);(scene.fog as THREE.FogExp2).color.copy(scene.background as THREE.Color);ambient.intensity=1.15-.78*d;key.intensity=3.2-2.65*d;fill.intensity=.85-.25*d;scene.environmentIntensity=.78-.39*d;renderer.toneMappingExposure=1.05-.06*d;atmosphere.update(elapsed,d,settings.technical,inspection,settings.quality);sculpture.group.rotation.y=.18+Math.sin(elapsed*.33)*.14;sculpture.group.position.y=3.35+Math.sin(elapsed*.55)*.09;
    sculpture.meshes.forEach((m,i)=>{const mod=sculpture.modules[i],remaining=formationRemaining(formation,mod.module*2+mod.band,24);m.position.copy(offsets[i]).multiplyScalar(1.6*remaining+.83*smoothUnit(inspection)+(settings.sector===1?.65:0));});
    for(const a of architecture.assemblies){const {mesh,kind,axis:k}=a;if(kind==='static'||kind==='arch')continue;mesh.position.set(0,3.35,0);mesh.rotation.set(0,0,0);const gyro=(t:number)=>mesh.rotation.set(.70+k*.56+t*.08,k*.75+t*(k===1?-.19:.15),0,'YXZ');if(kind==='gyro'){const p=mechanicalPose(k,elapsed,inspection,formation/FORMATION_DURATION);mesh.position.y+=p.height;mesh.scale.setScalar(p.radius);mesh.rotation.set(p.x,p.y,p.z,'YXZ');}else mesh.scale.setScalar(1);if(kind==='orb')mesh.visible=settings.technical;if(kind==='orbital')gyro(elapsed*.8);if(kind==='holo'){mesh.rotation.y=k*Math.PI/6+elapsed*.2;mesh.rotation.x=k?Math.PI/2:0;}if(kind==='labgyro'){const gap=k===3?0:(1-Math.min(1,labAge/1.4))*.75+settings.spread*.43;const off=gap*(k-1);mesh.position.set(Math.cos(a.a)*8.8+Math.sin(a.a)*off,2.55+(k===1?gap*.4:0),Math.sin(a.a)*8.8-Math.cos(a.a)*off);gyro(elapsed*(.5+settings.spread*2));}if(kind==='observatory'){mesh.position.set(Math.cos(a.a)*9.4,2.35,Math.sin(a.a)*9.4);gyro(elapsed*.4);}}
  }
  function schedule(){if(!disposed&&!raf&&!document.hidden)raf=requestAnimationFrame(frame);}
  function frame(now:number){raf=0;if(disposed||document.hidden)return;const dt=last?Math.min(.1,(now-last)/1000):0;last=now;if(!settings.reduced){inspection=approach(inspection,settings.sector===0&&settings.inspection?1:0,dt,5);elapsed+=dt;const damp=1-Math.exp(-dt*8);viewX+=(pointerX-viewX)*damp;viewY+=(pointerY-viewY)*damp;formation=Math.min(FORMATION_DURATION,formation+dt);labAge+=dt;travel=Math.min(1,travel+dt/1.35);pose=interpolatePose(from,to,travel);}
    if(dirty||(!settings.reduced&&now-lastDraw>=1000/qualityProfiles[settings.quality].fps-1)){apply();try{renderer.render(scene,camera);}catch(error){console.warn('[NEXUS] Render failed:',error);onLost();return;}projectAnnotation(now);lastDraw=now;dirty=false;frames++;if(now-statsTime>=750||settings.reduced){renderer.getDrawingBufferSize(size);onStats({fps:settings.reduced?0:Math.round(frames*1000/Math.max(1,now-statsTime)),triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,width:size.x,height:size.y});statsTime=now;frames=0;}}
    if(!settings.reduced)schedule();
  }
  function update(next:Settings){if(disposed)return;const old=settings;settings={...next};if(old.sector!==next.sector){from=pose;to=sectorPose(next.sector,container.clientWidth<=850);travel=0;}if(next.replay!==old.replay){if(next.sector===3)labAge=0;else formation=0;}if(next.reduced){inspection=next.sector===0&&next.inspection?1:0;pose=to;travel=1;formation=FORMATION_DURATION;labAge=1.4;}if(old.reduced!==next.reduced){pointerX=pointerY=viewX=viewY=0;last=0;frames=0;statsTime=performance.now();}if(old.technical!==next.technical){for(const a of architecture.assemblies)a.mesh.material.wireframe=next.technical;for(const m of sculpture.meshes)m.material.wireframe=next.technical;}if(old.quality!==next.quality)resize();dirty=true;schedule();}
  const move=(e:PointerEvent)=>{if(e.pointerType==='mouse'&&!settings.reduced){pointerX=(e.clientX/window.innerWidth-.5)*.22;pointerY=(e.clientY/window.innerHeight-.5)*.12;}};
  // Optional direct inspection of actual core meshes; keyboard users use the same dialog via HTML.
  const raycaster=new THREE.Raycaster(),ndc=new THREE.Vector2();
  const inspectMeshes:THREE.Object3D[]=[...sculpture.meshes,...architecture.assemblies.filter(a=>a.kind==='gyro'||a.kind==='orb'||a.kind==='orbital'||a.kind==='holo').map(a=>a.mesh)];
  const pick=(e:MouseEvent)=>{if(!onInspect||settings.sector!==0||travel<.999)return;const r=renderer.domElement.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);raycaster.setFromCamera(ndc,camera);if(raycaster.intersectObjects(inspectMeshes,false).length)onInspect();};
  const visibility=()=>{last=0;if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;}else{dirty=true;schedule();}};
  const lost=()=>{onLost();};
  renderer.domElement.addEventListener('webglcontextlost',lost);renderer.domElement.addEventListener('click',pick);container.append(renderer.domElement);const observer=new ResizeObserver(resize);observer.observe(container);window.addEventListener('pointermove',move);document.addEventListener('visibilitychange',visibility);for(const a of architecture.assemblies)a.mesh.material.wireframe=initial.technical;for(const m of sculpture.meshes)m.material.wireframe=initial.technical;resize();update(initial);
  return {update,dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('pointermove',move);document.removeEventListener('visibilitychange',visibility);renderer.domElement.removeEventListener('webglcontextlost',lost);renderer.domElement.removeEventListener('click',pick);atmosphere.dispose();architecture.dispose();sculpture.dispose();env.dispose();key.shadow.dispose();renderer.dispose();renderer.domElement.remove();}};
}
