import {useContext,useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from 'react';
import {scenes} from './Showcase';
import {TripApp} from './App';
import {StaleSearchDemo} from './StaleSearchDemo';
import {MeetingChangeDemo} from './MeetingChangeDemo';
import {BookingRecovery} from './BookingRecovery';
import {TripSetupDemo} from './TripSetupDemo';
import {ReadyDocumentsDemo} from './ReadyDocumentsDemo';
import {StatusBar} from './StatusBar';
import {ScenarioSound} from './ScenarioSound';
import {ScenarioAudioReadyContext} from './setupSound';
import {selectShowreel} from './useShowreelFocus';
import './mobile-showcase.css';
const noop=()=>{};
function Playback({index}:{index:number}) {
 if(index===0)return <div className="primary-demo" id="main-scenario"><TripApp demo onExit={noop} onReplay={noop} onStart={noop}/></div>;
 if(index===1)return <StaleSearchDemo/>;
 if(index===2)return <MeetingChangeDemo/>;
 if(index===3)return <BookingRecovery chrome={<StatusBar/>}/>;
 if(index===4)return <TripSetupDemo/>;
 return <ReadyDocumentsDemo chrome={<StatusBar/>}/>;
}
export function MobileShowcase(){
 const pageReady=useContext(ScenarioAudioReadyContext);
 const root=useRef<HTMLDivElement>(null);
 const [active,setActive]=useState(()=>Math.max(0,scenes.findIndex(s=>s.id===location.hash.slice(1))));
 const [scale,setScale]=useState(()=>Math.min(.9,(window.innerWidth-24)/450));
 useLayoutEffect(()=>{selectShowreel(scenes[active].id);history.replaceState(null,'','#'+scenes[active].id);},[active]);
 useLayoutEffect(()=>{
  const el=root.current;if(!el)return;
  const resize=()=>setScale(Math.min(.9,(el.clientWidth-24)/450));
  const observer=new ResizeObserver(resize);observer.observe(el);resize();
  const section=el.querySelector<HTMLElement>(`[data-mobile-scene="${scenes[active].id}"]`);
  if(active>0&&section)el.scrollTop=section.offsetTop-16;
  return()=>observer.disconnect();
 },[]);
 useEffect(()=>{
  const el=root.current;if(!el)return;
  let frame=0;
  const measure=()=>{
   frame=0;const bounds=el.getBoundingClientRect();let best=-1,largest=0;
   el.querySelectorAll<HTMLElement>('.mobile-playback').forEach((node,i)=>{
    const r=node.getBoundingClientRect();const visible=Math.max(0,Math.min(r.bottom,bounds.bottom)-Math.max(r.top,bounds.top));
    if(visible>largest){largest=visible;best=i;}
   });
   if(best>=0)setActive(best);
  };
  const update=()=>{if(!frame)frame=requestAnimationFrame(measure);};
  el.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update();
  return()=>{el.removeEventListener('scroll',update);window.removeEventListener('resize',update);cancelAnimationFrame(frame);};
 },[]);
 return <div ref={root} className="showcase mobile-showcase" style={{'--deck-scale':scale} as CSSProperties}>
  <header className="mobile-brand">По коням, работяги</header>
  {scenes.map((scene,i)=><section key={scene.id} className={'mobile-scene'+(scene.id==='finale'?' mobile-finale':'')} data-mobile-scene={scene.id} aria-label={scene.title}>
   {scene.id!=='finale'&&<div className="mobile-copy"><h1>{scene.title}</h1><p>{scene.caption.replace(/\.$/,'')}</p></div>}
   <div className="mobile-playback">
    {scene.id==='finale'?<img className="mobile-finale-art" src={import.meta.env.BASE_URL+'assets/finale/vse.png'} alt="Всё!"/>:active===i&&pageReady?<ScenarioSound enabled scenarioId={scene.id}><Playback index={i}/></ScenarioSound>:<iframe className="mobile-preview" title={scene.title} src={'?thumbnail=1#'+scene.id} tabIndex={-1} aria-hidden="true" loading="lazy"/>}
   </div>
  </section>)}
 </div>;
}
