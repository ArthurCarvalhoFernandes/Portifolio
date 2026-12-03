import type { ChapterId, ExperienceState } from './types.ts';
type Event = {type:'chapter'; id:ChapterId} | {type:'motion'; reduced:boolean};
export function createExperienceStore(initial: ExperienceState = {activeChapter:'origin', reducedMotion:false}) {
  let state: ExperienceState = Object.freeze({...initial});
  const listeners = new Set<() => void>();
  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    dispatch(event: Event) {
      const next = event.type === 'chapter' ? {...state, activeChapter:event.id} : {...state, reducedMotion:event.reduced};
      if(next.activeChapter === state.activeChapter && next.reducedMotion === state.reducedMotion) return;
      state = Object.freeze(next);
      for(const listener of [...listeners]) listener();
    },
  };
}
