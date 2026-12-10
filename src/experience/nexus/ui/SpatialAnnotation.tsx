import type { RefObject } from 'react';
import {Glyph} from './OpticControls';
// Position is written by the graphics runtime, not by React on every animation frame.
export function SpatialAnnotation({anchor,sector,label,onInspect}:{anchor:RefObject<HTMLDivElement|null>;sector:number;label:string;onInspect:()=>void}) {
 return <div ref={anchor} className="op-annotation" data-visible="false"><span className="op-anchor-dot" aria-hidden="true"/><button type="button" className="op-annotation-button" onClick={onInspect}><span><small>0{sector+1} / INSPECT</small>{label}</span><Glyph name="arrow"/></button></div>;
}
