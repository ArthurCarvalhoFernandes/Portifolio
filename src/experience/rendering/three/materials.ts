
import * as THREE from 'three';


// 01. Procedural brushed surface

function createBrushedRoughnessTexture() {

  const width = 4;
  const height = 128;

  const data = new Uint8Array(
    width * height * 4
  );

  for (let y = 0; y < height; y++) {

    const fineGrain =
      Math.sin(y * 2.17) * 12;

    const broadGrain =
      Math.sin(y * 0.47) * 8;

    const microVariation =
      Math.sin(y * 5.31) * 6;

    const roughness = Math.round(
      THREE.MathUtils.clamp(
        225 +
        fineGrain +
        broadGrain +
        microVariation,
        0,
        255
      )
    );

    for (let x = 0; x < width; x++) {

      const index =
        (y * width + x) * 4;

      data[index] = roughness;
      data[index + 1] = roughness;
      data[index + 2] = roughness;
      data[index + 3] = 255;

    }

  }

  const texture = new THREE.DataTexture(
    data,
    width,
    height,
    THREE.RGBAFormat,
    THREE.UnsignedByteType
  );

  texture.name = 'ProceduralBrushedRoughness';

  texture.colorSpace = THREE.NoColorSpace;

  texture.magFilter = THREE.LinearFilter;

  texture.minFilter =
    THREE.LinearMipmapLinearFilter;

  texture.generateMipmaps = true;

  texture.needsUpdate = true;

  return texture;
}


// 02. Cobalt Satin

export function createCobaltMaterial() {

  const material = new THREE.MeshPhysicalMaterial({
    name: 'Cobalt Satin',

    color: '#2349BA',

    metalness: 0.88,
    roughness: 0.32,

    anisotropy: 0.28,
    anisotropyRotation: 0,

    clearcoat: 0.12,
    clearcoatRoughness: 0.40,

    envMapIntensity: 0.90,

    side: THREE.FrontSide,
  });

  return material;
}


// 03. Brushed Titanium

export function createTitaniumMaterial() {

  const roughnessMap =
    createBrushedRoughnessTexture();

  const material = new THREE.MeshPhysicalMaterial({
    name: 'Brushed Titanium',

    color: '#C4CCD4',

    metalness: 0.97,
    roughness: 0.40,

    roughnessMap,

    anisotropy: 0.65,
    anisotropyRotation: 0,

    clearcoat: 0.03,
    clearcoatRoughness: 0.45,

    envMapIntensity: 1.05,

    side: THREE.FrontSide,
  });

  return material;
}


// 04. Sculpture material collection

export function createSculptureMaterials() {

  const cobalt = createCobaltMaterial();

  const titanium = createTitaniumMaterial();

  let disposed = false;


  // 05. Resource management

  function dispose() {

    if (disposed) return;

    disposed = true;

    titanium.roughnessMap?.dispose();

    cobalt.dispose();

    titanium.dispose();

  }

  return {
    cobalt,
    titanium,
    dispose,
  };
}
