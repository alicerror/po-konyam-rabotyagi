import {useParadeMusic} from './useParadeMusic';
import {useRailSound} from './useRailSound';
import {ScenarioAudioReadyContext} from './setupSound';
import {ScenarioSound} from './ScenarioSound';
import {PixelParade} from './PixelParade';
import {RestartProgress} from './RestartProgress';
import {useContext,useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from 'react';
import {ChevronDown,ChevronUp,RotateCcw,Maximize2,Minimize2} from 'lucide-react';
import {TripApp} from './App';
import {StaleSearchDemo} from './StaleSearchDemo';
import {MeetingChangeDemo} from './MeetingChangeDemo';
import {BookingRecovery} from './BookingRecovery';
import {TripSetupDemo} from './TripSetupDemo';
import {ReadyDocumentsDemo} from './ReadyDocumentsDemo';
import {StatusBar} from './StatusBar';
import {selectShowreel} from './useShowreelFocus';
import './showcase.css';
import './filmstrip.css';
import './finale.css';
import {MobileShowcase} from './MobileShowcase';
const finaleImage=import.meta.env.BASE_URL+'assets/finale/vse.png';
export const scenes=[
 {id:'main',title:'Собрать командировку без проживания',short:'Собрать командировку',group:0,caption:'Можем отправить так или добавить жилье позже'},
 {id:'stale-search-demo',title:'Поиск устарел, а обратный билет недоступен',short:'Поиск устарел',group:1,caption:'Можем обновить поиск и заменить обратный билет.'},
 {id:'meeting-change-demo',title:'Заявка отправлена, но в Казани вас ждут в другое время',short:'Изменилось время встречи',group:1,caption:'Можем изменить рейс туда через чат с тревел-менеджером.'},
 {id:'booking-recovery',title:'Заявка на согласовании, но билеты оказались недоступны',short:'Билеты недоступны',group:1,caption:'Можем заменить билеты на предложенные варианты или найти другие вручную.'},
 {id:'trip-setup-demo',title:'Куда и когда едем?',short:'Куда и когда едем',group:2,caption:'Можем выбрать город, даты и время прибытия в офис в пункте назначения.'},
 {id:'ready-documents',title:'Скачать билеты в Казань',short:'Документы и билеты',group:2,caption:'Можем открыть готовую поездку и скачать оттуда билеты.'},
 {id:'finale',title:'Всё!',short:'Всё!',group:3,caption:''},
];
const captionLines:Record<string,string[]>={
 'main':['Можем отправить так или добавить жилье позже'],
 'stale-search-demo':['Можем обновить поиск','и заменить обратный билет.'],
 'meeting-change-demo':['Можем изменить рейс туда','через чат с тревел-менеджером.'],
 'booking-recovery':['Можем заменить билеты','на предложенные варианты','или найти другие вручную.'],
};
const typeset=(text:string)=>text.replace(/(^|\s)(а|и|но|в|во|на|с|со|к|ко|у|о|об|от|до|из|за|по|не|без) (?=\S)/gi,'$1$2\u00a0').replace(/(^|\s)(а|и|но|в|во|на|с|со|к|ко|у|о|об|от|до|из|за|по|не|без) (?=\S)/gi,'$1$2\u00a0').replace(/ — /g,'\u00a0— ').replace(/тревел-/g,'тревел‑');
const thumbnail=new URLSearchParams(location.search).has('thumbnail');
export function Showcase(){
 const [mobile,setMobile]=useState(()=>matchMedia('(max-width: 800px)').matches);
 useEffect(()=>{const media=matchMedia('(max-width: 800px)');const update=()=>setMobile(media.matches);media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[]);
 return mobile&&!thumbnail?<MobileShowcase/>:<DesktopShowcase/>;
}
function DesktopShowcase(){
 const night=true;
 const pageReady=useContext(ScenarioAudioReadyContext);
 const railSound=useRailSound(!thumbnail&&pageReady);
 const [expanded,setExpanded]=useState(false);
 const [viewerRun,setViewerRun]=useState(0);
 useEffect(()=>{const restart=()=>setViewerRun(value=>value+1);window.addEventListener('site-ready',restart);return()=>window.removeEventListener('site-ready',restart);},[]);
 const [closing,setClosing]=useState(false);
 const closeTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const setViewer=(open:boolean)=>{if(closeTimer.current)clearTimeout(closeTimer.current);if(open){setDemo(true);setViewerRun(value=>value+1);setClosing(false);setExpanded(true);}else{setClosing(true);setExpanded(false);closeTimer.current=setTimeout(()=>setClosing(false),380);}};
 useEffect(()=>()=>{if(closeTimer.current)clearTimeout(closeTimer.current);},[]);
 const expandButton=useRef<HTMLButtonElement>(null);
 const [index,setIndex]=useState(()=>Math.max(0,scenes.findIndex(s=>s.id===location.hash.slice(1))));
 const [demo,setDemo]=useState(!thumbnail),[run,setRun]=useState(0),[scale,setScale]=useState(.6);
 const area=useRef<HTMLDivElement>(null),rail=useRef<HTMLElement>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const current=scenes[index];
 const centeredIndex=useRef(index);
 useLayoutEffect(()=>{selectShowreel(current.id);history.replaceState(null,'','#'+current.id);},[current.id]);
 useLayoutEffect(()=>{if(!area.current)return;const fit=()=>{const r=area.current!.getBoundingClientRect();setScale(thumbnail?1:Math.max(.15,Math.min(expanded?1:.9,(r.height-64)/920,(r.width-80)/450)));};fit();const ro=new ResizeObserver(fit);ro.observe(area.current);return()=>ro.disconnect();},[expanded]);
 useLayoutEffect(()=>{if(!thumbnail&&rail.current){const card=rail.current.children[index] as HTMLElement;rail.current.scrollTop=card.offsetTop-(rail.current.clientHeight-card.clientHeight)/2;}},[]);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 useEffect(()=>{
  if(!expanded)return;
  const panel=area.current!;
  const siblings=Array.from(panel.parentElement!.children).filter(el=>el!==panel && !el.classList.contains('viewer-backdrop') && !el.classList.contains('vinyl-music')) as HTMLElement[];
  siblings.forEach(el=>el.inert=true);
  panel.querySelector<HTMLButtonElement>('.viewer-expand')?.focus();
  const handle=(e:KeyboardEvent)=>{
   if(e.key==='Escape'){e.preventDefault();setViewer(false);}
   if(e.key==='Tab'){
    const buttons=Array.from(panel.parentElement!.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input,select,textarea,[tabindex="0"]')).filter(el=>el.getClientRects().length>0&&!el.closest('[inert]'));
    const first=buttons[0],last=buttons[buttons.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
   }
  };
  document.addEventListener('keydown',handle);
  return()=>{siblings.forEach(el=>el.inert=false);document.removeEventListener('keydown',handle);expandButton.current?.focus();};
 },[expanded]);
 const settle=()=>{
  const el=rail.current;if(!el)return;
  const center=el.scrollTop+el.clientHeight/2;
  let best=0,distance=Infinity;
  Array.from(el.children).forEach((child,i)=>{
   const card=child as HTMLElement,d=Math.abs(card.offsetTop+card.offsetHeight/2-center);
   if(d<distance){distance=d;best=i;}
  });
  // Audio follows crossed cards immediately; scenario playback waits for settling.
  if(best!==centeredIndex.current){railSound.cross(centeredIndex.current,best);centeredIndex.current=best;}
  if(timer.current)clearTimeout(timer.current);
  timer.current=setTimeout(()=>{setIndex(best);setDemo(true);},180);
 };
 const go=(next:number)=>{railSound.arm();const el=rail.current;if(!el||next<0||next>=scenes.length)return;const card=el.children[next] as HTMLElement;el.scrollTo({top:card.offsetTop-(el.clientHeight-card.clientHeight)/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};
 const paradeMusic=useParadeMusic(!thumbnail&&pageReady,expanded);
 const content=current.id==='finale'?<div className="finale-scene"><img src={finaleImage} alt="Всё! Ребёнок из заставки Ералаша"/></div>:index===0?<div className="primary-demo" id="main-scenario"><TripApp key={String(demo)+run} demo={demo} onExit={()=>setDemo(false)} onReplay={()=>setRun(v=>v+1)} onStart={()=>setDemo(true)}/><button className="deck-main-reload" aria-label="Начать заново" title="Заново" onClick={()=>setRun(v=>v+1)}><RestartProgress id="main" enabled={demo}/><RotateCcw size={18}/><span>Заново</span></button></div>:index===1?<StaleSearchDemo/>:index===2?<MeetingChangeDemo/>:index===3?<BookingRecovery chrome={<StatusBar/>}/>:index===4?<TripSetupDemo/>:<ReadyDocumentsDemo chrome={<StatusBar/>}/>;
 return <div className={'showcase filmstrip'+(thumbnail?' is-thumbnail':'')+(night?' theme-night':' theme-day')+(expanded?' is-expanded':'')+(closing?' is-closing':'')+(current.id==='finale'?' is-finale':'')} style={{'--deck-scale':scale} as CSSProperties}>
 {!thumbnail&&<><header className="film-header">
  <div className="film-parade horse-lane is-night"><div className="film-landscape" aria-hidden="true"><span className="field-stars"/><div className="field-horizon"/><div className="field-grass"/></div><PixelParade/></div>
  <span className="film-brand">По коням, работяги</span>
  <div className="film-parade colleague-lane"><div className="airport-landscape" aria-hidden="true"><div className="airport-sky"/><div className="airport-runway"/><svg className="airport-plane flying-plane" viewBox="0 0 64 24" shapeRendering="crispEdges"><path d="M2 14h7L5 4h5l10 10h18L28 2h6l15 12h9l5 3-5 3H4z" fill="#d5e0ec"/><path d="M20 20l-7 4h7l12-4z" fill="#91abc6"/></svg><div className="airport-glass"/><div className="airport-floor"/><div className="airport-travelator"><span className="travelator-belt"/><span className="travelator-rail"/></div></div><PixelParade walking/></div>

 </header>
 <button className="vinyl-music" aria-label={paradeMusic.playing?'Приостановить музыку':'Включить музыку'} aria-pressed={paradeMusic.playing} onClick={paradeMusic.toggle} title="Юрий Визбор — Командировка"><span className="vinyl-disc" aria-hidden="true"/></button>
 {current.id!=='finale'&&<aside className="film-copy"><div className="film-what-if">{current.id==='ready-documents'?'Если нужно':current.id==='trip-setup-demo'?<span className="film-eyebrow-words"><span>Хотим</span>{' '}<span>выбрать</span></span>:'Что, если?'}</div><div className="film-copy-content" aria-live="polite" key={current.id}><h1>{typeset(current.title)} <span className="film-title-emoji" aria-hidden="true">{["🏠","👴🏻","🕒","🎟️","🗺️","✈️"][index]}</span></h1><p className={captionLines[current.id]?"caption-lines"+(index===0?" main-caption":""):undefined}>{captionLines[current.id]?captionLines[current.id].map(line=><span key={line}>{typeset(line.replace(/\.$/,''))}</span>):typeset(current.caption.replace(/\.$/,''))}</p></div></aside>}
 <div className="film-rail-wrap"><nav ref={rail} className="film-rail" aria-label="Выбор сценария" onWheelCapture={railSound.arm} onPointerDownCapture={railSound.arm} onScroll={settle} onKeyDown={e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();go(index+(e.key==='ArrowDown'?1:-1));}}}>{scenes.map((s,i)=><button key={s.id} aria-label={s.title} className="film-card" aria-current={i===index?'page':undefined} onClick={()=>go(i)}><span className="film-card-image" aria-hidden="true">{s.id==='finale'?<img className="finale-thumbnail" src={finaleImage} alt=""/>:<iframe title={s.title} src={'?thumbnail=1#'+s.id} tabIndex={-1}/>}</span>{s.id!=='finale'&&<span className="film-card-caption">{typeset(s.short)}</span>}</button>)}</nav><div className="film-arrows"><button aria-label="Предыдущий сценарий" disabled={index===0} onClick={()=>go(index-1)}><ChevronUp size={18}/></button><button aria-label="Следующий сценарий" disabled={index===scenes.length-1} onClick={()=>go(index+1)}><ChevronDown size={18}/></button></div></div>
 </>}
 {!thumbnail&&<div className="viewer-backdrop" onClick={()=>setViewer(false)} aria-hidden="true"/>}
 <main ref={area} className="deck-main" role={expanded?'dialog':undefined} aria-modal={expanded?true:undefined} aria-label={current.title}>
 {!thumbnail&&current.id!=='finale'&&<button ref={expandButton} className="viewer-expand" aria-label={expanded?'Свернуть просмотр':'Развернуть просмотр'} onClick={()=>setViewer(!expanded)}>{expanded?<Minimize2 size={18}/>:<Maximize2 size={18}/>}</button>}<div className="deck-scene"><ScenarioSound enabled={!thumbnail} scenarioId={current.id}><div style={{display:'contents'}} key={index+'-'+viewerRun}>{content}</div></ScenarioSound></div></main>
 </div>;
}
