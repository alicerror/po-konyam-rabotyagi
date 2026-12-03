import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import './prototype-stage.css';

const horses = Array.from({ length: 7 }, (_, i) => i);
function Horse() {
  return <svg className="stage-horse" viewBox="0 0 40 32" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="currentColor" d="M28 4h3V1h2v4h3v3h3v6h-7v6h-5v3H12v-3H8v-5H5v5H2v-9h5v2h17V8h4z" />
    <path fill="#171719" d="M33 8h2v2h-2zM27 5h3v10h-3z" />
    <g className="horse-legs-a" fill="currentColor"><path d="M10 20h4v6h-3v4H6v-3h4zM25 20h4v5h4v3h-6v-3h-2z" /></g>
    <g className="horse-legs-b" fill="currentColor"><path d="M15 20h3v7h3v3h-6zM23 20h3v7h-4v3h-4v-3h5z" /></g>
  </svg>;
}

function WorkersField() {
  // New routes on each visit; stable during interactions with the prototype.
  const [routes] = useState(() => Array.from({length:6}, (_,i) => ({
    '--x0': `${12 + Math.random()*18}%`, '--x1': `${52 + Math.random()*20}%`,
    '--x2': `${28 + Math.random()*25}%`, '--y0': `${16 + (i%3)*15}%`,
    '--y1': `${20 + (i%3)*15 + Math.random()*7}%`, '--y2': `${13 + (i%3)*15}%`,
    '--duration': `${58 + Math.random()*30}s`, '--delay': `${-Math.random()*60}s`,
  } as CSSProperties)));
  return <>{[0,1].map(side=><div className={`field-side field-side-${side}`} key={side}>
    {[0,1,2].map(i=><div className="worker-wanderer" key={i} style={routes[side*3+i]}><div className="worker-facing"><div className="worker-rider" /></div></div>)}
    <div className={`field-vignette employer employer-${side}`}><div className="vignette-art" /></div>
    {side===0 ? <>
      <div className="field-vignette carriage"><div className="vignette-art" /></div>
      <div className="field-furrows" />
    </> : <>
      <div className="field-vignette plough"><div className="vignette-art" /></div>
      <div className="field-vignette hay-rest"><div className="vignette-art" /></div>
    </>}
  </div>)}</>;
}

export function PrototypeStage({children}: {children: ReactNode}) {
  const [scene,setScene] = useState<'field'|'workers'>(() => { try { return localStorage.getItem('prototype-scene') === 'workers' ? 'workers' : 'field'; } catch { return 'field'; } });
  const [paused,setPaused] = useState(false);
  const [scale,setScale] = useState(.86);
  useEffect(() => { const resize=()=>setScale(Math.max(.6,Math.min(.86,(window.innerHeight-100)/920))); resize();window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize); },[]);
  const choose=(value:'field'|'workers')=>{setScene(value);try{localStorage.setItem('prototype-scene',value);}catch{/* Storage is optional. */}};
  return <div className={`prototype-stage stage-${scene}${paused?' stage-paused':''}`} style={{'--phone-scale':scale} as CSSProperties}>
    <div className="stage-scenery" aria-hidden="true">
        <div className="field-haze" />
        {Array.from({length:scene==='workers'?100:65},(_,i)=><svg key={i} className="field-wheat" viewBox="0 0 20 64" style={{left:`${(i*37)%100}%`,bottom:`${3+(i*13)%(scene==='workers'?77:42)}%`,height:`${20+(i*7)%45}px`,animationDelay:`-${i%8}s`,opacity:.08+(i%4)*.025}}><path d="M10 64V8M10 42L3 35M10 35L17 28M10 28L3 21M10 21L16 14M10 14L7 7" fill="none" stroke="currentColor" strokeWidth="2" /></svg>)}
        {scene==='field' ? <>{horses.map(i=><div className="field-runner" key={i} style={{'--i':i} as CSSProperties}><Horse /></div>)}
        <div className="field-shepherd"><span /></div>
      </> : <WorkersField />}
    </div>
    <div className="stage-phone-space"><div className="stage-phone">{children}</div></div>
    <div className="stage-controls" aria-label="Оформление прототипа">
      <div className="stage-switch" role="group" aria-label="Фон"><button aria-pressed={scene==='field'} onClick={()=>choose('field')}>Поле</button><button aria-pressed={scene==='workers'} onClick={()=>choose('workers')}>Работяги</button></div>
      <button className="stage-pause" aria-pressed={paused} onClick={()=>setPaused(!paused)}>{paused?'Продолжить':'Пауза'}</button>
    </div>
  </div>;
}
