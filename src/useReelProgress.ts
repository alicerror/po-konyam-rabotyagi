import {useEffect} from 'react';
type Progress={playing:boolean;value:number;run:number};
const values=new Map<string,Progress>();
const listeners=new Set<()=>void>();
export const reelProgressStore={subscribe:(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn);};},get:(id:string)=>values.get(id)};
/** Report real playback checkpoints; the outer navigation interpolates between them. */
export function useReelProgress(id:string,playing:boolean,step:number,total:number,run=0){
 useEffect(()=>{values.set(id,{playing,value:Math.min(1,step/total),run});listeners.forEach(fn=>fn());window.dispatchEvent(new CustomEvent('reel-progress',{detail:{id,playing,value:Math.min(1,step/total),run}}));},[id,playing,step,total,run]);
}
