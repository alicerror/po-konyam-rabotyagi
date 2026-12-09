import {RestartProgress} from './RestartProgress';
import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from 'react';
import {BankIcon} from './BankIcon';
import {ChevronDown,ChevronUp,RotateCcw,Sun,Moon} from 'lucide-react';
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
const scenes=[
 {id:'main',title:'Собрать командировку без проживания',short:'Собрать командировку',group:0,caption:'Можем отправить заявку без проживания или добавить жилье позже.'},
 {id:'stale-search-demo',title:'Поиск устарел, а обратный билет недоступен',short:'Поиск устарел',group:1,caption:'Можем обновить поиск и заменить обратный билет.'},
 {id:'meeting-change-demo',title:'Заявка отправлена, но в Казани вас ждут в другое время',short:'Изменилось время встречи',group:1,caption:'Можем изменить рейс туда через чат с тревел-менеджером.'},
 {id:'booking-recovery',title:'Заявка на согласовании, но билеты оказались недоступны',short:'Билеты недоступны',group:1,caption:'Можем заменить билеты на предложенные варианты или найти другие вручную.'},
 {id:'trip-setup-demo',title:'Куда и когда едем?',short:'Куда и когда едем',group:2,caption:'Можем последовательно выбрать город, даты и время прибытия в офис в пункте назначения.'},
 {id:'ready-documents',title:'Скачать билеты в Казань',short:'Документы и билеты',group:2,caption:'Можем открыть готовую поездку и скачать оттуда билеты.'},
];
const typeset=(text:string)=>text.replace(/(^|\s)(а|и|но|в|во|на|с|со|к|ко|у|о|об|от|до|из|за|по|не|без) (?=\S)/gi,'$1$2\u00a0').replace(/(^|\s)(а|и|но|в|во|на|с|со|к|ко|у|о|об|от|до|из|за|по|не|без) (?=\S)/gi,'$1$2\u00a0').replace(/ — /g,'\u00a0— ').replace(/тревел-/g,'тревел‑');
const thumbnail=new URLSearchParams(location.search).has('thumbnail');
export function Showcase(){
 const [night,setNight]=useState(true);
 const [index,setIndex]=useState(()=>Math.max(0,scenes.findIndex(s=>s.id===location.hash.slice(1))));
 const [demo,setDemo]=useState(!thumbnail),[run,setRun]=useState(0),[scale,setScale]=useState(.6);
 const area=useRef<HTMLDivElement>(null),rail=useRef<HTMLElement>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const current=scenes[index];
 useLayoutEffect(()=>{selectShowreel(current.id);history.replaceState(null,'','#'+current.id);},[current.id]);
 useLayoutEffect(()=>{if(!area.current)return;const fit=()=>{const r=area.current!.getBoundingClientRect();setScale(thumbnail?1:Math.max(.15,Math.min(.9,(r.height-32)/920,(r.width-32)/450)));};fit();const ro=new ResizeObserver(fit);ro.observe(area.current);return()=>ro.disconnect();},[]);
 useLayoutEffect(()=>{if(!thumbnail&&rail.current){const card=rail.current.children[index] as HTMLElement;rail.current.scrollTop=card.offsetTop-(rail.current.clientHeight-card.clientHeight)/2;}},[]);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 const settle=()=>{if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(()=>{const el=rail.current;if(!el)return;const center=el.scrollTop+el.clientHeight/2;let best=0,distance=Infinity;Array.from(el.children).forEach((child,i)=>{const c=child as HTMLElement,d=Math.abs(c.offsetTop+c.offsetHeight/2-center);if(d<distance){distance=d;best=i;}});setIndex(best);setDemo(true);},180);};
 const go=(next:number)=>{const el=rail.current;if(!el||next<0||next>=scenes.length)return;const card=el.children[next] as HTMLElement;el.scrollTo({top:card.offsetTop-(el.clientHeight-card.clientHeight)/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};
 const content=index===0?<div className="primary-demo" id="main-scenario"><TripApp key={String(demo)+run} demo={demo} onExit={()=>setDemo(false)} onReplay={()=>setRun(v=>v+1)} onStart={()=>setDemo(true)}/><button className="deck-main-reload" aria-label="Начать заново" title="Заново" onClick={()=>setRun(v=>v+1)}><RestartProgress id="main" enabled={demo}/><RotateCcw size={18}/><span>Заново</span></button></div>:index===1?<StaleSearchDemo/>:index===2?<MeetingChangeDemo/>:index===3?<BookingRecovery chrome={<StatusBar/>}/>:index===4?<TripSetupDemo/>:<ReadyDocumentsDemo chrome={<StatusBar/>}/>;
 return <div className={'showcase filmstrip'+(thumbnail?' is-thumbnail':'')} style={{'--deck-scale':scale} as CSSProperties}>
 {!thumbnail&&<><header className="film-header">
  <div className={'film-parade '+(night?'is-night':'is-day')}>
   <div className="film-landscape" aria-hidden="true"><span className="field-cloud cloud-one"/><span className="field-cloud cloud-two"/><span className="field-stars"/><div className="field-horizon"/><div className="field-grass"/></div>
   <div className="film-parade-lane" aria-hidden="true"><div className="film-parade-track">
    {[0,1].map(copy=><div className="film-parade-group" key={copy}>{Array.from({length:14},(_,i)=><span className="film-parade-slot" key={i}><span className="film-parade-rider" style={{backgroundImage:`url("${import.meta.env.BASE_URL}assets/stage/team/rider-${String(i%7+1).padStart(2,'0')}.png")`,animationDelay:`-${i*.137}s`}} /></span>)}</div>)}
  </div></div>
   <svg className="field-castle" viewBox="0 0 100 76" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="#64748b" d="M4 18h92v52H4z"/>
    <path fill="#8796a7" d="M0 8h8v6h8V8h8v14H0zM76 8h8v6h8V8h8v14H76zM24 10h8v6h8v-6h8v6h8v-6h8v6h12v10H24z"/>
    <path fill="#182033" d="M29 70V28h6v-8h30v8h6v42z"/>
    <path fill="#a9b3bb" d="M25 70V26h6v-8h6v-4h26v4h6v8h6v44h-4V28h-6v-8H35v8h-6v42z"/>
    <path fill="#3a455c" d="M8 28h6v12H8zM86 28h6v12h-6zM4 48h8v3H4zM12 60h8v3h-8zM82 48h8v3h-8zM90 60h6v3h-6z"/>

   </svg>
   <svg className="field-castle field-castle-front" viewBox="0 0 100 76" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="#64748b" d="M71 22h25v48H71z"/>
    <path fill="#8796a7" d="M76 8h8v6h8V8h8v14H76z"/>
    <path fill="#a9b3bb" d="M67 26h8v44h-4V28h-4z"/>
    <path fill="#3a455c" d="M86 28h6v12h-6zM82 48h8v3h-8zM90 60h6v3h-6z"/>
   </svg>
   <button className="field-time-switch" role="switch" aria-label="Ночной режим поля" aria-checked={night} onClick={()=>setNight(value=>!value)} title={night?'Включить день':'Включить ночь'}>{night?<Moon size={20} aria-hidden="true"/>:<Sun size={20} aria-hidden="true"/>}</button>
  </div>
 </header>
 <aside className="film-copy"><div className="film-what-if">{current.id==='ready-documents'?'Если нужно':current.id==='trip-setup-demo'?'Хотим выбрать':'Что, если?'}</div><div className="film-copy-content" aria-live="polite" key={current.id}><h1>{typeset(current.title)} <BankIcon className="film-title-icon" name={(["travel-bag","magnifier","clock","ticket","map","ticket"] as const)[index]}/></h1><p>{typeset(current.caption)}</p></div></aside>
 <div className="film-rail-wrap"><nav ref={rail} className="film-rail" aria-label="Выбор сценария" onScroll={settle} onKeyDown={e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();go(index+(e.key==='ArrowDown'?1:-1));}}}>{scenes.map((s,i)=><button key={s.id} aria-label={s.title} className="film-card" aria-current={i===index?'page':undefined} onClick={()=>go(i)}><span className="film-card-image" aria-hidden="true"><iframe title={s.title} src={'?thumbnail=1#'+s.id} tabIndex={-1}/></span><span className="film-card-caption">{typeset(s.short)}</span></button>)}</nav><div className="film-arrows"><button aria-label="Предыдущий сценарий" disabled={index===0} onClick={()=>go(index-1)}><ChevronUp size={18}/></button><button aria-label="Следующий сценарий" disabled={index===5} onClick={()=>go(index+1)}><ChevronDown size={18}/></button></div></div>
 </>}
 <main ref={area} className="deck-main" aria-label={current.title}><div className="deck-scene" key={index}>{content}</div></main>
 </div>;
}
