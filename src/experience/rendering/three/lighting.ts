
import * as THREE from 'three';

import {
  RoomEnvironment
} from 'three/addons/environments/RoomEnvironment.js';


export function createStudioLighting(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer
) {

  // 01. Procedural environment

  const room = new RoomEnvironment();

  const pmremGenerator =
    new THREE.PMREMGenerator(renderer);

  const environmentTarget = pmremGenerator.fromScene(
    room,
    0.04
  );

  scene.environment = environmentTarget.texture;
  scene.environmentIntensity = 0.9;

  room.dispose();
  pmremGenerator.dispose();


  // 02. Ambient lighting

  const ambientLight = new THREE.HemisphereLight(
    '#FFFFFF',
    '#B8C1CC',
    0.65
  );


  // 03. Key light

  const keyLight = new THREE.DirectionalLight(
    '#FFFFFF',
    2.5
  );

  keyLight.position.set(4, 7, 5);

  keyLight.castShadow = true;

  keyLight.shadow.mapSize.set(1024, 1024);

  keyLight.shadow.camera.left = -5;
  keyLight.shadow.camera.right = 5;
  keyLight.shadow.camera.top = 5;
  keyLight.shadow.camera.bottom = -5;

  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 25;

  keyLight.shadow.bias = -0.0001;
  keyLight.shadow.normalBias = 0.02;

  keyLight.shadow.camera.updateProjectionMatrix();


  // 04. Fill light

  const fillLight = new THREE.DirectionalLight(
    '#DCE7FF',
    0.8
  );

  fillLight.position.set(-5, 2, 3);


  // 05. Rim light

  const rimLight = new THREE.DirectionalLight(
    '#FFFFFF',
    1.4
  );

  rimLight.position.set(1, 4, -6);


  // 06. Register lights

  const lights = [
    ambientLight,
    keyLight,
    fillLight,
    rimLight,
  ];

  scene.add(...lights);


  // 07. Resource management

  let disposed = false;

  function dispose() {

    if (disposed) return;
    disposed = true;

    scene.environment = null;

    environmentTarget.dispose();

    keyLight.shadow.dispose();

    for (const light of lights) {
      scene.remove(light);
    }
  }


  return {
    ambientLight,
    keyLight,
    fillLight,
    rimLight,
    dispose,
  };
}
