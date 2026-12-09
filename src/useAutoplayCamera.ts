import {useEffect,useRef} from 'react';

/** Zoom about a vertical edge; the phone's horizontal centre never moves. */
export function useAutoplayCamera(deviceSelector:string,enabled:boolean,cue:string,findTarget:()=>HTMLElement|null,options:{scale?:number;duration?:number;clearance?:number;edge?:'top'|'bottom'}={}){
 const {scale:closeupScale=1.18,duration=500,clearance=0,edge:fixedEdge}=options;
 const finder=useRef(findTarget);finder.current=findTarget;
 const previousEdge=useRef<'top'|'bottom'|null>(null);
 useEffect(()=>{
  const device=document.querySelector<HTMLElement>(deviceSelector);
  if(!device)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let timer=0,focused=false;
  const pose=(scale:number,edge:'top'|'bottom')=>{
   device.style.setProperty('--camera-scale',String(scale));
   device.style.setProperty('--camera-x','0px');
   // Keeping one original edge fixed guarantees it never crosses the preview edge.
   device.style.setProperty('--camera-y',(edge==='top'?1:-1)*(device.offsetHeight*(scale-1)/2+(scale>1?clearance:0))+'px');
  };
  const reset=()=>pose(1,'top');
  device.classList.add('autoplay-camera');
  device.style.setProperty('--camera-duration',duration+'ms');
  if(!enabled||reduced.matches){reset();previousEdge.current=null;return;}
  const focus=()=>{
   if(focused)return;
   const target=finder.current();if(!target)return;
   const d=device.getBoundingClientRect(),r=target.getBoundingClientRect();
   const unit=d.height/device.offsetHeight;
   const y=(r.top+r.height/2-d.top)/unit;
   const edge=fixedEdge??(y<device.offsetHeight/2?'top':'bottom');
   focused=true;
   const apply=()=>{pose(closeupScale,edge);previousEdge.current=edge;};
   if(previousEdge.current){
    // Every new action gets its own wide → close-up cycle, even on the same edge.
    reset();timer=window.setTimeout(apply,duration+120);
   }else apply();
  };
  focus();
  const observer=new MutationObserver(focus);observer.observe(device,{childList:true,subtree:true});
  const onReduced=()=>{clearTimeout(timer);if(reduced.matches)reset();else{focused=false;focus();}};
  reduced.addEventListener('change',onReduced);
  return()=>{observer.disconnect();clearTimeout(timer);reduced.removeEventListener('change',onReduced);};
 },[deviceSelector,enabled,cue,closeupScale,duration,clearance,fixedEdge]);
 useEffect(()=>()=>{
  const device=document.querySelector<HTMLElement>(deviceSelector);
  device?.style.setProperty('--camera-scale','1');device?.style.setProperty('--camera-y','0px');
 },[deviceSelector]);
}
