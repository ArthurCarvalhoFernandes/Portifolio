import * as THREE from 'three';
import { FORMATION_DURATION, formationRemaining } from '../../core/formation.ts';
import type { createParametricSculpture } from './geometry';

type Sculpture = ReturnType<typeof createParametricSculpture>;

export function createFormation(sculpture: Sculpture) {
  const { group, meshes, modules } = sculpture;
  const count = modules.length;
  const orientation = group.quaternion.clone();
  const inverse = orientation.clone().invert();

  const offsets = modules.map(module => {
    const offset = new THREE.Vector3(...module.offset)
      .multiplyScalar(1.35)
      .applyQuaternion(orientation);

    // Do not send fragments below the shadow-receiving plane.
    offset.y = Math.max(0, offset.y) + 0.12;
    return offset.applyQuaternion(inverse);
  });

  let elapsed = FORMATION_DURATION;
  let active = false;

  function apply() {
    meshes.forEach((mesh, index) => {
      const module = modules[index];
      const order = module.module * 2 + module.band;
      const remaining = formationRemaining(elapsed, order, count);
      mesh.position.copy(offsets[index]).multiplyScalar(remaining);
    });
  }

  function replay() {
    elapsed = 0;
    active = true;
    apply();
  }

  function finish() {
    if (!active) return false;
    elapsed = FORMATION_DURATION;
    active = false;
    for (const mesh of meshes) mesh.position.set(0, 0, 0);
    return true;
  }

  function advance(delta: number) {
    if (!active) return;
    elapsed = Math.min(FORMATION_DURATION, elapsed + Math.max(0, delta));
    if (elapsed >= FORMATION_DURATION) {
      finish();
      return;
    }
    apply();
  }

  return { replay, finish, advance };
}
