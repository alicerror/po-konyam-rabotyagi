import {useEffect,useRef} from 'react';
import {createPortal} from 'react-dom';
import './site-cursor.css';

/** Viewport-level marker: never scaled or clipped by the demo phones. */
export function SiteCursor(){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=root.current;if(!el)return;
  const fine=matchMedia('(any-hover: hover) and (any-pointer: fine)');
  let targetX=0,targetY=0;
  const hide=()=>{el.hidden=true;el.removeAttribute('data-pressed');document.documentElement.classList.remove('site-cursor-active');};
  const updateMode=()=>{
   const target=document.elementFromPoint(targetX,targetY);
   el.dataset.mode=target?.closest('.app-shell, .recovery-shell')?'tap':'horseshoe';
  };
  const move=(event:PointerEvent)=>{
   if(event.pointerType!=='mouse'||!fine.matches){hide();return;}
   targetX=event.clientX;targetY=event.clientY;updateMode();
   el.hidden=false;
   document.documentElement.classList.add('site-cursor-active');
   el.style.transform=`translate3d(${targetX}px,${targetY}px,0)`;
  };
  const press=(event:PointerEvent)=>{move(event);if(!el.hidden)el.dataset.pressed='true';};
  const release=()=>el.removeAttribute('data-pressed');
  const leave=(event:PointerEvent)=>{if(!event.relatedTarget)hide();};
  const visibility=()=>{if(document.hidden)hide();};
  window.addEventListener('pointermove',move,{passive:true});
  window.addEventListener('pointerdown',press,{passive:true,capture:true});
  window.addEventListener('pointerup',release,{passive:true});
  window.addEventListener('pointercancel',release,{passive:true});
  window.addEventListener('scroll',updateMode,{passive:true,capture:true});
  document.addEventListener('pointerout',leave);window.addEventListener('blur',hide);
  document.addEventListener('visibilitychange',visibility);fine.addEventListener('change',hide);
  return()=>{hide();window.removeEventListener('pointerup',release);window.removeEventListener('pointercancel',release);window.removeEventListener('scroll',updateMode,true);window.removeEventListener('pointermove',move);window.removeEventListener('pointerdown',press,true);document.removeEventListener('pointerout',leave);window.removeEventListener('blur',hide);document.removeEventListener('visibilitychange',visibility);fine.removeEventListener('change',hide);};
 },[]);
 return createPortal(<div ref={root} className="site-cursor" hidden aria-hidden="true"><span><i className="site-cursor-tap"/><img className="site-cursor-horseshoe" src={import.meta.env.BASE_URL+'assets/horseshoe-cursor.svg'} alt=""/></span></div>,document.body);
}
