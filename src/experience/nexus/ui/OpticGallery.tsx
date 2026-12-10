import {useState,type MouseEvent} from 'react';
import {OpticButton,OpticCommand,OpticPanel,OpticSwitch} from './OpticControls';
import {SpatialDock,SpatialMap} from './SpatialNavigation';
import {chapterIds,type ChapterId} from '../../core/types.ts';
export default function OpticGallery({base}:{base:string}) {
 const [technical,setTechnical]=useState(false),[reduced,setReduced]=useState(false),[sector,setSector]=useState(0),[quality,setQuality]=useState('balanced'),[count,setCount]=useState(0);
 const nav={sector,href:(id:ChapterId)=>`${base}/pt/#${id}`,onNavigate:(e:MouseEvent<HTMLAnchorElement>,id:ChapterId)=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();setSector(chapterIds.indexOf(id));}};
 return <div className="nexus op-gallery" data-reduced={reduced} data-quality={quality}>
  <header><p className="nx-eyebrow">NEXUS / OPTIC — DESIGN SYSTEM</p><h1>Optical instruments.</h1><p>Laboratório de componentes reais do portfólio. Os estados abaixo são independentes da cena 3D.</p><a href={`${base}/pt/`}>Voltar ao NEXUS ↗</a></header>
  <div className="op-gallery-grid">
   <OpticPanel><p className="op-kicker">01 / COMMAND</p><h2>Ações e prioridades</h2><OpticCommand href={`${base}/pt/#archive`} caption="03 / PROJECT REPOSITORY">Explorar projetos</OpticCommand><div className="nx-sector-tools"><OpticButton glyph="scan" aria-pressed={technical} onClick={()=>setTechnical(v=>!v)}>Vista técnica</OpticButton><OpticButton glyph="replay" onClick={()=>setCount(v=>v+1)}>Formação ({count})</OpticButton><OpticButton disabled>Indisponível</OpticButton></div></OpticPanel>
   <OpticPanel><p className="op-kicker">02 / SETTINGS</p><h2>Configuração</h2><OpticSwitch checked={reduced} onChange={setReduced}>Reduzir movimento</OpticSwitch><label className="op-select-label">Qualidade gráfica<span className="op-select"><select value={quality} onChange={e=>setQuality(e.currentTarget.value)}>{['eco','balanced','high','cinematic'].map(q=><option key={q}>{q}</option>)}</select></span></label></OpticPanel>
   <OpticPanel><p className="op-kicker">03 / MATERIALS</p><h2>Superfícies ópticas</h2><div className="op-material-samples"><span>Smoked optic</span><span>Clear optic</span><span>Ceramic alloy</span></div></OpticPanel>
  </div><div className="op-gallery-nav"><SpatialMap {...nav} label="Mapa do complexo"/><SpatialDock {...nav} label="Navegação espacial"/></div>
 </div>;
}
