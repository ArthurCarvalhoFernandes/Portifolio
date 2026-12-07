
import * as THREE from 'three';


// 01. Shadow configuration

interface ContactShadowOptions {
  width: number;
  depth: number;
  opacity?: number;
}


// 02. Procedural shadow texture

function createShadowTexture() {

  const size = 256;

  const canvas = document.createElement('canvas');

  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error(
      'Unable to create contact shadow texture.'
    );
  }

  const center = size / 2;

  const gradient = context.createRadialGradient(
    center,
    center,
    0,
    center,
    center,
    center
  );

  gradient.addColorStop(
    0,
    'rgba(32, 40, 48, 0.30)'
  );

  gradient.addColorStop(
    0.25,
    'rgba(32, 40, 48, 0.22)'
  );

  gradient.addColorStop(
    0.55,
    'rgba(32, 40, 48, 0.09)'
  );

  gradient.addColorStop(
    0.80,
    'rgba(32, 40, 48, 0.025)'
  );

  gradient.addColorStop(
    1,
    'rgba(32, 40, 48, 0)'
  );

  context.fillStyle = gradient;

  context.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}


// 03. Contact shadow mesh

export function createContactShadow({
  width,
  depth,
  opacity = 0.85,
}: ContactShadowOptions) {

  const texture = createShadowTexture();

  const geometry = new THREE.PlaneGeometry(
    width,
    depth
  );

  const material = new THREE.MeshBasicMaterial({
    map: texture,

    transparent: true,
    opacity,

    depthWrite: false,

    toneMapped: false,
  });

  const mesh = new THREE.Mesh(
    geometry,
    material
  );

  mesh.name = 'StudioContactShadow';

  mesh.rotation.x = -Math.PI / 2;

  mesh.castShadow = false;
  mesh.receiveShadow = false;


  // 04. Resource management

  let disposed = false;

  function dispose() {

    if (disposed) return;
    disposed = true;

    mesh.removeFromParent();

    geometry.dispose();
    material.dispose();
    texture.dispose();
  }


  return {
    mesh,
    material,
    dispose,
  };
}
