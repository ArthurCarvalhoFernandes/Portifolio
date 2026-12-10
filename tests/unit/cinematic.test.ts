import test from 'node:test';
import assert from 'node:assert/strict';
import {approach,smoothUnit,mechanicalPose} from '../../src/experience/core/cinematic.ts';
import {createSculpturalRib,createPodiumShell} from '../../src/experience/nexus/architectural-forms.ts';
import {createAtmosphere} from '../../src/experience/nexus/atmosphere.ts';

test('damped inspection is reversible and independent of frame subdivision',()=>{
 const whole=approach(0,1,1);let stepped=0;for(let i=0;i<60;i++)stepped=approach(stepped,1,1/60);
 assert.ok(Math.abs(whole-stepped)<1e-12);assert.ok(approach(whole,0,.3)<whole);assert.equal(approach(.5,0,0),.5);
});
test('mechanical assembly settles and opens symmetrically without overshoot',()=>{
 assert.equal(smoothUnit(-1),0);assert.equal(smoothUnit(2),1);
 for(let k=0;k<3;k++){
  const a=mechanicalPose(k,1,0,1),b=mechanicalPose(k,1,1,1),c=mechanicalPose(k,1,0,0);
  assert.equal(Math.abs(a.height),0);assert.equal(a.radius,1);assert.equal(b.height,(k-1)*.54);assert.equal(c.height,(k-1)*.48);
  for(const p of [a,b,c])assert.ok(Object.values(p).every(Number.isFinite));
 }
});
test('sculptural rib and podium contain valid indexed surfaces and normals',()=>{
 for(const g of [createSculpturalRib(),createPodiumShell()])try{
  const p=g.getAttribute('position'),n=g.getAttribute('normal');assert.equal(p.count,n.count);assert.ok(g.index);assert.equal(g.index.count%3,0);
  assert.ok(Array.from(p.array).every(Number.isFinite));assert.ok(Array.from(n.array).every(Number.isFinite));assert.ok(Array.from(g.index.array).every(i=>i<p.count));
  assert.ok(g.boundingSphere&&g.boundingSphere.radius>0);
 }finally{g.dispose();}
});
test('optical effects and instanced foliage are disposable and respect technical mode',()=>{
 const a=createAtmosphere();const holo=a.root.children[0],shadow=a.root.children[1],leaves=a.root.children[2];
 try{a.update(3,1,true,.5,'eco');assert.equal(holo.visible,false);assert.equal(shadow.visible,false);assert.equal(leaves.visible,false);a.update(4,0,false,0,'high');assert.equal(holo.visible,true);assert.equal(leaves.visible,true);}finally{a.dispose();a.dispose();}
 assert.equal(a.root.children.length,0);
});
