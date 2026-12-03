export const mix = (a:number,b:number,t:number) => a+(b-a)*t;
export function smooth(t:number):number { t=Math.max(0,Math.min(1,t)); return t*t*(3-2*t); }
// Migrated from the PoC. Time is supplied by the caller, not read internally.
export class Transition {
  private from:number; private to:number; private start=0; private duration=1;
  private value:number;
  constructor(value=0){this.value=value;this.from=value;this.to=value;}
  sample(now:number):number { this.value=mix(this.from,this.to,smooth((now-this.start)/this.duration));return this.value; }
  target(value:number,now:number,duration=1200):void {
    this.from=this.sample(now);this.to=value;this.start=now;this.duration=Math.max(1,duration);
    if(duration<=0){this.from=value;this.value=value;}
  }
}
