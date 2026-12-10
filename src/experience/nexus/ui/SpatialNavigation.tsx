import type { MouseEvent } from 'react';
import {chapterIds,type ChapterId} from '../../core/types.ts';
import {sectorNames} from '../content';
import {Glyph, OpticPanel} from './OpticControls';
const names=['Origin','Structure','Archive','Playground','Author'];
const points=[[50,50],[22,23],[78,23],[22,77],[78,77]];
export interface NavigationProps {sector:number; label:string; href:(id:ChapterId)=>string; onNavigate:(event:MouseEvent<HTMLAnchorElement>,id:ChapterId)=>void;}
export function SpatialDock({sector,label,href,onNavigate}:NavigationProps) {
  return <nav className="op-dock" aria-label={label}><div className="op-dock-mark" aria-hidden="true"><Glyph name="core"/></div><div className="op-dock-links">{chapterIds.map((id,i)=><a key={id} href={href(id)} aria-current={sector===i?'location':undefined} onClick={e=>onNavigate(e,id)}><small>0{i+1}</small><span>{names[i]}<em>{sectorNames[i]}</em></span><i aria-hidden="true"/></a>)}</div></nav>;
}
export function SpatialMap({sector,label,href,onNavigate}:NavigationProps) {
  return <OpticPanel className="op-map" aria-label={label}><div className="op-map-header"><Glyph name="map"/><span>{label}</span><small>0{sector+1}/05</small></div><div className="op-map-graphic"><svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="50" rx="43" ry="39"/><ellipse cx="50" cy="50" rx="31" ry="28" strokeDasharray="2 4"/>{points.slice(1).map(([x,y],i)=><path key={i} d={`M50 50L${x} ${y}`} className={sector===i+1?'op-map-active':undefined}/>)}</svg>{points.map(([x,y],i)=><a key={i} href={href(chapterIds[i])} style={{left:`${x}%`,top:`${y}%`}} aria-label={sectorNames[i]} aria-current={sector===i?'location':undefined} onClick={e=>onNavigate(e,chapterIds[i])}><span>0{i+1}</span></a>)}</div></OpticPanel>;
}
