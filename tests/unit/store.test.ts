import test from 'node:test';
import assert from 'node:assert/strict';
import {createExperienceStore} from '../../src/experience/core/store.ts';
import {chapters} from '../../src/experience/core/chapters.ts';
import {chapterIds,isChapterId} from '../../src/experience/core/types.ts';
test('chapter definitions are complete and ordered',()=>{assert.deepEqual(chapters.map(c=>c.id),chapterIds);assert.equal(isChapterId('unknown'),false);});
test('state changes notify once; duplicate commands are ignored',()=>{const s=createExperienceStore();let n=0;const off=s.subscribe(()=>n++);s.dispatch({type:'chapter',id:'archive'});s.dispatch({type:'chapter',id:'archive'});assert.equal(n,1);assert.equal(s.getSnapshot().activeChapter,'archive');off();s.dispatch({type:'motion',reduced:true});assert.equal(n,1);assert.equal(s.getSnapshot().reducedMotion,true);});
test('store snapshots remain immutable and instances independent',()=>{const a=createExperienceStore(),b=createExperienceStore();const old=a.getSnapshot();a.dispatch({type:'chapter',id:'author'});assert.equal(old.activeChapter,'origin');assert(Object.isFrozen(old));assert.equal(b.getSnapshot().activeChapter,'origin');});
