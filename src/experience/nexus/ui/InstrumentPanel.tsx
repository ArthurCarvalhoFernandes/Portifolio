import {qualityProfiles,type Quality} from '../../core/spatial.ts';
import {nexusContent,sectorNames} from '../content';
import type {Locale} from '../../../i18n/content.ts';
import type {Telemetry} from '../runtime';
import {Glyph,OpticButton,OpticPanel,OpticSwitch} from './OpticControls';
interface Props {locale:Locale; sector:number; mounted:boolean; status:'loading'|'live'|'fallback'; stats:Telemetry|null; quality:Quality; reduced:boolean; systemReduced:boolean; onQuality:(q:Quality)=>void; onReduced:(v:boolean)=>void; open:boolean; onToggle:()=>void;}
export function InstrumentPanel({locale,sector,mounted,status,stats,quality,reduced,systemReduced,onQuality,onReduced,open,onToggle}:Props) {
 const t=nexusContent[locale],pt=locale==='pt';
 return <OpticPanel className="op-instrument" aria-label={t.graphics}>
  <OpticButton glyph="instrument" className="op-instrument-trigger" aria-expanded={open} aria-controls="optic-instrument-content" onClick={onToggle} disabled={!mounted}><span className="op-instrument-name">{t.graphics}<small>{status==='live'?`${reduced?t.paused:stats?.fps??'—'}${reduced?'':' FPS'}`:status==='loading'&&mounted?t.loading:t.fallback}</small></span><Glyph name="chevron"/></OpticButton>
  <div id="optic-instrument-content" className="op-instrument-content" hidden={!open}>
   <div className="op-instrument-heading"><span className="op-kicker">0{sector+1} / SYSTEM</span><h2>{sectorNames[sector]}</h2><p className="op-status" data-live={status==='live'} role="status"><i/>{status==='live'?t.live:status==='loading'&&mounted?t.loading:t.fallback}</p></div>
   {stats&&status==='live'&&<dl><div><dt>{t.triangles}</dt><dd>{stats.triangles.toLocaleString(pt?'pt-BR':'en')}</dd></div><div><dt>{t.frames}</dt><dd>{reduced?t.paused:stats.fps}</dd></div><div><dt>{t.calls}</dt><dd>{stats.calls}</dd></div><div><dt>{t.resolution}</dt><dd>{stats.width} × {stats.height}</dd></div></dl>}
   {mounted&&<div className="op-options"><label className="op-select-label">{t.quality}<span className="op-select"><select value={quality} disabled={status!=='live'} onChange={e=>onQuality(e.currentTarget.value as Quality)}>{Object.keys(qualityProfiles).map(q=><option key={q} value={q}>{q[0].toUpperCase()+q.slice(1)}</option>)}</select><Glyph name="chevron"/></span></label><OpticSwitch checked={reduced} disabled={systemReduced} onChange={onReduced}>{t.motion}</OpticSwitch>{systemReduced&&<small>{pt?'Preferência do sistema ativa.':'System preference enabled.'}</small>}</div>}
  </div>
 </OpticPanel>;
}
