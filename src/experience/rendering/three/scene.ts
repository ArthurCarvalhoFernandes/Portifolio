
import * as THREE from 'three';

import {
  OrbitControls
} from 'three/addons/controls/OrbitControls.js';

import { createParametricSculpture } from './geometry';

import { createStudioLighting } from './lighting';


export function createScene(container: HTMLElement) {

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

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.outputColorSpace = THREE.SRGBColorSpace;

  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  renderer.toneMappingExposure = 1.1;

  renderer.shadowMap.enabled = true;

  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  container.appendChild(renderer.domElement);


  // 04. Camera controls

  const controls = new OrbitControls(
    camera,
    renderer.domElement
  );

  controls.enableDamping = false;
  controls.enablePan = false;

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

  scene.add(sculpture.group);

  sculpture.group.updateMatrixWorld(true);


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

  scene.add(floor);


  // 09. Geometry diagnostics

  console.table(sculpture.statistics);


  // 10. Render on demand

  let disposed = false;

  function render() {

    if (disposed) return;

    renderer.render(scene, camera);
  }

  controls.addEventListener('change', render);


  // 11. Responsive viewport

  function resize() {

    if (disposed) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    if (width === 0 || height === 0) return;

    camera.aspect = width / height;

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

    controls.removeEventListener('change', render);

    controls.dispose();

    sculpture.dispose();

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
  };
}
