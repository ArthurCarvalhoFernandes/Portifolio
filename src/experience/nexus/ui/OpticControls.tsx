import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode, ComponentPropsWithoutRef } from 'react';

export type OpticGlyph = 'arrow' | 'scan' | 'replay' | 'cinema' | 'instrument' | 'close' | 'chevron' | 'map' | 'core';
export function Glyph({name}: {name: OpticGlyph}) {
  const paths: Record<OpticGlyph, string> = {
    arrow:'M6 18 18 6M8 6h10v10', scan:'M8 3H3v5m13-5h5v5m0 8v5h-5m-8 0H3v-5M12 7l5 3v5l-5 3-5-3v-5z',
    replay:'M4 10a8 8 0 1 1 2 8M4 4v6h6', cinema:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M9 12h6',
    instrument:'M3 12h4l3-7 4 14 3-7h4', close:'m6 6 12 12M18 6 6 18', chevron:'m7 10 5 5 5-5',
    map:'M12 3 3 8v8l9 5 9-5V8zM12 3v18M3 8l9 5 9-5', core:'M12 2 22 12 12 22 2 12zM12 7l5 5-5 5-5-5z'
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="op-glyph"><path d={paths[name]}/></svg>;
}
export function OpticButton({glyph, children, className='', ...props}: ButtonHTMLAttributes<HTMLButtonElement>&{glyph?:OpticGlyph}) {
  return <button type="button" {...props} className={`op-control ${className}`}>{glyph&&<Glyph name={glyph}/>}<span>{children}</span></button>;
}
export function OpticLink({glyph, children, className='', ...props}: AnchorHTMLAttributes<HTMLAnchorElement>&{glyph?:OpticGlyph}) {
  return <a {...props} className={`op-control ${className}`}>{glyph&&<Glyph name={glyph}/>}<span>{children}</span></a>;
}
export function OpticCommand({children,caption,...props}:AnchorHTMLAttributes<HTMLAnchorElement>&{caption:string}) {
  return <a {...props} className="op-command"><span className="op-command-copy"><strong>{children}</strong><small>{caption}</small></span><span className="op-command-key"><Glyph name="arrow"/></span></a>;
}
export function OpticPanel({children,className='',...props}: ComponentPropsWithoutRef<'aside'>) {
  return <aside {...props} className={`op-panel ${className}`}>{children}</aside>;
}
export function OpticSwitch({checked,disabled,onChange,children}: {checked:boolean;disabled?:boolean;onChange:(v:boolean)=>void;children:ReactNode}) {
  return <label className="op-switch"><span>{children}</span><input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={e=>onChange(e.currentTarget.checked)}/><span className="op-track" aria-hidden="true"><span/></span></label>;
}
