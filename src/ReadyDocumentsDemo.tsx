import {useSetupSound} from './setupSound';
import {RotateCcw} from 'lucide-react';
import {RestartProgress} from './RestartProgress';
import {useReelProgress} from './useReelProgress';
import {DemoTripContent} from './TripsBrowser';
import {useShowreelFocus} from './useShowreelFocus';
import {ShowreelMode} from './ShowreelMode';
import {ReadyReelPointer} from './ReadyReelPointer';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {TripCard,tripCards,type TripCardData} from './TripCard';
import {DocumentsScreen} from './DocumentsScreen';
import {Bundle} from './BookingRecovery';
import {Allowance} from './App';
import {outboundFlights,returnFlights} from './manualFlights';
import './ready-documents.css';
const A=import.meta.env.BASE_URL+'assets/';
type View='list'|'trip'|'documents'|'viewer';
const reelDurations=[350,1600,0,450,2400,0,600];
export function ReadyDocumentsDemo({chrome}:{chrome:ReactNode}){
 const playSound=useSetupSound();const soundRef=useRef(playSound);soundRef.current=playSound;
 const [phase,setPhase]=useState(0);const [run,setRun]=useState(0);const [visible,setVisible]=useState(false);
 const [view,setView]=useState<View>('list');const [archive,setArchive]=useState(false);const [auto,setAuto]=useState(!new URLSearchParams(location.search).has('thumbnail'));const [selected,setSelected]=useState(tripCards[0]);const [message,setMessage]=useState('');const root=useRef<HTMLElement>(null);
 useEffect(()=>{const el=root.current;if(!el)return;const observer=new IntersectionObserver(([entry])=>{el.dataset.visible=String(entry.isIntersecting);setVisible(entry.isIntersecting);},{threshold:.15});observer.observe(el);return()=>observer.disconnect();},[]);
 const {active,activate}=useShowreelFocus('ready-documents',()=>reset(false));
 const reset=(play:boolean)=>{setRun(n=>n+1);setPhase(0);setAuto(play);setArchive(false);setSelected(tripCards[0]);setMessage('');setView('list');root.current?.querySelector('.ready-trip-list')?.scrollTo({top:0});};
 useReelProgress('ready-documents',active&&auto&&visible,phase,reelDurations.length,run,reelDurations.reduce((sum,ms)=>sum+ms,0));
 const restart=(play:boolean)=>{activate();reset(play);};
 const go=(v:View)=>{setAuto(false);setView(v);setMessage('');};
 useEffect(()=>{if(!message)return;const t=setTimeout(()=>setMessage(''),2600);return()=>clearTimeout(t);},[message]);
 useEffect(()=>{
  if(!active||!auto||!visible||phase>=reelDurations.length)return;
  const timer=window.setTimeout(()=>{
   if(phase===3)soundRef.current('tap');
   // Contact, camera change and destination render happen in the same update.
   if(phase===3){setSelected(tripCards[0]);setView('trip');}
   if(phase===6)setView('viewer');
   setPhase(p=>p===1?3:p===4?6:p+1);
  },reelDurations[phase]);
  return()=>clearTimeout(timer);
 },[active,auto,visible,phase]);
 useEffect(()=>{
  if(!active||!auto||!visible)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const list=root.current?.querySelector<HTMLElement>('.ready-trip-list');
  if(phase!==1||!list)return;
  if(reduced){list.scrollTop=0;return;}
  let frame=0;const start=performance.now(),distance=list.scrollHeight-list.clientHeight;
  const scroll=(now:number)=>{
   const t=Math.min(1,(now-start)/1600);
   // A single continuous down-and-up gesture, without a pause at the bottom.
   list.scrollTop=distance*(1-Math.cos(2*Math.PI*t))/2;
   if(t<1)frame=requestAnimationFrame(scroll);
  };
  frame=requestAnimationFrame(scroll);
  return()=>{cancelAnimationFrame(frame);list.scrollTop=0;};

 },[active,auto,visible,phase]);

 const open=(trip:TripCardData)=>{setSelected(trip);go('trip');};
 const back=<header className="ready-back"><button aria-label="Назад к поездкам" onClick={()=>go(view==='trip'?'list':'trip')}><img src={A+'7c130.svg'} width="24" height="24" alt=""/></button></header>;
 const nav=<nav className="bottom-nav home-nav" aria-label="Разделы готовой поездки">{[['efd57.svg','Главная'],['b7770.svg','Поездки'],['53e45.svg','Документы'],['22fa1.svg','Чат'],['e043f.svg','Профиль']].map(([icon,label],i)=><button key={label} className={i===1?'active':''} onClick={()=>{if(i===1)go('list');else if(i===2){setSelected(tripCards[0]);go('documents');}else if(i===0){go('list');}else setMessage('Этот раздел пока не включён в демонстрацию');}}><span className="nav-icon"><img src={A+icon} width="24" height="24" alt=""/>{i===1&&<i>1</i>}</span><small>{label}</small></button>)}</nav>;
 const booked=selected.id==='kazan-ready';
 return <section onPointerDownCapture={activate} onKeyDownCapture={activate} data-playback-active={active&&auto} ref={root} className="booking-recovery ready-demo" id="ready-documents" data-reel={auto?phase:undefined} aria-label="Документы после оформления"><div className="recovery-story"><div className="showreel-heading"><h2>Скачать билеты в Казань</h2><ShowreelMode auto={auto} onChange={restart}/></div></div><div className="recovery-device-area"><button className="showreel-play-area" aria-label="Запустить автопоказ сценария" onClick={()=>restart(true)}/><button className="showreel-reload" onClick={()=>restart(auto)} aria-label="Начать заново" title="Начать заново"><RestartProgress id="ready-documents" enabled={auto}/><RotateCcw size={18}/></button><div className="recovery-device"><div className={'recovery-shell ready-shell ready-'+view}>
 {(view==='list'||view==='trip')&&chrome}
 {view==='list'&&<><header className="ready-list-header"><button aria-label="Вернуться к главному экрану" onClick={()=>go('list')}><img src={A+'7c130.svg'} width="24" height="24" alt=""/></button><b>Мои поездки</b><button aria-label="Места поездок" onClick={()=>setMessage('Выберите поездку, чтобы посмотреть место')}><img src={A+'trips-v2/cdeb8.svg'} width="24" height="24" alt=""/></button></header><div className="ready-tabs" role="tablist" aria-label="Поездки"><button role="tab" aria-selected={!archive} onClick={()=>{setAuto(false);setArchive(false);}}>Активные</button><button role="tab" aria-selected={archive} onClick={()=>{setAuto(false);setArchive(true);}}>Архив</button></div><main className="ready-trip-list" key={String(archive)}>{tripCards.filter(t=>!!t.archived===archive).map(t=><TripCard key={t.id} trip={t} onOpen={()=>open(t)} onRepeat={()=>setMessage('Повтор поездки пока не включён в демонстрацию')}/>)}</main>{nav}</>}
 {view==='trip'&&<><header className="trip-search recovery-trip-search"><button aria-label="Назад к списку поездок" onClick={()=>go('list')}><img src={A+'7c130.svg'} width="24" height="24" alt=""/></button><div><span className={'trip-draft-badge journey-chip '+selected.tone}>{selected.status}</span><b>{selected.city}</b><small>{selected.dates} · Командировка</small></div><button className="documents-menu-button" aria-label="Документы поездки" onClick={()=>booked?go('documents'):setMessage(selected.id==='nizhny'?'Документы готовятся':'В этой демонстрации документы доступны для оформленной поездки в Казань')}><img src={A+'documents/ticket.svg'} width="24" height="24" alt=""/></button></header><main className="recovery-content">{booked?<><section className="card flights-card"><div className="section-title"><h3>Авиабилеты</h3><img src={A+'c552f.svg'} width="24" height="24" alt=""/></div><Bundle flights={[outboundFlights[4],{...returnFlights[0],to:'VKO'}]}/><button data-sound="paper" className="secondary" onClick={()=>go('viewer')}>Скачать билеты</button></section><Allowance/><section className="card ready-hotel"><div className="section-title"><h3>Проживание</h3><img src={A+'78769.svg'} width="24" height="24" alt=""/></div><div className="hotel-meta"><span>Black Swan Hotel<button className="ready-map" onClick={()=>setMessage('Большая Красная улица, д. 4, к. 2, Казань')}>На карте</button></span><span>15 — 17 декабря<small>2 ночи</small></span></div><div className="ready-room"><b>Делюкс • 28 м²</b><div><img src={A+'b6855.png'} alt="Номер Делюкс"/></div></div></section></>:<DemoTripContent trip={selected}/>}</main>{nav}</>}
 {(view==='documents'||view==='viewer')&&<DocumentsScreen key={view} completedDesign manualPair={{outboundId:outboundFlights[4].id,returnId:returnFlights[0].id,outboundFlight:outboundFlights[4],returnFlight:{...returnFlights[0],to:'VKO'}}} ticketIndex={0} ticketsAvailable hotelCancelled={false} housingSelected submitted ticketsDeclined={false} housingDeclined={false} onChooseTickets={()=>go('trip')} onChooseHousing={()=>go('trip')} onOpenTrip={()=>go('trip')} directViewer={view==='viewer'} onViewerClose={view==='viewer'?()=>go('trip'):undefined} chrome={<>{chrome}{back}</>} message={setMessage} renderSheet={(children)=><div className="ready-viewer-overlay"><section className="document-viewer" role="dialog" aria-modal="true" aria-label="Ваши авиабилеты">{children}</section></div>}/>}
 {active&&auto&&visible&&phase<7&&<ReadyReelPointer root={root} phase={phase}/>}

 {message&&<div className="ready-message" role="status">{message}</div>}
 </div><img className="recovery-bezel" src={A+'iphone-18-pro-silver.png'} alt=""/></div></div></section>;
}
