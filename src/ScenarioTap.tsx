import {useEffect,useState,type RefObject} from 'react';

/** Same tap marker as the main demo, anchored to the actual control even in scaled previews. */
export function ScenarioTap({root,target,step}:{root:RefObject<HTMLElement|null>;target:string;step:string}){
 const [point,setPoint]=useState<{left:number;top:number}|null>(null);
 useEffect(()=>{
  const host=root.current;const shell=host?.querySelector<HTMLElement>('.recovery-shell');
  const control=host?.querySelector<HTMLElement>(target);
  if(!shell||!control){setPoint(null);return;}
  // Scroll only inside the phone; never pull the surrounding page away from the other demo.
  for(let parent=control.parentElement;parent&&parent!==shell;parent=parent.parentElement){
   if(parent.scrollHeight>parent.clientHeight&&/(auto|scroll)/.test(getComputedStyle(parent).overflowY)){
    const p=parent.getBoundingClientRect(),c=control.getBoundingClientRect();
    const scale=p.height/parent.offsetHeight;
    if(c.bottom>p.bottom)parent.scrollBy({top:(c.bottom-p.bottom+16)/scale,behavior:'smooth'});
    else if(c.top<p.top)parent.scrollBy({top:(c.top-p.top-16)/scale,behavior:'smooth'});
   }
  }
  const measure=()=>{const frame=shell.getBoundingClientRect();const rect=control.getBoundingClientRect();const scale=frame.width/shell.offsetWidth;setPoint({left:(rect.left+rect.width*.8-frame.left)/scale-22,top:(rect.top+rect.height*.5-frame.top)/scale-22});};
  measure();const observer=new ResizeObserver(measure);observer.observe(shell);observer.observe(control);
  host?.addEventListener('scroll',measure,true);
  return()=>{observer.disconnect();host?.removeEventListener('scroll',measure,true);};
 },[root,target,step]);
 return point?<span key={step} className="recovery-pointer scenario-tap" style={point} aria-hidden="true"/>:null;
}
