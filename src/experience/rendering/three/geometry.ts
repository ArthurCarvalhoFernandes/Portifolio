
import * as THREE from 'three';

import {
  createRibbons,
  summarize,
  type GeometryModule,
  type RibbonOptions,
} from '../../geometry/ribbons.ts';

import {
  createSculptureMaterials
} from './materials.ts';



// Procedural surface coordinates

function createRibbonUVs(
  module: GeometryModule
): Float32Array {

  const vertexCount =
    module.positions.length / 3;

  const segments =
    (vertexCount - 8) / 8 - 1;

  if (
    !Number.isInteger(segments) ||
    segments < 2
  ) {
    throw new Error(
      'Invalid ribbon topology for UV mapping.'
    );
  }

  const uv = new Float32Array(
    vertexCount * 2
  );

  let cursor = 0;


  // Four longitudinal surfaces

  for (let face = 0; face < 4; face++) {

    for (let j = 0; j <= segments; j++) {

      const u = j / segments;

      uv[cursor++] = u;
      uv[cursor++] = 0;

      uv[cursor++] = u;
      uv[cursor++] = 1;

    }

  }


  // Two end caps

  const capUVs = [
    0, 0,
    1, 0,
    1, 1,
    0, 1,
  ];

  for (let cap = 0; cap < 2; cap++) {

    uv.set(capUVs, cursor);

    cursor += capUVs.length;

  }

  return uv;
}


// 01. Convert procedural geometry

export function createBufferGeometry(
  module: GeometryModule
): THREE.BufferGeometry {

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',
    new THREE.BufferAttribute(module.positions, 3)
  );

  geometry.setAttribute(
    'normal',
    new THREE.BufferAttribute(module.normals, 3)
  );


  geometry.setIndex(
    new THREE.BufferAttribute(module.indices, 1)
  );


  // Procedural UV coordinates

  geometry.setAttribute(
    'uv',
    new THREE.BufferAttribute(
      createRibbonUVs(module),
      2
    )
  );


  // Surface tangent vectors

  geometry.computeTangents();


  // Geometry bounds

  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();


  return geometry;
}


// 02. Create procedural sculpture

export function createParametricSculpture(
  options: RibbonOptions = {}
) {

  const modules = createRibbons({
    modules: 12,
    segments: 32,
    twist: 2,
    ...options,
  });

  const group = new THREE.Group();

  group.name = 'ParametricFlow';


  // 03. Physical materials

  const materials = createSculptureMaterials();


  // 04. Build individual modules

  const meshes = modules.map((module) => {

    const geometry = createBufferGeometry(module);

    const material =
      module.band === 0
        ? materials.cobalt
        : materials.titanium;

    const mesh = new THREE.Mesh(
      geometry,
      material
    );

    mesh.name =
      `Band_${module.band}_Module_${module.module}`;

    mesh.userData.band = module.band;
    mesh.userData.module = module.module;

    mesh.userData.offset = new THREE.Vector3(
      ...module.offset
    );

    mesh.castShadow = true;

    group.add(mesh);

    return mesh;
  });


  // 05. Geometry statistics

  const statistics = summarize(modules);


  // 06. Resource management

  let disposed = false;

  function dispose() {

    if (disposed) return;
    disposed = true;

    group.removeFromParent();

    for (const mesh of meshes) {
      mesh.geometry.dispose();
    }

    materials.dispose();

    group.clear();
  }


  return {
    group,
    meshes,
    modules,
    materials,
    statistics,
    dispose,
  };
}
