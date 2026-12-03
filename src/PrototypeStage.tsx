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

function WorkersField({personalized=false}: {personalized?:boolean}) {
  // Irregular positions persist through prototype interactions; refresh makes a new field.
  const [routes] = useState(() => Array.from({length:personalized?7:6}, () => {
    const reverse=Math.random()>.5;
    const x0=personalized?(reverse?76:5)+Math.random()*15:8+Math.random()*56;
    const x1=personalized?(reverse?5:76)+Math.random()*15:8+Math.random()*56;
    const x2=personalized?30+Math.random()*40:8+Math.random()*56;
    return {
      '--x0': `${x0}%`, '--x1': `${x1}%`, '--x2': `${x2}%`,
      '--face0': x1>=x0?1:-1, '--face1': x2>=x1?1:-1, '--face2': x0>=x2?1:-1,
      '--y0': `${15 + Math.random()*65}%`, '--y1': `${15 + Math.random()*65}%`, '--y2': `${15 + Math.random()*65}%`,
      '--duration': `${(personalized?48:64) + Math.random()*24}s`, '--delay': `${-Math.random()*80}s`,
    } as CSSProperties;
  }));
  const [scenes] = useState(() => {
    const slots = [
      {side:0,x:10,y:28},{side:0,x:54,y:45},{side:0,x:16,y:73},{side:0,x:58,y:66},
      {side:1,x:18,y:26},{side:1,x:53,y:48},{side:1,x:12,y:64},{side:1,x:55,y:78},
    ];
    for (let i=slots.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [slots[i],slots[j]]=[slots[j],slots[i]]; }
    return ['employer','employer','carriage','plough','hay-rest'].map((kind,i)=>({kind,...slots[i],
      style:{left:`${slots[i].x + Math.random()*6-3}%`,top:`${slots[i].y + Math.random()*6-3}%`} as CSSProperties}));
  });
  return <>{personalized && <>
    {routes.map((route,i)=><div className="worker-wanderer personal-rider" key={i} data-person={i+1} style={route}><div className="worker-facing"><div className="worker-rider" style={{backgroundImage:`url("${import.meta.env.BASE_URL}assets/stage/team/rider-${String(i+1).padStart(2,'0')}.png")`}} /></div></div>)}
    {horses.slice(0,6).map(i=><div className="field-runner team-loose-horse" key={i} style={{'--i':i} as CSSProperties}><Horse /></div>)}
  </>}{[0,1].map(side=><div className={`field-side field-side-${side}`} key={side}>
    {!personalized && [0,1,2].map(i=><div className="worker-wanderer" key={i} style={routes[side*3+i]}><div className="worker-facing"><div className="worker-rider" /></div></div>)}
    {scenes.filter(scene=>scene.side===side).map((scene,i)=><div key={i} className={`field-vignette ${scene.kind}`} style={scene.style}><div className="vignette-art" /></div>)}
  </div>)}</>;
}

type StageScene = 'field'|'workers'|'team'|'faces';
const sceneOptions: {value:StageScene; label:string}[] = [
  {value:'field',label:'Поле'}, {value:'workers',label:'Работяги'},
  {value:'team',label:'Команда'}, {value:'faces',label:'Лица'},
];

function FacesField() {
  const [people] = useState(() => {
    const slots = [
      {side:0,x:26,y:17},{side:0,x:71,y:35},{side:0,x:23,y:57},{side:0,x:66,y:79},
      {side:1,x:63,y:20},{side:1,x:27,y:47},{side:1,x:70,y:74},
    ];
    const identities = [1,2,3,4,5,6,7];
    for(let i=identities.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[identities[i],identities[j]]=[identities[j],identities[i]];}
    return slots.map((slot,i)=>({...slot,id:identities[i],style:{
      left:`${slot.x+Math.random()*8-4}%`,top:`${slot.y+Math.random()*6-3}%`,
      '--idle-duration':`${6+Math.random()*5}s`, '--idle-delay':`${-Math.random()*12}s`,
      backgroundImage:`url("${import.meta.env.BASE_URL}assets/stage/team/face-${String(identities[i]).padStart(2,'0')}.png")`,
    } as CSSProperties}));
  });
  return <>{[0,1].map(side=><div className={`field-side field-side-${side} personal-field`} key={side}>
    {people.filter(person=>person.side===side).map(person=><div key={person.id} data-person={person.id} className="team-sprite team-face" style={person.style} />)}
  </div>)}</>;
}

export function PrototypeStage({children}: {children: ReactNode}) {
  const [scene,setScene] = useState<StageScene>(() => { try { const saved=localStorage.getItem('prototype-scene'); return sceneOptions.find(option=>option.value===saved)?.value ?? 'field'; } catch { return 'field'; } });
  const [paused,setPaused] = useState(false);
  const [scale,setScale] = useState(.86);
  useEffect(() => { const resize=()=>setScale(Math.max(.6,Math.min(.86,(window.innerHeight-100)/920))); resize();window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize); },[]);
  const choose=(value:StageScene)=>{setScene(value);try{localStorage.setItem('prototype-scene',value);}catch{/* Storage is optional. */}};
  return <div className={`prototype-stage stage-${scene}${paused?' stage-paused':''}`} style={{'--phone-scale':scale} as CSSProperties}>
    <div className="stage-scenery" aria-hidden="true">
        <div className="field-haze" />
        {Array.from({length:65},(_,i)=><svg key={i} className="field-wheat" viewBox="0 0 20 64" style={{left:`${(i*37)%100}%`,bottom:`${3+(i*13)%42}%`,height:`${20+(i*7)%45}px`,animationDelay:`-${i%8}s`,opacity:.08+(i%4)*.025}}><path d="M10 64V8M10 42L3 35M10 35L17 28M10 28L3 21M10 21L16 14M10 14L7 7" fill="none" stroke="currentColor" strokeWidth="2" /></svg>)}
        {scene==='field' ? <>{horses.map(i=><div className="field-runner" key={i} style={{'--i':i} as CSSProperties}><Horse /></div>)}
        <div className="field-shepherd"><span /></div>
      </> : scene==='faces' ? <FacesField /> : <WorkersField key={scene} personalized={scene==='team'} />}
    </div>
    <div className="stage-phone-space"><div className="stage-phone">{children}</div></div>
    <div className="stage-controls" aria-label="Оформление прототипа">
      <div className="stage-switch" role="group" aria-label="Фон">{sceneOptions.map(option=><button key={option.value} aria-pressed={scene===option.value} onClick={()=>choose(option.value)}>{option.label}</button>)}</div>
      <button className="stage-pause" aria-pressed={paused} onClick={()=>setPaused(!paused)}>{paused?'Продолжить':'Пауза'}</button>
    </div>
  </div>;
}
