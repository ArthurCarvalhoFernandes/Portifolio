/** Educational mass-balance model. Not a PLC or a plant controller. Units: L, s. */
export const capacity=1000;
export type Mode='manual'|'auto';
export interface Commands {mode:Mode;request:boolean;inlet:number;outlet:number;setpoint:number;fault:boolean;}
export interface Process {time:number;volume:number;pump:boolean;trip:boolean;inflow:number;outflow:number;totalIn:number;totalOut:number;}
export const defaultCommands:Commands={mode:'auto',request:false,inlet:85,outlet:35,setpoint:65,fault:false};
export function initialProcess():Process{return {time:0,volume:420,pump:false,trip:false,inflow:0,outflow:0,totalIn:0,totalOut:0};}
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
export function stepProcess(s:Process,c:Commands,dt:number):Process{
 if(!Number.isFinite(dt)||dt<=0||dt>1)throw new RangeError('Invalid simulation step');
 if(![c.inlet,c.outlet,c.setpoint].every(Number.isFinite))throw new RangeError('Invalid command');
 const level=s.volume/capacity*100, target=clamp(c.setpoint,20,85);
 const trip=s.trip||c.fault||level>=95;
 const demand=c.mode==='manual'?c.request:level<target-3?true:level>target+3?false:s.pump;
 const pump=demand&&!trip&&c.inlet>0;
 const requestedIn=pump?12*clamp(c.inlet,0,100)/100:0;
 const requestedOut=9*clamp(c.outlet,0,100)/100*Math.sqrt(Math.max(0,level/100));
 const out=Math.min(requestedOut,s.volume/dt+requestedIn);
 const input=Math.min(requestedIn,(capacity-s.volume)/dt+out);
 const volume=clamp(s.volume+(input-out)*dt,0,capacity);
 return {time:s.time+dt,volume,pump,trip,inflow:input,outflow:out,totalIn:s.totalIn+input*dt,totalOut:s.totalOut+out*dt};
}
export function resetTrip(s:Process,c:Commands):Process{return !c.fault&&s.volume<capacity*.90?{...s,trip:false,pump:false}:s;}
export function activeAlarms(s:Process,c:Commands):string[]{return [...(c.fault?['fault']:[]),...(s.trip?['trip']:[]),...(s.volume>=capacity*.9?['high']:[]),...(s.volume<=capacity*.15?['low']:[]),...(c.inlet===0?['closed']:[])];}
