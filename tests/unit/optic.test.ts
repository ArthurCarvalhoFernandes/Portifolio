import test from 'node:test';
import assert from 'node:assert/strict';
import {annotationProjection} from '../../src/experience/core/spatial.ts';

test('optic annotations project to viewport percentages',()=>{
 const p=annotationProjection(.4,.4,0,1440,true);
 assert.equal(p.x,70);assert.equal(p.y,30);assert.equal(p.visible,true);
});
test('optic annotations stay out of content, edge and compact layouts',()=>{
 for(const [x,y,w] of [[-.4,0,1440],[.9,0,1440],[.4,.95,1440],[.4,0,850]])assert.equal(annotationProjection(x,y,0,w,true).visible,false);
});
test('optic annotations hide in transit, outside clipping range and invalid input',()=>{
 assert.equal(annotationProjection(.4,0,0,1440,false).visible,false);
 assert.equal(annotationProjection(.4,0,1.1,1440,true).visible,false);
 assert.equal(annotationProjection(NaN,0,0,1440,true).visible,false);
});
