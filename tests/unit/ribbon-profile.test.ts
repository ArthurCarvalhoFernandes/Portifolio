import test from 'node:test';
import assert from 'node:assert/strict';
import {createRibbons, summarize} from '../../src/experience/geometry/ribbons.ts';

const distance = (a: Float32Array, b: Float32Array) =>
  Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]);
const vertex = (positions: Float32Array, i: number) => positions.slice(i*3,i*3+3);

test('sculptural profile preserves topology and valid buffers', () => {
  const parts = createRibbons({profile:'sculptural', segments:32});
  assert.deepEqual(summarize(parts), {modules:24, vertices:6528, triangles:6240});
  for (const p of parts) {
    assert(p.positions.every(Number.isFinite));
    assert(p.normals.every(Number.isFinite));
    assert(p.indices.every(i => i < p.positions.length/3));
    for (let i=0;i<p.normals.length;i+=3) {
      assert(Math.abs(Math.hypot(...p.normals.slice(i,i+3))-1)<1e-5);
    }
  }
});

test('sculptural profile reduces seam distances including loop closure', () => {
  const classic = createRibbons({segments:32});
  const refined = createRibbons({segments:32,profile:'sculptural'});
  for (let band=0;band<2;band++) {
    for(let i=0;i<12;i++) {
      const a=band*12+i,b=band*12+(i+1)%12;
      // First face: last sample of module a, first sample of module b. 
      const gap=(p:typeof classic)=>distance(vertex(p[a].positions,64),vertex(p[b].positions,0));
      assert(gap(refined)<gap(classic)*.1);
    }
  }
});

test('sculptural profile has thinner edges and variable width', () => {
  const p = createRibbons({segments:32,profile:'sculptural'});
  // Face 1 runs along the thin edge; face 0 spans the ribbon width.
  const pos=p[0].positions;
  assert(Math.abs(distance(vertex(pos,66),vertex(pos,67))-.024)<1e-6);
  const widths=p.slice(0,12).map(m=>distance(vertex(m.positions,0),vertex(m.positions,1)));
  assert(Math.max(...widths)-Math.min(...widths)>.15);
});
