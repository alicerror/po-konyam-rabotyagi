import {useEffect,useState,type RefObject} from 'react';

export function ReadyReelPointer({root,phase}:{root:RefObject<HTMLElement|null>;phase:number}){
 const [point,setPoint]=useState({left:290,top:440});
 useEffect(()=>{
  let frame=0;const start=performance.now();
  const track=(now:number)=>{
   const host=root.current,shell=host?.querySelector<HTMLElement>('.recovery-shell');
   if(shell){
    if(phase<=1){
     const t=phase===1?Math.min(1,(now-start)/1600):0;
     setPoint({left:290,top:440-110*Math.sin(Math.PI*t)});
    }else{
     const control=host?.querySelector<HTMLElement>(phase===3?'.journey-caption':'.flights-card .secondary');
     if(control){const a=shell.getBoundingClientRect(),b=control.getBoundingClientRect(),scale=a.width/shell.offsetWidth;setPoint({left:(b.left+b.width*.8-a.left)/scale-22,top:(b.top+b.height*.5-a.top)/scale-22});}
    }
   }
   frame=requestAnimationFrame(track);
  };
  frame=requestAnimationFrame(track);return()=>cancelAnimationFrame(frame);
 },[root,phase]);
 return <span className={'recovery-pointer ready-reel-pointer '+((phase===3||phase===6)?'is-tapping':'')} style={point} aria-hidden="true"/>;
}
