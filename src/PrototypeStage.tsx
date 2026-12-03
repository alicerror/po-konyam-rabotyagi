import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createFieldActors, stepField, type FieldObstacle } from './field-motion';
import './prototype-stage.css';

const extraJobs=['watering','raking','wheelbarrow','grain','harvest'];
const workers=Array.from({length:17},(_,i)=>({
  id:i+1, job:i>=12?extraJobs[i-12]:i<7?'rider':i===7||i===11?'sower':i===9?'hay':'plough',
  asset:import.meta.env.BASE_URL+'assets/stage/team/'+(i<7?'rider':'job')+'-'+String(i+1).padStart(2,'0')+'.png',
}));
function LivingField({active,paused}:{active:boolean;paused:boolean}) {
  const field=useRef<HTMLDivElement>(null);
  const elements=useRef<(HTMLDivElement|null)[]>([]);
  const actors=useRef<ReturnType<typeof createFieldActors>>([]);
  useEffect(()=>{
    const root=field.current;if(!root)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width: 500px)');
    let frame=0,last=0,width=0,height=0,phoneLeft=0,phoneRight=0;
    const phone=root.closest('.prototype-stage')?.querySelector('.stage-phone-space');
    const paint=()=>actors.current.forEach((a,i)=>{
      const el=elements.current[i];if(!el)return;
      el.style.transform='translate('+Math.round(a.x)+'px,'+Math.round(a.y)+'px)';
      el.style.setProperty('--facing',String(a.facing));
    });
    const resize=()=>{
      const w=root.clientWidth,h=root.clientHeight;
      const area=root.getBoundingClientRect(),device=phone?.getBoundingClientRect();
      const left=device?device.left-area.left:w/2-150,right=device?device.right-area.left:w/2+150;
      if(w===width&&h===height&&left===phoneLeft&&right===phoneRight)return;
      width=w;height=h;
      phoneLeft=left;phoneRight=right;
      const size=width<850?68:width<1200?86:104;
      root.style.setProperty('--actor-size',size+'px');
      actors.current=createFieldActors(workers.map(w=>w.job==='plough'?size*1.15:size),width,height,Math.random,{left,right});
      paint();
    };
    let obstacles:FieldObstacle[]=[],measuredAt=-Infinity;
    const measureObstacles=(now:number)=>{
      if(now-measuredAt<150)return;measuredAt=now;
      const area=root.getBoundingClientRect();
      obstacles=Array.from(document.querySelectorAll<HTMLElement>('.guide-panel, .page-corner, .stage-pause')).filter(el=>el.getBoundingClientRect().width>0).map(el=>{
        const r=el.getBoundingClientRect();return {left:r.left-area.left-10,right:r.right-area.left+10,top:r.top-area.top-10,bottom:r.bottom-area.top+10};
      });
    };
    const tick=(now:number)=>{
      const dt=last?Math.min((now-last)/1000,.035):0;last=now;
      measureObstacles(now);stepField(actors.current,width,height,dt,Math.random,obstacles);paint();frame=requestAnimationFrame(tick);
    };
    const sync=()=>{cancelAnimationFrame(frame);last=0;if(active&&!paused&&!reduced.matches&&!mobile.matches&&!document.hidden)frame=requestAnimationFrame(tick);};
    const observer=new ResizeObserver(()=>{resize();measuredAt=-Infinity;measureObstacles(performance.now());stepField(actors.current,width,height,0,Math.random,obstacles);paint();sync();});observer.observe(root);if(phone)observer.observe(phone);
    document.querySelectorAll('.guide-panel, .page-corner, .stage-pause').forEach(el=>observer.observe(el));
    reduced.addEventListener('change',sync);mobile.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
    // Preserve positions when pausing or folding the field.
    width=root.clientWidth;height=root.clientHeight;
    const area=root.getBoundingClientRect(),device=phone?.getBoundingClientRect();
    phoneLeft=device?device.left-area.left:width/2-150;phoneRight=device?device.right-area.left:width/2+150;
    const size=width<850?68:width<1200?86:104;
    root.style.setProperty('--actor-size',size+'px');
    if(actors.current.length!==workers.length)actors.current=createFieldActors(workers.map(w=>w.job==='plough'?size*1.15:size),width,height,Math.random,{left:phoneLeft,right:phoneRight});
    measureObstacles(performance.now());stepField(actors.current,width,height,0,Math.random,obstacles);paint();sync();
    return()=>{cancelAnimationFrame(frame);observer.disconnect();reduced.removeEventListener('change',sync);mobile.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);};
  },[active,paused]);
  return <div ref={field} className="living-field">{workers.map((worker,i)=><div ref={el=>{elements.current[i]=el;}} key={worker.id} className={'field-actor job-'+worker.job} data-person={worker.id} data-job={worker.job}>
    <div className="actor-facing"><div className="actor-art" style={{backgroundImage:'url("'+worker.asset+'")',animationDelay:'-'+i*.137+'s'}} /></div>
  </div>)}</div>;
}
export function PrototypeStage({children}:{children:ReactNode}) {
  const [universe,setUniverse]=useState(()=>{try{return localStorage.getItem('prototype-universe')==='true';}catch{return false;}});
  const [paused,setPaused]=useState(false);
  const [scale,setScale]=useState(.86);
  useEffect(()=>{const resize=()=>setScale(Math.max(.6,Math.min(.86,(innerHeight-100)/920)));resize();window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize);},[]);
  const toggle=()=>setUniverse(value=>{try{localStorage.setItem('prototype-universe',String(!value));}catch{/* Optional preference. */}return !value;});
  return <div className={'prototype-stage '+(universe?'universe-open':'universe-closed')+(paused?' stage-paused':'')} style={{'--phone-scale':scale} as CSSProperties}>
    <div className="stage-scenery" aria-hidden="true">
      <div className="field-haze" />
      {Array.from({length:150},(_,i)=><svg key={i} className="field-wheat" shapeRendering="crispEdges" viewBox="0 0 16 48" style={{left:((i*61.803)%100)+'%',top:(2+(i*37.719)%93)+'%',height:(22+(i*7)%27)+'px',animationDelay:'-'+i%9+'s',opacity:.07+(i%5)*.02}}><path d="M7 47V6h2v41zM5 5h2v4H5zM3 12h4v3H5v-1H3zM9 9h4v3h-2v2H9zM2 20h3v2h2v3H5v-2H2zM9 17h5v3h-2v2H9zM2 29h3v2h2v3H5v-2H2zM9 26h5v3h-2v2H9z" fill="currentColor" /></svg>)}
      <LivingField active={universe} paused={paused} />
    </div>
    <div className="stage-phone-space"><div className="stage-phone">{children}</div></div>
    <button className="page-corner" aria-label={universe?'Вернуть обычный фон':'Открыть rabotyagi universe'} aria-pressed={universe} onClick={toggle}>
      <span className="corner-copy"><span>непаханное поле</span><strong>rabotyagi universe</strong><span className="corner-hint">{universe?'свернуть мир ↗':'раскрыть поле ↙'}</span></span>
      <span className="corner-fold" aria-hidden="true" />
    </button>
    {universe&&<button className="stage-pause" aria-pressed={paused} onClick={()=>setPaused(value=>!value)}>{paused?'Продолжить движение':'Пауза'}</button>}
  </div>;
}
