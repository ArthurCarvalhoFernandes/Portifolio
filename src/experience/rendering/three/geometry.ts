
import * as THREE from 'three';

import {
  createRibbons,
  summarize,
  type GeometryModule,
  type RibbonOptions,
} from '../../geometry/ribbons';

import {
  createSculptureMaterials
} from './materials';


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
