import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import './prototype-stage.css';

const asset = (name: string) => `${import.meta.env.BASE_URL}assets/${name}`;
const horses = Array.from({ length: 7 }, (_, i) => i);
function Horse() {
  return <svg className="stage-horse" viewBox="0 0 40 32" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="currentColor" d="M28 4h3V1h2v4h3v3h3v6h-7v6h-5v3H12v-3H8v-5H5v5H2v-9h5v2h17V8h4z" />
    <path fill="#171719" d="M33 8h2v2h-2zM27 5h3v10h-3z" />
    <g className="horse-legs-a" fill="currentColor"><path d="M10 20h4v6h-3v4H6v-3h4zM25 20h4v5h4v3h-6v-3h-2z" /></g>
    <g className="horse-legs-b" fill="currentColor"><path d="M15 20h3v7h3v3h-6zM23 20h3v7h-4v3h-4v-3h5z" /></g>
  </svg>;
}
export function PrototypeStage({children}: {children: ReactNode}) {
  const [scene,setScene] = useState<'orbit'|'field'>(() => { try { return localStorage.getItem('prototype-scene') === 'field' ? 'field' : 'orbit'; } catch { return 'orbit'; } });
  const [paused,setPaused] = useState(false);
  const [scale,setScale] = useState(.86);
  useEffect(() => { const resize=()=>setScale(Math.max(.72,Math.min(.86,(window.innerHeight-100)/920))); resize();window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize); },[]);
  const choose=(value:'orbit'|'field')=>{setScene(value);try{localStorage.setItem('prototype-scene',value);}catch{/* Storage is optional. */}};
  return <div className={`prototype-stage stage-${scene}${paused?' stage-paused':''}`} style={{'--phone-scale':scale} as CSSProperties}>
    <div className="stage-scenery" aria-hidden="true">
      {scene==='orbit' ? <>
        <div className="orbit-line" />
        <div className="orbit-track">{horses.map(i=><div key={i} className="orbit-runner" style={{'--i':i} as CSSProperties}><Horse /></div>)}</div>
        {Array.from({length:9},(_,i)=><div className="stage-star" key={i} style={{left:`${7+(i*31)%87}%`,top:`${12+(i*19)%75}%`,animationDelay:`-${i*1.7}s`}}><img src={asset(`stage/${i%2?'star-wide':'star'}.svg`)} alt="" /></div>)}
      </> : <>
        <div className="field-haze" />
        {Array.from({length:65},(_,i)=><svg key={i} className="field-wheat" viewBox="0 0 20 64" style={{left:`${(i*37)%100}%`,bottom:`${3+(i*13)%42}%`,height:`${20+(i*7)%45}px`,animationDelay:`-${i%8}s`,opacity:.08+(i%4)*.025}}><path d="M10 64V8M10 42L3 35M10 35L17 28M10 28L3 21M10 21L16 14M10 14L7 7" fill="none" stroke="currentColor" strokeWidth="2" /></svg>)}
        {horses.map(i=><div className="field-runner" key={i} style={{'--i':i} as CSSProperties}><Horse /></div>)}
        <div className="field-shepherd"><span /></div>
      </>}
    </div>
    <div className="stage-wordmark">ПО КОНЯМ,<br/><span>РАБОТЯГИ</span><small>Собрали поездки за вас.</small></div>
    <div className="stage-phone-space"><div className="stage-phone">{children}</div></div>
    <div className="stage-controls" aria-label="Оформление прототипа">
      <div className="stage-switch" role="group" aria-label="Фон"><button aria-pressed={scene==='field'} onClick={()=>choose('field')}>Поле</button><button aria-pressed={scene==='orbit'} onClick={()=>choose('orbit')}>Орбита</button></div>
      <button className="stage-pause" aria-pressed={paused} onClick={()=>setPaused(!paused)}>{paused?'Продолжить':'Пауза'}</button>
    </div>
  </div>;
}
