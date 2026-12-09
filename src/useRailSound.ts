import {useEffect,useRef} from 'react';
import {playTypeUITick} from './typeuiTap';

/** Page navigation has its own audio, independent of phone mute. */
export function useRailSound(enabled:boolean){
 const context=useRef<AudioContext|null>(null);
 const armed=useRef(false),active=useRef(enabled);
 active.current=enabled;
 const arm=()=>{
  if(!active.current)return;
  armed.current=true;
  try{
   const ctx=context.current??(context.current=new AudioContext());
   if(ctx.state!=='running')void ctx.resume().catch(()=>{});
  }catch{}
 };
 useEffect(()=>{
  // Wheel events alone do not unlock audio in every browser.
  document.addEventListener('pointerdown',arm);
  document.addEventListener('keydown',arm);
  return()=>{document.removeEventListener('pointerdown',arm);document.removeEventListener('keydown',arm);};
 },[]);
 useEffect(()=>()=>{armed.current=false;void context.current?.close();context.current=null;},[]);
 const cross=(from:number,to:number)=>{
  if(!active.current||!armed.current||document.hidden)return;
  const ctx=context.current;if(!ctx)return;
  const requested=performance.now();
  const emit=()=>{
   if(!active.current||!armed.current||document.hidden||context.current!==ctx||ctx.state!=='running'||performance.now()-requested>250)return;
   for(let i=0;i<Math.abs(to-from);i++)playTypeUITick(ctx,ctx.currentTime+i*.03);
  };
  if(ctx.state==='running')emit();
  else void ctx.resume().then(emit).catch(()=>{});
 };
 return {arm,cross};
}
