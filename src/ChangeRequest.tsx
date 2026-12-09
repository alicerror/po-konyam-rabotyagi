import {useSetupSound} from './setupSound';
import {ScreenLoader} from './ScreenLoader';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { StatusBar } from './StatusBar';
import {ApprovalResult} from './ApprovalResult';
import { FlightPicker } from './FlightPicker';
import { outboundFlights, type ManualFlight } from './manualFlights';
import { flightDuration, type ticketBundles } from './tripData';
import './change-request.css';
const A=import.meta.env.BASE_URL+'assets/';
type Ticket=typeof ticketBundles[number];
// The changed time is authored in Figma 474:12722. Duration follows its actual times.
export const replacementFlight:ManualFlight={...outboundFlights[1],id:'outbound-later',departure:'12:48',arrival:'14:16',durationMinutes:88,date:'15 декабря',seatsLeft:undefined,badge:undefined,badgeTone:undefined};
export {TravelAgent} from './TravelAgent';

export function ChangeRequest({autoplay=false,ticket,hotel,allowance,onBack,onSubmit,renderSheet,navigation,initialChange}:{autoplay?:boolean;ticket:Ticket;navigation:ReactNode;initialChange:ManualFlight|null;hotel:ReactNode;allowance:ReactNode;onBack:()=>void;onSubmit:(flight:ManualFlight)=>void;renderSheet:(content:ReactNode,close:()=>void)=>ReactNode}) {
 const [view,setView]=useState<'chat'|'loading'|'flights'|'review'|'sent'>(initialChange?'sent':'chat');
 useEffect(()=>{if(view!=='loading')return;const timer=setTimeout(()=>setView('flights'),650);return()=>clearTimeout(timer);},[view]);
 const [notify,setNotify]=useState(true);
 const [messageCount,setMessageCount]=useState(1);
 const playSound=useSetupSound();const chatSound=useRef(playSound);chatSound.current=playSound;
 const announcedMessages=useRef(0);
 useEffect(()=>{
  if(view!=='chat'||messageCount<=announcedMessages.current)return;
  announcedMessages.current=messageCount;
  chatSound.current(messageCount===1||messageCount===3?'chatOut':'chatIn');
 },[view,messageCount]);
 const chatScroll=useRef<HTMLElement>(null);
 useEffect(()=>{if(view!=='chat'||messageCount>=5)return;const timer=window.setTimeout(()=>setMessageCount(n=>n+1),850);return()=>window.clearTimeout(timer);},[view,messageCount]);
 useLayoutEffect(()=>{if(view!=='chat')return;const el=chatScroll.current;if(el)el.scrollTo({top:messageCount===1?0:el.scrollHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});},[messageCount,view]);
 const [chosen,setChosen]=useState<ManualFlight>(initialChange??replacementFlight);
 const original=ticket.flights[0];
 const row=(f:Ticket['flights'][number],key:number)=><div className="ticket-row" key={key}><img src={A+f.avatar} alt={f.airline}/><div className="change-ticket-times"><b><span>{f.departure}</span><span> — </span><span>{f.arrival}</span></b><small className="airports"><span>{f.from}</span><span>{f.to}</span></small></div><div className="right"><b>{f.date}</b><small>{flightDuration(f.durationMinutes)} · прямой</small></div><img className="asset-icon" src={A+'c87fe.svg'} alt=""/></div>;
 const choose=(flight:ManualFlight)=>{setChosen(flight);setView('review');};
 const message=(text:string,own:boolean,time:string)=><div className={'chat-row '+(own?'own':'agent')} key={text}>{!own&&<img className="chat-avatar" src={A+'travel-agent.png'} alt=""/>}<div className="chat-message">{text}<small>{time}</small></div></div>;
 if(view==='loading')return <div className="screen change-flight-loading"><StatusBar/><ScreenLoader label="Загружаем рейсы"/></div>;
 if(view==='flights')return <div className={autoplay?'screen change-flight-enter':'screen'}><FlightPicker saveSearchAfter={2} isolatedSearch demoFlights={[replacementFlight,...outboundFlights]} tripTitle="Казань" direction="outbound" onBack={()=>setView('chat')} onChoose={choose} chrome={<StatusBar/>} renderSheet={renderSheet}/></div>;
 return <div className={'screen change-request change-'+view} data-change-view={view}><StatusBar/>
 {view==='chat'?<><header className="agent-chat-header"><button aria-label="Назад к этапам согласования" onClick={onBack}><img src={A+'7c130.svg'} alt=""/></button><img className="chat-avatar" src={A+'travel-agent.png'} alt=""/><span><b>Инна Осипенко</b><small>Ваш тревел-агент</small></span><img src={A+'d17f4.svg'} alt=""/></header><main ref={chatScroll} key="chat" className="agent-chat-scroll" aria-live="polite">
 {message('Здравствуйте! Мне нужно заменить рейс вылета в Казань, оказалось мероприятие начнется на 6 часов позже. Возможно ли это сделать?',true,'09:39')}
 {messageCount>=2&&message('Добрый день, Антон! Проверю статус заявки и возможность изменить рейс в Казань. Одну минутку',false,'09:40')}
 {messageCount>=3&&message('Спасибо, жду',true,'09:41')}
 {messageCount>=4&&message('Возвращаюсь! Заявка ещё на согласовании, поэтому можем заменить текущий билет на новый. Выберите другой рейс туда и отправьте на повторное согласование. Билет в Москву и отель за вами сохранятся.',false,'09:42')}
 {messageCount>=5&&<div className="chat-row agent replacement-message"><img className="chat-avatar" src={A+'travel-agent.png'} alt=""/><section className="card chat-replacement"><div className="chat-replacement-heading"><h3>Замена билета</h3><img src={A+'c552f.svg'} width="24" height="24" alt=""/></div><div className="ticket-rows">{row(original,0)}</div><button className="primary" onClick={()=>setView(autoplay?'loading':'flights')}>Заменить билет</button></section></div>}</main><div className="chat-composer"><img src={A+'chat-plus.png'} alt=""/><span>Сообщение</span><img src={A+'chat-microphone.png'} alt=""/></div>{navigation}</>:
 view==='review'?<><header className="topbar"><button aria-label="Назад к рейсам" onClick={()=>setView('flights')}><img src={A+'7c130.svg'} alt=""/></button></header><main key="review" className="change-review-content"><h1>Проверьте изменения</h1><section className="card flights-card"><div className="section-title"><h3>Авиабилеты</h3><img src={A+'c552f.svg'} width="24" alt=""/></div><div className="ticket-rows">{row(chosen,0)}{row(ticket.flights[1],1)}</div><button className="secondary" onClick={()=>setView('flights')}>Редактировать</button></section>{hotel}{allowance}</main><footer className="sticky-action"><button className="primary" onClick={()=>{onSubmit(chosen);setView('sent');}}>Отправить изменения</button></footer></>:
 <><div className="sent-actions"><button className="close" onClick={onBack}>Закрыть</button></div><ApprovalResult className="change-sent-content" title="Изменения отправлены" changes previousApproved={false} viaChat onManager={()=>setView('chat')} notify={notify} setNotify={setNotify}/></>}
 </div>;
}
