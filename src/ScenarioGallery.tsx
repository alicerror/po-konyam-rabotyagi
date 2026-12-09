import {useLayoutEffect,useRef,type ReactNode} from 'react';

/** Fit the presentation frames, keeping each mobile artboard at its authored size. */
export function ScenarioGallery({children,three=false,id="additional-scenarios"}:{children:ReactNode;three?:boolean;id?:string}) {
 const root=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{
  const el=root.current;if(!el)return;
  const fit=()=>{
   if(window.innerWidth<=700){el.style.removeProperty('--preview-height');el.style.removeProperty('--preview-zoom');return;}
   const stories=Array.from(el.querySelectorAll<HTMLElement>('.recovery-story'));
   const caption=Math.max(...stories.map(s=>s.getBoundingClientRect().height));
   const heading=el.previousElementSibling?.classList.contains('what-if-heading')?el.previousElementSibling.getBoundingClientRect().height:0;
   const height=Math.max(120,window.innerHeight-heading-48-20-caption-24);
   const panel=el.querySelector<HTMLElement>('.recovery-device-area');
   const zoom=Math.min(1,(height-32)/920,((panel?.clientWidth||450)-32)/450);
   el.style.setProperty('--preview-height',height+'px');
   el.style.setProperty('--preview-zoom',String(zoom));
   // A restrained close-up keeps the download context readable without a large camera jump.
   el.style.setProperty('--download-closeup',String(1.25));
   el.style.setProperty('--notification-closeup',String(1.25));
  };
  const observer=new ResizeObserver(fit);
  el.querySelectorAll('.recovery-story').forEach(s=>observer.observe(s));
  if(el.previousElementSibling?.classList.contains('what-if-heading'))observer.observe(el.previousElementSibling);
  window.addEventListener('resize',fit);fit();
  return()=>{observer.disconnect();window.removeEventListener('resize',fit);};
 },[]);
 return <div className={"scenario-gallery"+(three?" scenario-gallery-three":"")} id={id} ref={root}>{children}</div>;
}
