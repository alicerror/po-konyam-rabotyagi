import {useEffect,useRef} from 'react';
type Progress={playing:boolean;value:number;run:number};
const values=new Map<string,Progress>();
const listeners=new Set<()=>void>();
export const reelProgressStore={subscribe:(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn);};},get:(id:string)=>values.get(id)};
/** One elapsed-time clock per playback run, independent of UI checkpoints. */
export function useReelProgress(id:string,playing:boolean,_step:number,_total:number,run=0,duration=30000){
 const clock=useRef<{run:number;started:number|null}>({run,started:null});
 useEffect(()=>{
  if(clock.current.run!==run)clock.current={run,started:null};
  if(playing&&clock.current.started===null)clock.current.started=performance.now();
  let frame=0;
  const publish=(now:number)=>{
   const value=clock.current.started===null?0:Math.min(1,Math.max(0,(now-clock.current.started)/Math.max(1,duration)));
   values.set(id,{playing,value,run});listeners.forEach(fn=>fn());
   window.dispatchEvent(new CustomEvent('reel-progress',{detail:{id,playing,value,run}}));
   if(playing&&value<1)frame=requestAnimationFrame(publish);
  };
  publish(performance.now());
  return()=>cancelAnimationFrame(frame);
 },[id,playing,run,duration]);
}
