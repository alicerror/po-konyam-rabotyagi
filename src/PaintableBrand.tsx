import {useEffect, useRef, useState, type PointerEvent} from 'react';

/** An accumulated brush mask reveals the same live text, never its background. */
export function PaintableBrand(){
 const canvas=useRef<HTMLCanvasElement|null>(null);
 const root=useRef<HTMLSpanElement|null>(null);
 const pendingMode=useRef<'paint'|'erase'|null>(null);
 const last=useRef<{x:number;y:number}|null>(null);
 const frame=useRef<number|null>(null);
 const [mask,setMask]=useState<string>();
 const [mode,setMode]=useState<'paint'|'erase'>('paint');
 useEffect(()=>{
  const rearm=(event:globalThis.PointerEvent)=>{
   const header=root.current?.closest('.film-header');
   if(pendingMode.current&&header&&event.clientY>header.getBoundingClientRect().bottom+8){
    setMode(pendingMode.current);pendingMode.current=null;
   }
  };
  document.addEventListener('pointermove',rearm);
  return()=>document.removeEventListener('pointermove',rearm);
 },[]);
 const finishPass=(event:PointerEvent<HTMLSpanElement>)=>{
  last.current=null;
  const surface=canvas.current,ctx=surface?.getContext('2d');
  if(!surface||!ctx)return;
  const label=event.currentTarget.querySelector('.brand-ink-base')!;
  const bounds=label.getBoundingClientRect(),style=getComputedStyle(label);
  if(!bounds.width||!bounds.height)return;
  // Count ink on the actual glyphs, not the empty space surrounding the text.
  const glyphs=document.createElement('canvas');glyphs.width=1200;glyphs.height=240;
  const ink=glyphs.getContext('2d');if(!ink)return;
  ink.scale(1200/bounds.width,240/bounds.height);
  ink.font=`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  ink.textAlign='center';
  const metrics=ink.measureText(label.textContent!);
  const ascent=metrics.fontBoundingBoxAscent??metrics.actualBoundingBoxAscent;
  const descent=metrics.fontBoundingBoxDescent??metrics.actualBoundingBoxDescent;
  ink.fillText(label.textContent!,bounds.width/2,(bounds.height-ascent-descent)/2+ascent);
  const letters=ink.getImageData(0,0,1200,240).data;
  const painted=ctx.getImageData(0,0,1200,240).data;
  let total=0,covered=0;
  for(let i=3;i<letters.length;i+=4){total+=letters[i];covered+=letters[i]*painted[i]/255;}
  const ratio=total?covered/total:0;
  event.currentTarget.dataset.paintCoverage=ratio.toFixed(3);
  if(mode==='paint'&&ratio>.94){
   ctx.globalCompositeOperation='source-over';ctx.fillStyle='#fff';ctx.fillRect(0,0,1200,240);
   pendingMode.current='erase';setMask(surface.toDataURL());
  }else if(mode==='erase'&&ratio<.06){
   ctx.clearRect(0,0,1200,240);pendingMode.current='paint';setMask(undefined);
  }
 };
 useEffect(()=>()=>{if(frame.current!==null)cancelAnimationFrame(frame.current);},[]);
 const paint=(event:PointerEvent<HTMLSpanElement>)=>{
  if(event.pointerType==='touch'&&event.buttons===0)return;
  const bounds=event.currentTarget.getBoundingClientRect();
  if(!bounds.width||!bounds.height)return;
  const surface=canvas.current??(canvas.current=document.createElement('canvas'));
  if(surface.width!==1200){surface.width=1200;surface.height=240;}
  const ctx=surface.getContext('2d');if(!ctx)return;
  const point={x:(event.clientX-bounds.left)/bounds.width*1200,y:(event.clientY-bounds.top)/bounds.height*240};
  const previous=last.current??point;
  const steps=Math.max(1,Math.ceil(Math.hypot(point.x-previous.x,point.y-previous.y)/8));
  ctx.globalCompositeOperation=mode==='erase'?'destination-out':'source-over';
  ctx.fillStyle='#fff';
  for(let step=0;step<=steps;step++){
   const x=previous.x+(point.x-previous.x)*step/steps;
   const y=previous.y+(point.y-previous.y)*step/steps;
   // Slanted bristles with irregular ends echo the torn edges of Road Rage.
   ctx.beginPath();
   ctx.moveTo(x-47,y+63);ctx.lineTo(x-30,y+14);ctx.lineTo(x-27,y+29);
   ctx.lineTo(x-8,y-72);ctx.lineTo(x+1,y-55);ctx.lineTo(x+13,y-81);
   ctx.lineTo(x+18,y-57);ctx.lineTo(x+36,y-68);ctx.lineTo(x+27,y-18);
   ctx.lineTo(x+43,y-32);ctx.lineTo(x+17,y+70);ctx.lineTo(x+9,y+52);
   ctx.lineTo(x-6,y+81);ctx.lineTo(x-10,y+59);ctx.lineTo(x-28,y+74);
   ctx.closePath();ctx.fill();
  }
  last.current=point;
  if(frame.current===null)frame.current=requestAnimationFrame(()=>{
   frame.current=null;setMask(surface.toDataURL());
  });
 };
 return <span ref={root} className="film-brand paintable-brand" data-brush-mode={mode} onPointerEnter={e=>{last.current=null;paint(e);}} onPointerMove={paint} onPointerDown={paint} onPointerLeave={finishPass}>
  <span className="brand-ink-base">По коням, работяги</span>
  <span className="brand-ink-painted" aria-hidden="true" style={{maskImage:mask?`url("${mask}")`:'linear-gradient(transparent,transparent)',WebkitMaskImage:mask?`url("${mask}")`:'linear-gradient(transparent,transparent)'}}>По коням, работяги</span>
 </span>;
}
