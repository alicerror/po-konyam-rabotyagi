import {ScreenLoader} from './ScreenLoader';
import { Notification, RefreshNotice } from './Notification';
import { createPortal } from 'react-dom';
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { flightDuration, type ticketBundles } from './tripData';
import { Paragraph } from './Typography';
import './booking-trial.css';
const A=import.meta.env.BASE_URL+'assets/';
let updated=Date.now();
let searchRevision=0;
const listeners=new Set<()=>void>();
export const isSearchStale=()=>Date.now()-updated>=10*60*1000;
function emit(){listeners.forEach(fn=>fn());}
export function refreshSearch(){updated=Date.now();searchRevision+=1;emit();}
export function useSearchRevision(){return useSyncExternalStore(fn=>{listeners.add(fn);return()=>{listeners.delete(fn);};},()=>searchRevision);}
export function useSearchFreshness(){
 const stale=useSyncExternalStore(fn=>{listeners.add(fn);return()=>{listeners.delete(fn);};},isSearchStale);
 useEffect(()=>{const timer=setInterval(emit,1000);return()=>clearInterval(timer);},[]);
 return stale;
}
export function TrialControls(){return <aside className="trial-controls"><span>Тестовая копия · поиск устаревает через 10 минут</span><button onClick={()=>{updated=0;emit();}}>Показать устаревший поиск</button></aside>;}
export function SearchRefresh({loadingLabel="Обновляем рейсы"}:{loadingLabel?:string}){
 const stale=useSearchFreshness(); const [loading,setLoading]=useState(false);
 const shell=document.querySelector('.app-shell');
 return stale&&shell?createPortal(loading?<ScreenLoader label={loadingLabel}/>:<Notification className="trial-refresh"><RefreshNotice loading={false} onRefresh={()=>{if(loading)return;setLoading(true);window.setTimeout(()=>{refreshSearch();setLoading(false);},1200);}} /></Notification>,shell):null;
}
type Flight=typeof ticketBundles[number]['flights'][number];
export function TrialBooking({flight,direction,chrome,onBack,onConfirm}:{flight:Flight;direction:'outbound'|'return';chrome:ReactNode;onBack:()=>void;onConfirm:()=>void}){
 const [deadline]=useState(()=>Date.now()+19*60*1000);
 const [now,setNow]=useState(Date.now());const [info,setInfo]=useState(false);
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[]);
 const remaining=Math.max(0,Math.ceil((deadline-now)/60000));
 return <div className="screen trial-booking">{chrome}<header className="trial-booking-header"><button aria-label="Назад" onClick={onBack}><img src={A+'flights/8a88b.svg'} alt=""/></button><div><h1>Бронирование билета</h1><small>{remaining?`Оформите в течение ${remaining} мин`:'Время оформления истекло'}</small></div><button aria-label="О времени оформления" aria-expanded={info} onClick={()=>setInfo(v=>!v)}><img src={A+'flights/info.svg'} alt=""/></button></header><main>{info&&<Paragraph className="trial-info">Цена и наличие могут измениться. После окончания времени вернитесь к поиску и обновите варианты</Paragraph>}<section className="trial-booking-flight"><span>{direction==='outbound'?'Москва — Казань':'Казань — Москва'}</span><small>{flight.date}</small><div><img src={A+flight.avatar} alt=""/>{flight.airline}</div><strong>{flight.departure} — {flight.arrival}</strong><small>{flight.from} — {flight.to} · {flightDuration(flight.durationMinutes)}</small></section></main><footer><button className="primary" onClick={remaining?onConfirm:()=>{refreshSearch();onBack();}}>{remaining?'Оформить':'Обновить поиск'}</button></footer></div>;
}
