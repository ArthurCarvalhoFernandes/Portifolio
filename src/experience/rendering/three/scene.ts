
import * as THREE from 'three';

import {
  OrbitControls
} from 'three/addons/controls/OrbitControls.js';

import { createParametricSculpture } from './geometry';

import { createStudioLighting } from './lighting';

import { createAmbientMotion } from './motion';

import { createFormation } from './formation';

import { createContactShadow } from './shadow';

interface SceneOptions {
  mode?: 'lab' | 'hero';
}

export function createScene(
  container: HTMLElement,
  { mode = 'lab' }: SceneOptions = {}
) {


  // 01. Scene

  const scene = new THREE.Scene();

  scene.background = new THREE.Color('#F1F2EE');


  // 02. Camera

  const camera = new THREE.PerspectiveCamera(
    38,
    1,
    0.1,
    100
  );

  camera.position.set(3.5, 1.8, 6.8);


  // 03. Renderer

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });

  const maxPixelRatio = mode === 'hero'
    ? 1.5
    : 2;

  renderer.setPixelRatio(
    Math.min(
      window.devicePixelRatio,
      maxPixelRatio
    )
  );

  renderer.outputColorSpace = THREE.SRGBColorSpace;

  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  renderer.toneMappingExposure = 1.1;

  renderer.shadowMap.enabled = mode === 'lab';

  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  container.appendChild(renderer.domElement);


  // 04. Camera controls

  const controls = new OrbitControls(
    camera,
    renderer.domElement
  );


  controls.enableDamping = false;
  controls.enablePan = false;

  if (mode === 'hero') {

    controls.enabled = false;

    renderer.domElement.style.touchAction =
      'pan-y pinch-zoom';

  }


  controls.minDistance = 4;
  controls.maxDistance = 14;

  controls.maxPolarAngle = Math.PI / 2 - 0.05;

  controls.target.set(0, 0, 0);

  controls.update();


  // 05. Studio lighting

  const lighting = createStudioLighting(
    scene,
    renderer
  );


  // 06. Procedural sculpture

    const sculpture = createParametricSculpture({
    modules: 12,
    segments: 32,
    twist: 2,
    profile: 'sculptural',
    });

    sculpture.group.rotation.set(
    0.45,
    0.20,
    -0.75
    );

    // Sculpture motion rig

    const motionRig = new THREE.Group();

    motionRig.name = 'SculptureMotionRig';

    motionRig.add(sculpture.group);

    scene.add(motionRig);

    motionRig.updateMatrixWorld(true);


  // 07. Sculpture bounds

  const bounds = new THREE.Box3().setFromObject(
    sculpture.group,
    true
  );


  // 08. Shadow receiver

  const floorGeometry = new THREE.PlaneGeometry(
    200,
    200
  );

    const floorMaterial = new THREE.ShadowMaterial({
    color: '#344050',
    opacity: 0.10,
    });

  const floor = new THREE.Mesh(
    floorGeometry,
    floorMaterial
  );

  floor.rotation.x = -Math.PI / 2;

  floor.position.y = bounds.min.y - 0.15;

  floor.receiveShadow = true;


  // Procedural studio shadow

  floor.visible = mode === 'lab';

  const sculptureSize = bounds.getSize(
    new THREE.Vector3()
  );

  const sculptureCenter = bounds.getCenter(
    new THREE.Vector3()
  );

  const contactShadow = mode === 'hero'
    ? createContactShadow({
        width: sculptureSize.x * 1.35,
        depth: sculptureSize.z * 1.35,
        opacity: 0.85,
      })
    : null;

  if (contactShadow) {

    contactShadow.mesh.position.set(
      sculptureCenter.x,
      floor.position.y + 0.001,
      sculptureCenter.z
    );

    scene.add(contactShadow.mesh);

  }
  


  // 09. Geometry diagnostics

  console.table(sculpture.statistics);


  // 10. Render on demand

  let disposed = false;

  function render() {

    if (disposed) return;

    renderer.render(scene, camera);
  }

  controls.addEventListener('change', render);

    // Ambient motion controller


// Formation sequence

const formation = createFormation(sculpture);

formation.replay();


// Ambient motion controller

  const motion = createAmbientMotion({
    container,
    rig: motionRig,
    controls,
    render,

    onFrame: formation.advance,

    onMotionDisabled: () => {
      if (formation.finish()) {
        render();
      }
    },
  });


  // Replay formation

  function replayFormation() {

    if (disposed) return;

    if (!motion.isMotionAllowed()) {

      formation.finish();

      render();

      return;
    }

    formation.replay();

    render();
  }



  // 11. Responsive viewport

  function resize() {

    if (disposed) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    if (width === 0 || height === 0) return;


  camera.aspect = width / height;


  // Responsive hero framing

  if (mode === 'hero') {

    const aspect = width / height;

    camera.zoom = THREE.MathUtils.clamp(
      aspect * 0.90,
      0.90,
      1.30
    );

  } else {

    camera.zoom = 1;

  }

  camera.updateProjectionMatrix();


    renderer.setSize(width, height);

    render();
  }

  const resizeObserver = new ResizeObserver(resize);

  resizeObserver.observe(container);

  resize();


  // 12. Resource management

  function dispose() {

    if (disposed) return;
    disposed = true;

    resizeObserver.disconnect();

    motion.dispose();

    controls.removeEventListener('change', render);

    controls.dispose();

    sculpture.dispose();

    scene.remove(motionRig);

    contactShadow?.dispose();

    lighting.dispose();

    scene.remove(floor);

    floorGeometry.dispose();
    floorMaterial.dispose();

    renderer.dispose();

    renderer.domElement.remove();
  }


  return {
    render,
    resize,
    dispose,

    setMotionPaused: motion.setPaused,

    replayFormation,
  };
}
