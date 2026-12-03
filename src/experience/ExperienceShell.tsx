import { useEffect, useState, useSyncExternalStore } from 'react';
import { createExperienceStore } from './core/store.ts';
import { chapters } from './core/chapters.ts';
import { isChapterId } from './core/types.ts';
import { copy, type Locale } from '../i18n/content.ts';
export default function ExperienceShell({locale}:{locale:Locale}) {
  const [store] = useState(()=>createExperienceStore());
  const [ready,setReady]=useState(false);
  const state = useSyncExternalStore(store.subscribe,store.getSnapshot,store.getSnapshot);
  const t=copy[locale];
  useEffect(()=>{
    const root=document.documentElement;
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync=()=>store.dispatch({type:'motion',reduced:media.matches});
    sync();setReady(true);media.addEventListener('change',sync);
    const update=()=>{
      const snapshot=store.getSnapshot();
      root.dataset.motion=snapshot.reducedMotion?'reduced':'full';
      for(const link of document.querySelectorAll<HTMLAnchorElement>('[data-chapter-link]')) {
        if(link.dataset.chapterLink===snapshot.activeChapter)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
      }
    };
    const unsub=store.subscribe(update);update();
    const sections=[...document.querySelectorAll<HTMLElement>('[data-chapter]')];
    // Determine the section intersecting a fixed reading line; no scroll interception.
    let raf=0;
    const scan=()=>{
      raf=0;const line=window.innerHeight*.42;
      const section=sections.find(s=>{const rect=s.getBoundingClientRect();return rect.top<=line&&rect.bottom>line;});
      if(section&&isChapterId(section.id))store.dispatch({type:'chapter',id:section.id});
    };
    const schedule=()=>{if(!raf)raf=requestAnimationFrame(scan);};
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);schedule();
    return ()=>{unsub();media.removeEventListener('change',sync);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);if(raf)cancelAnimationFrame(raf);delete root.dataset.motion;};
  },[store]);
  const chapter=chapters.find(c=>c.id===state.activeChapter)!;
  return <aside className="experience-status" aria-label={t.current}>
    <span className="status-chapter"><span className="status-dot"/>{chapter.number} / 05 <span className="status-name">{chapter.name}</span></span>
    <label className="motion-control"><input type="checkbox" disabled={!ready} checked={state.reducedMotion} onChange={e=>store.dispatch({type:'motion',reduced:e.currentTarget.checked})}/>{t.motion}</label>
  </aside>;
}
