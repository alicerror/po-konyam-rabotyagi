import {useSetupSound} from './setupSound';
import {RotateCcw} from 'lucide-react';
import {RestartProgress} from './RestartProgress';
import {useReelProgress} from './useReelProgress';
import {useShowreelFocus} from './useShowreelFocus';
import {ScreenLoader} from './ScreenLoader';
import {ShowreelMode} from './ShowreelMode';
import {ScenarioTap} from './ScenarioTap';
import { RecoveryLockScreen } from './RecoveryLockScreen';
import {ApprovalResult} from './ApprovalResult';
import { Allowance } from './App';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ManualFlightCard } from './ManualFlightCard';
import { outboundFlights, returnFlights, flightLimit, type ManualFlight } from './manualFlights';
import { flightDuration, ticketBundles } from './tripData';
import './booking-recovery.css';
const A=import.meta.env.BASE_URL+'assets/';
type Stage='notification'|'launching'|'issue'|'later'|'outbound'|'return'|'review'|'sent';
const labels:Record<Stage,string>={notification:'Пришло уведомление',launching:'Открываем приложение',issue:'Что произошло',later:'Заменить можно позже',outbound:'Выбираем билет туда',return:'Выбираем билет обратно',review:'Проверяем замену',sent:'Изменения отправлены'};
const recoveryBeats=[900,1500,1600,800,1600,2200,1200,800,2400,800];
const originals=[outboundFlights[1],returnFlights[1]];
const replacements=[outboundFlights[2],returnFlights[0]];
const recommendations=[{label:'Самый быстрый',icon:'3f9a5.svg',tone:'fast',flights:replacements},...ticketBundles.slice(1).map((b,i)=>({...b,flights:[outboundFlights[i===0?4:2],returnFlights[i===0?2:4]]}))];
export function Bundle({flights,label,icon,tone='fast'}:{flights:ManualFlight[];label?:string;icon?:string;tone?:string}){return <div className="ticket-card bundle">{label&&<span className={'chip fast '+tone}><img src={A+icon} width="12" height="12" alt=""/>{label}</span>}<div className="ticket-rows">{flights.map(f=><div className="ticket-row" key={f.id}><img src={A+f.avatar} alt={f.airline}/><div><b>{f.departure} — {f.arrival}</b><small className="airports"><span>{f.from}</span><span>{f.to}</span></small></div><div className="right"><b>{f.date}</b><small>{flightDuration(f.durationMinutes)} · {f.stops?'1 пересадка':'прямой'}</small></div><img src={A+'c87fe.svg'} alt=""/></div>)}</div></div>}
export function BookingRecovery({chrome}:{chrome:ReactNode}){
 const playSound=useSetupSound();const soundRef=useRef(playSound);soundRef.current=playSound;
 const [beat,setBeat]=useState(0);const [run,setRun]=useState(0);
 const root=useRef<HTMLElement>(null);const [visible,setVisible]=useState(false);
 const [notify,setNotify]=useState(true);const [auto,setAuto]=useState(!new URLSearchParams(location.search).has('thumbnail'));const [stage,setStage]=useState<Stage>('notification');
 const [requestStatus]=useState<'approved'|'pending'>('pending');
 const [outbound,setOutbound]=useState(replacements[0]);const [inbound,setInbound]=useState(replacements[1]);
 const {active,activate}=useShowreelFocus('booking-recovery',()=>reset(false));
 useReelProgress('booking-recovery',active&&auto&&visible,beat,recoveryBeats.length,run,recoveryBeats.reduce((sum,ms)=>sum+ms,0));
 useEffect(()=>{const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.25});if(root.current)observer.observe(root.current);return()=>observer.disconnect();},[]);
 useEffect(()=>{
  if(!active||!visible||!auto||beat>=recoveryBeats.length)return;
  const timer=window.setTimeout(()=>{
   if(beat===3||beat===7||beat===9)soundRef.current('tap');
   const nextBeat=beat+1;
   if(nextBeat===4)setStage('launching');
   if(nextBeat===5)setStage('issue');
   if(nextBeat===8){setOutbound(recommendations[1].flights[0]);setInbound(recommendations[1].flights[1]);setStage('review');}
   if(nextBeat===10)setStage('sent');
   setBeat(nextBeat);
  },recoveryBeats[beat]);
  return()=>clearTimeout(timer);
 },[active,visible,auto,beat]);
 useEffect(()=>{
  if(!active||!auto||!visible||beat!==6)return;
  const carousel=root.current?.querySelector<HTMLElement>('.recovery-ticket-carousel');
  const card=carousel?.querySelectorAll<HTMLElement>('.recovery-suggestion')[1];
  if(carousel&&card)carousel.scrollTo({left:card.offsetLeft-carousel.offsetLeft,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 },[active,auto,visible,beat]);
 useEffect(()=>{if(stage!=='launching'||auto)return;const timer=window.setTimeout(()=>setStage('issue'),1000);return()=>clearTimeout(timer);},[stage,auto]);
 useLayoutEffect(()=>{const content=root.current?.querySelector('.recovery-content');if(content)content.scrollTop=0;},[stage]);
 const act=(target:Stage)=>{setAuto(false);setStage(target);};
 const reset=(play=true)=>{setBeat(0);setRun(n=>n+1);setNotify(true);setOutbound(replacements[0]);setInbound(replacements[1]);setStage('notification');setAuto(play);};
 const restart=(play:boolean)=>{activate();reset(play);};
 const status=stage==='sent'?'На согласовании':'Черновик';
 const summary=(changed:boolean)=><><section className="card flights-card"><div className="section-title"><h3>Авиабилеты</h3><img src={A+(changed?'c552f.svg':'recovery/cb086.svg')} width="24" height="24" alt=""/></div>{!changed&&<span className="recovery-warning">Нужно заменить</span>}<Bundle flights={changed?[outbound,inbound]:originals}/><button className="secondary" onClick={()=>act('outbound')}>{changed?'Редактировать':'Подобрать новые билеты'}</button></section><section className="card hotel-summary"><div className="section-title"><h3>Проживание</h3><img src={A+'78769.svg'} width="24" height="24" alt=""/></div><div className="hotel-meta"><span>Black Swan Hotel</span><span>15 — 17 декабря<small>2 ночи</small></span></div><div className="room-title"><b>Стандарт • 18 м²</b></div><img src={A+'b273c.png'} alt="Выбранный номер Стандарт"/></section><Allowance/></>;

 return <section onPointerDownCapture={activate} onKeyDownCapture={activate} data-playback-active={active&&auto} ref={root} className="booking-recovery" id="booking-recovery" data-beat={auto?beat:undefined} data-visible={visible} aria-label="Замена билетов после отправки заявки"><div className="recovery-story"><div className="showreel-heading"><h2>Заявка на согласовании, но билеты оказались недоступны</h2><ShowreelMode auto={auto} onChange={restart}/></div><p className="recovery-note">Меняются только авиабилеты. Отель и суточные остаются в заявке.</p></div><div className="recovery-device-area"><button className="showreel-play-area" aria-label="Запустить автопоказ сценария" onClick={()=>restart(true)}/><button className="showreel-reload" onClick={()=>restart(auto)} aria-label="Начать заново" title="Начать заново"><RestartProgress id="booking-recovery" enabled={auto}/><RotateCcw size={18}/></button><div className="recovery-device"><div className={"recovery-shell recovery-stage-"+stage}>{chrome}
 {stage==='notification'?<RecoveryLockScreen key={run} active={active&&visible&&(!auto||beat>0)} onOpen={()=>act('launching')}/>:stage==='launching'?<ScreenLoader label="Загружаем приложение"/>:
 <>{stage==='sent'?<div className="recovery-sent-actions"><button onClick={()=>act('later')}>Закрыть</button></div>:stage==='review'?<header className="topbar recovery-review-header"><button aria-label="Назад в сценарии замены" onClick={()=>act('return')}><img src={A+'7c130.svg'} width="24" height="24" alt=""/></button></header>:<header className="trip-search recovery-trip-search"><button aria-label="Назад в сценарии замены" onClick={()=>act(stage==='issue'||stage==='later'?'notification':stage==='return'?'outbound':'issue')}><img src={A+'7c130.svg'} width="24" height="24" alt=""/></button><div><span className="trip-draft-badge">{status}</span><b>Казань</b><small>15 — 17 дек · Командировка</small></div><span className="documents-menu-button"><img src={A+'documents/ticket.svg'} width="24" height="24" alt=""/></span></header>}

 {(stage==='issue'||stage==='later')&&<main className="recovery-content">{summary(false)}</main>}
 {(stage==='outbound'||stage==='return')&&<main className="recovery-content recovery-flight-list">{stage==='outbound'&&<section className="recovery-recommendations"><h2>Рекомендуем туда — обратно</h2><div className="recovery-ticket-carousel" role="region" aria-label="Рекомендуемые билеты туда и обратно" tabIndex={0}>{recommendations.map(b=><button key={b.label} className="recovery-suggestion" onClick={()=>{setOutbound(b.flights[0]);setInbound(b.flights[1]);act('review');}} aria-label={'Выбрать: '+b.label}><Bundle {...b}/></button>)}</div></section>}{stage==='return'&&<section><small>Выбран билет туда</small><Bundle flights={[outbound]}/></section>}<h2>Выбрать билет {stage==='outbound'?'туда':'обратно'}</h2>{(stage==='outbound'?outboundFlights:returnFlights).filter(f=>f.price<=flightLimit&&f.id!==originals[stage==='outbound'?0:1].id).map(f=><ManualFlightCard key={f.id} f={f} direction={stage==='outbound'?'outbound':'return'} showDirectionChips={false} onClick={()=>{if(stage==='outbound'){setOutbound(f);act('return');}else{setInbound(f);act('review');}}}/>)}</main>}
 {stage==='review'&&<><main className="recovery-content"><h2>Проверьте изменения</h2>{summary(true)}</main><footer><button className="primary" onClick={()=>act('sent')}>Отправить на согласование</button></footer></>}
 {stage==='sent'&&<ApprovalResult className="recovery-sent-content" title="Изменения отправлены" changes previousApproved={requestStatus==='approved'} notify={notify} setNotify={setNotify}/>}
 </>}
 {stage==='issue'&&<div className="recovery-modal"><button className="recovery-shade" aria-label="Закрыть сообщение о билетах" onClick={()=>act('later')}/><section className="recovery-sheet" role="dialog" aria-modal="true" aria-label="Нужно заменить билеты"><div className="recovery-grabber"/><h2>Не смогли оформить билеты, вернули заявку в черновик</h2><p>Условия перелёта изменились и бронирование недоступно. Выберите новые билеты и отправьте заявку на повторное согласование</p><div className="recovery-card-title"><h3>Подобрать новые билеты</h3><button onClick={()=>act('outbound')}>Все рейсы</button></div><div className="recovery-ticket-carousel" role="region" aria-label="Предложенные новые билеты" tabIndex={0}>{recommendations.map(b=><button key={b.label} className="recovery-suggestion" onClick={()=>{setOutbound(b.flights[0]);setInbound(b.flights[1]);act('review');}} aria-label={'Выбрать: '+b.label}><Bundle {...b}/></button>)}</div><button className="secondary" onClick={()=>act('later')}>Подобрать позже</button></section></div>}
 {active&&auto&&visible&&(beat===3||beat===7||beat===9)&&<ScenarioTap root={root} step={String(beat)} target={beat===3?'button.bank-notification':beat===7?'.recovery-suggestion:nth-child(2)':'footer .primary'}/>}
 {auto&&stage==='notification'&&<div className={'recovery-screen-sleep '+(beat>0?'is-awake':'')} aria-hidden="true"/>}

 </div><img className="recovery-bezel" src={A+'iphone-18-pro-silver.png'} alt=""/></div></div></section>;
}
