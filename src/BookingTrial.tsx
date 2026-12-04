import { createPortal } from 'react-dom';
import { useLayoutEffect, useRef, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { flightDuration, type ticketBundles } from './tripData';
import { Paragraph } from './Typography';
import './booking-trial.css';
const A=import.meta.env.BASE_URL+'assets/';
let updated=Date.now();
const listeners=new Set<()=>void>();
export const isSearchStale=()=>Date.now()-updated>=10*60*1000;
function emit(){listeners.forEach(fn=>fn());}
export function refreshSearch(){updated=Date.now();emit();}
export function useSearchFreshness(){
 const stale=useSyncExternalStore(fn=>{listeners.add(fn);return()=>{listeners.delete(fn);};},isSearchStale);
 useEffect(()=>{const timer=setInterval(emit,1000);return()=>clearInterval(timer);},[]);
 return stale;
}
export function TrialControls(){if(!new URLSearchParams(window.location.search).has('qa'))return null;return <aside className="trial-controls"><span>Тестовая копия · поиск устаревает через 10 минут</span><button onClick={()=>{updated=0;emit();}}>Показать устаревший поиск</button></aside>;}
export function SearchRefresh(){
 const stale=useSearchFreshness(); const [loading,setLoading]=useState(false);
 const notice=useRef<HTMLDivElement>(null);
 const shell=document.querySelector('.app-shell');
 useLayoutEffect(()=>{
  if(!stale||!shell||!notice.current)return;
  const place=()=>{
   const bounds=shell.getBoundingClientRect();
   const scale=bounds.width/(shell as HTMLElement).offsetWidth;
   const footers=Array.from(shell.querySelectorAll<HTMLElement>('.sticky-action, .bottom-nav')).filter(el=>!el.closest('[inert]')&&el.getBoundingClientRect().height>0);
   const clearance=footers.map(el=>(bounds.bottom-el.getBoundingClientRect().top)/scale+12);
   if(notice.current)notice.current.style.bottom=`${Math.max(32,...clearance)}px`;
  };
  place();const observer=new ResizeObserver(place);observer.observe(shell);
  return()=>observer.disconnect();
 },[stale,shell]);
 return stale&&shell?createPortal(<div ref={notice} className="trial-refresh" role="status"><img src={A+'17e48.svg'} alt=""/><span>Поиск устарел</span><button onClick={()=>{if(loading)return;setLoading(true);window.setTimeout(()=>{refreshSearch();setLoading(false);},450);}}>{loading?'Обновляем…':'Обновить варианты'}</button></div>,shell):null;
}
type Flight=typeof ticketBundles[number]['flights'][number];
export function TrialBooking({flight,direction,chrome,onBack,onConfirm}:{flight:Flight;direction:'outbound'|'return';chrome:ReactNode;onBack:()=>void;onConfirm:()=>void}){
 const [deadline]=useState(()=>Date.now()+19*60*1000);
 const [now,setNow]=useState(Date.now());const [info,setInfo]=useState(false);
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[]);
 const remaining=Math.max(0,Math.ceil((deadline-now)/60000));
 return <div className="screen trial-booking">{chrome}<header className="trial-booking-header"><button aria-label="Назад" onClick={onBack}><img src={A+'flights/8a88b.svg'} alt=""/></button><div><h1>Бронирование билета</h1><small>{remaining?`Оформите в течение ${remaining} мин`:'Время оформления истекло'}</small></div><button aria-label="О времени оформления" aria-expanded={info} onClick={()=>setInfo(v=>!v)}><img src={A+'flights/info.svg'} alt=""/></button></header><main>{info&&<Paragraph className="trial-info">Цена и наличие могут измениться. После окончания времени вернитесь к поиску и обновите варианты</Paragraph>}<section className="trial-booking-flight"><span>{direction==='outbound'?'Москва — Казань':'Казань — Москва'}</span><small>{flight.date}</small><div><img src={A+flight.avatar} alt=""/>{flight.airline}</div><strong>{flight.departure} — {flight.arrival}</strong><small>{flight.from} — {flight.to} · {flightDuration(flight.durationMinutes)}</small></section></main><footer><button className="primary" onClick={remaining?onConfirm:()=>{refreshSearch();onBack();}}>{remaining?'Оформить':'Обновить поиск'}</button></footer></div>;
}
