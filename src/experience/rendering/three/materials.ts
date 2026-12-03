
import * as THREE from 'three';


// 01. Cobalt Satin

export function createCobaltMaterial() {

  const material = new THREE.MeshPhysicalMaterial({
    name: 'Cobalt Satin',

    color: '#2349BA',

    metalness: 0.85,
    roughness: 0.28,

    clearcoat: 0.18,
    clearcoatRoughness: 0.35,

    side: THREE.FrontSide,
  });

  return material;
}


// 02. Brushed Titanium

export function createTitaniumMaterial() {

  const material = new THREE.MeshPhysicalMaterial({
    name: 'Brushed Titanium',

    color: '#C4CCD4',

    metalness: 0.95,
    roughness: 0.36,

    clearcoat: 0.05,
    clearcoatRoughness: 0.45,

    side: THREE.FrontSide,
  });

  return material;
}


// 03. Sculpture material collection

export function createSculptureMaterials() {

  const cobalt = createCobaltMaterial();
  const titanium = createTitaniumMaterial();

  function dispose() {
    cobalt.dispose();
    titanium.dispose();
  }

  return {
    cobalt,
    titanium,
    dispose,
  };
}
