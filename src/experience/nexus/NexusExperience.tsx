import {useEffect,useRef,useState,useSyncExternalStore,type MouseEvent} from 'react';
import {createExperienceStore} from '../core/store.ts';
import {chapterIds,isChapterId,type ChapterId} from '../core/types.ts';
import {qualityProfiles,type Quality} from '../core/spatial.ts';
import {nexusContent,sectorNames} from './content';
import type {Locale} from '../../i18n/content.ts';
import type {Settings,Telemetry} from './runtime';
import {OpticButton,OpticLink,OpticCommand,Glyph} from './ui/OpticControls';
import {SpatialDock,SpatialMap} from './ui/SpatialNavigation';
import {InstrumentPanel} from './ui/InstrumentPanel';
import {SpatialAnnotation} from './ui/SpatialAnnotation';
type Runtime=ReturnType<typeof import('./runtime').createNexusRuntime>;
const storageKey='nexus-optic-preferences';
export default function NexusExperience({locale,base}:{locale:Locale;base:string}) {
 const t=nexusContent[locale],pt=locale==='pt',[store]=useState(()=>createExperienceStore());
 const state=useSyncExternalStore(store.subscribe,store.getSnapshot,store.getSnapshot);
 const sector=chapterIds.indexOf(state.activeChapter),section=t.sections[sector];
 const [mounted,setMounted]=useState(false),[status,setStatus]=useState<'loading'|'live'|'fallback'>('loading'),[stats,setStats]=useState<Telemetry|null>(null);
 const [quality,setQuality]=useState<Quality>('balanced'),[technical,setTechnical]=useState(false),[cinema,setCinema]=useState(false),[spread,setSpread]=useState(0),[replay,setReplay]=useState(0);
 const [inspection,setInspection]=useState(false);
 const [systemReduced,setSystemReduced]=useState(false),[manualReduced,setManualReduced]=useState(false),[instrument,setInstrument]=useState(false);
 const stage=useRef<HTMLDivElement>(null),anchor=useRef<HTMLDivElement>(null),runtime=useRef<Runtime|null>(null),dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLElement|null>(null);
 const settings:Settings={sector,reduced:state.reducedMotion,quality,technical,spread,replay,inspection};
 const latest=useRef(settings);latest.current=settings;
 const indexUrl=`${base}/${locale}/index/`;
 const linkTo=(id:ChapterId)=>`${indexUrl}#${id}`;
 function select(id:ChapterId){if(id!==state.activeChapter){store.dispatch({type:'chapter',id});history.pushState(null,'',`#${id}`);}setCinema(false);setInspection(false);}
 function onNavigate(e:MouseEvent<HTMLAnchorElement>,id:ChapterId){if(mounted&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();select(id);}}
 function openDetail(){if(dialog.current?.open)return;const active=document.activeElement;trigger.current=active instanceof HTMLElement&&active.matches('button,a,input,select')?active:document.querySelector<HTMLElement>('.op-text');dialog.current?.showModal();}
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)');const sync=()=>setSystemReduced(media.matches);sync();media.addEventListener('change',sync);
  const safeHash=()=>{try{const id=decodeURIComponent(location.hash.slice(1));if(isChapterId(id))store.dispatch({type:'chapter',id});else if(!id)store.dispatch({type:'chapter',id:'origin'});}catch{/* Ignore malformed URL fragments. */}};
  safeHash();window.addEventListener('hashchange',safeHash);window.addEventListener('popstate',safeHash);
  try{const p=JSON.parse(localStorage.getItem(storageKey)||'null');if(p&&Object.hasOwn(qualityProfiles,p.quality))setQuality(p.quality);if(typeof p?.reduced==='boolean')setManualReduced(p.reduced);}catch{/* Storage unavailable. */}
  setMounted(true);return()=>{media.removeEventListener('change',sync);window.removeEventListener('hashchange',safeHash);window.removeEventListener('popstate',safeHash);};
 },[store]);
 useEffect(()=>{store.dispatch({type:'motion',reduced:systemReduced||manualReduced});},[store,systemReduced,manualReduced]);
 useEffect(()=>{if(mounted)try{localStorage.setItem(storageKey,JSON.stringify({quality,reduced:manualReduced}));}catch{/* Storage unavailable. */}},[mounted,quality,manualReduced]);
 useEffect(()=>{
  if(!mounted)return;let cancelled=false;const container=stage.current;if(!container)return;
  function fail(){if(cancelled)return;runtime.current?.dispose();runtime.current=null;setStatus('fallback');setStats(null);if(anchor.current)anchor.current.dataset.visible='false';}
  const timer=window.setTimeout(()=>{void import('./runtime').then(({createNexusRuntime})=>{
   if(cancelled)return;try{const instance=createNexusRuntime(container,latest.current,s=>{if(!cancelled)setStats(s);},fail,p=>{
    const el=anchor.current;if(!el||cancelled)return;el.dataset.visible=String(p.visible);if(p.visible){el.style.left=`${p.x}%`;el.style.top=`${p.y}%`;}
   },openDetail);if(cancelled){instance.dispose();return;}runtime.current=instance;setStatus('live');}catch(error){console.warn('[NEXUS] Graphics unavailable:',error);fail();}
  }).catch(fail);},100);
  return()=>{cancelled=true;clearTimeout(timer);runtime.current?.dispose();runtime.current=null;};
 },[mounted]);
 useEffect(()=>{runtime.current?.update(latest.current);},[sector,state.reducedMotion,quality,technical,spread,replay,inspection]);
 useEffect(()=>{if(!cinema)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setCinema(false);};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[cinema]);
 const poster=`${base}/images/nexus-${state.activeChapter}.webp`;
 const inspectLabels=pt?['Inspecionar núcleo','Explorar sistemas','Consultar acervo','Inspecionar experimento','Conhecer o autor']:['Inspect core','Explore systems','Browse archive','Inspect experiment','Meet the author'];
 const navigation={sector,href:linkTo,onNavigate};
 return <div className="nexus" data-dark={sector===1||sector===3} data-cinema={cinema} data-reduced={state.reducedMotion||!mounted} data-quality={quality}>
  <div className="nx-stage"><img src={poster} className="nx-poster" alt="" width={1440} height={900} fetchPriority="high"/><div ref={stage} className="nx-canvas" data-live={status==='live'} aria-hidden="true"/><div className="nx-veil"/><SpatialAnnotation anchor={anchor} sector={sector} label={inspectLabels[sector]} onInspect={openDetail}/></div>
  <header className="nx-header"><a className="nx-brand" href={`${base}/${locale}/`} aria-label="Arthur Carvalho — The Art of Building"><svg viewBox="0 0 44 34" width="40" aria-hidden="true"><path d="M3 17 15 4h14l12 13-12 13H15Z M12 17 22 7l10 10-10 10Z M17 17l5-5 5 5-5 5Z" stroke="currentColor" fill="none" strokeWidth="1.3"/></svg><span>ARTHUR CARVALHO<small>THE ART OF BUILDING / NEXUS</small></span></a><div className="nx-top-actions"><span className="nx-version">ARCHITECTURAL INTELLIGENCE</span><OpticLink href={`${base}/${locale==='pt'?'en':'pt'}/#${state.activeChapter}`} lang={pt?'en':'pt-BR'} aria-label={pt?'English':'Português'}>{pt?'EN':'PT'}</OpticLink><OpticLink glyph="arrow" href={indexUrl}>{t.index}</OpticLink>{mounted&&<OpticButton glyph="cinema" aria-pressed={cinema} onClick={()=>setCinema(v=>!v)}>{cinema?t.exitCinema:t.cinema}</OpticButton>}</div></header>
  <main id="main" className="nx-main"><div className="nx-copy" key={state.activeChapter}>
   <p className="nx-eyebrow">0{sector+1} / {sectorNames[sector]}</p><h1>{section.title[0]}<span>{section.title[1]}</span></h1><p className="nx-subtitle">{section.subtitle}</p><p className="nx-description">{section.description}</p>
   <div className="nx-actions"><OpticCommand href={sector===1||sector===2||sector===3?`${base}/${locale}/engineering/#${sector===1?'systems':sector===2?'archive':'process'}`:linkTo('archive')} caption={sector===1?'02 / SYSTEMS EXPLORER':sector===3?'04 / ENGINEERING LAB':'03 / PROJECT REPOSITORY'} onClick={e=>{if(sector===0||sector===4)onNavigate(e,'archive');}}>{sector===1?(pt?'Explorar sistemas':'Explore systems'):sector===2?(pt?'Abrir acervo':'Open archive'):sector===3?(pt?'Abrir laboratório':'Open laboratory'):t.explore}</OpticCommand>{mounted&&<button type="button" className="op-text" onClick={openDetail}>{t.about}<Glyph name="arrow"/></button>}</div>
   {mounted&&<div className="nx-sector-tools"><OpticButton glyph="scan" aria-pressed={technical} disabled={status!=='live'} onClick={()=>setTechnical(v=>!v)}>{t.technical}</OpticButton>{sector===0&&<OpticButton glyph="core" aria-pressed={inspection} disabled={status!=='live'} onClick={()=>setInspection(v=>!v)}>{pt?'Vista explodida':'Exploded view'}</OpticButton>}{(sector===0||sector===3)&&<OpticButton glyph="replay" disabled={status!=='live'||state.reducedMotion} onClick={()=>setReplay(v=>v+1)}>{t.replay}</OpticButton>}{sector===3&&<label className="op-range">{t.spread}<input type="range" min="0" max="1" step=".01" value={spread} disabled={status!=='live'} onChange={e=>setSpread(+e.currentTarget.value)}/><output>{Math.round(spread*100)}%</output></label>}</div>}
   <div className="nx-details"><span>{pt?'SETOR':'SECTOR'}<strong>{section.label}</strong></span><span>{pt?'ATMOSFERA':'ATMOSPHERE'}<strong>{sector===1||sector===3?'Technological Dark':'Architectural Light'}</strong></span></div>
  </div></main>
  <InstrumentPanel {...{locale,sector,mounted,status,stats,quality,systemReduced}} reduced={state.reducedMotion} onQuality={setQuality} onReduced={setManualReduced} open={instrument} onToggle={()=>setInstrument(v=>!v)}/>
  <SpatialMap {...navigation} label={t.map}/><SpatialDock {...navigation} label={t.navigation}/>
  <footer className="nx-footer"><span>NEXUS / OPTIC</span><span>THE ART OF BUILDING · PORTFOLIO 2.0</span></footer>
  <dialog ref={dialog} className="nx-dialog op-dialog" aria-labelledby="nx-detail-title" onClose={()=>trigger.current?.focus()} onClick={e=>{if(e.target===dialog.current)dialog.current.close();}}><article><p className="nx-eyebrow">0{sector+1} / {sectorNames[sector]}</p><h2 id="nx-detail-title">{section.subtitle}</h2><p>{section.detail}</p><div className="op-dialog-actions"><OpticLink glyph="arrow" href={linkTo(state.activeChapter)}>{t.direct}</OpticLink><OpticButton glyph="close" onClick={()=>dialog.current?.close()}>{t.close}</OpticButton></div></article></dialog>
 </div>;
}
