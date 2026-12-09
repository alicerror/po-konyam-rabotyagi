import {useState,type ReactNode} from 'react';
import {TripCard,type TripCardData} from './TripCard';

import {outboundFlights,returnFlights} from './manualFlights';
import {Allowance,TicketSegments,HotelSummaryCard} from './App';
import {Switch} from './Switch';
import './trips-browser.css';
const A=import.meta.env.BASE_URL+'assets/';
export function TripsList({pendingOnly=false,trips,archive,onArchive,onOpen,onBack,onRepeat,chrome,nav}:{pendingOnly?:boolean;trips:TripCardData[];archive:boolean;onArchive:(value:boolean)=>void;onOpen:(trip:TripCardData)=>void;onBack:()=>void;onRepeat:(trip:TripCardData)=>void;chrome:ReactNode;nav:ReactNode}){
 const visibleTrips=trips.filter(t=>pendingOnly?t.status==='На согласовании':!!t.archived===archive);
 return <div className="screen ready-shell trips-browser">{chrome}<header className="ready-list-header"><button aria-label="Назад на главную" onClick={onBack}><img src={A+'7c130.svg'} width="24" height="24" alt=""/></button><b>{pendingOnly?'На согласовании':'Мои поездки'}</b><img src={A+'trips-v2/cdeb8.svg'} width="24" height="24" alt=""/></header>{!pendingOnly&&<div className="ready-tabs" role="tablist" aria-label="Поездки"><button role="tab" aria-selected={!archive} onClick={()=>onArchive(false)}>Активные</button><button role="tab" aria-selected={archive} onClick={()=>onArchive(true)}>Архив</button></div>}<main className="ready-trip-list" data-scroll={'trips-'+archive} key={String(archive)}>{visibleTrips.map(trip=><TripCard key={trip.id} trip={trip} onOpen={()=>onOpen(trip)} onRepeat={()=>onRepeat(trip)}/>) }{!visibleTrips.length&&<p className="demo-trip-note">{pendingOnly?'Нет поездок на согласовании':'Нет поездок в архиве'}</p>}</main>{nav}</div>;
}
// Demonstration records: separate from the editable application being assembled.
const details:Record<string,{airport:string;dates:[string,string];nights:number;days:number}>={
 nizhny:{airport:'GOJ',dates:['12 декабря','13 декабря'],nights:1,days:2},
 petersburg:{airport:'LED',dates:['10 декабря','12 декабря'],nights:2,days:3},
 'kazan-past':{airport:'KZN',dates:['12 августа','17 августа'],nights:5,days:6},
 ufa:{airport:'UFA',dates:['5 июля','8 июля'],nights:3,days:4},
};
export function DemoTripContent({trip}:{trip:TripCardData}){
 const [notify,setNotify]=useState(true);const data=details[trip.id]??details.nizhny;
 const flights=[{...outboundFlights[4],id:trip.id+'-out',from:'SVO',to:data.airport,date:data.dates[0]},{...returnFlights[0],id:trip.id+'-back',from:data.airport,to:'SVO',date:data.dates[1]}];
 return <><section className="card flights-card"><div className="section-title"><h3>Авиабилеты</h3><img src={A+'c552f.svg'} width="24" height="24" alt=""/></div>{trip.id==='ufa'&&<p className="demo-trip-note">Билеты отменены</p>}<TicketSegments flights={flights}/></section><Allowance days={data.days} amount={{2:1800,3:2800,4:3800,6:5600}[data.days]??2800}/><HotelSummaryCard name={`Отель · ${trip.city}`} dates={trip.dates} nights={`${data.nights} ${data.nights===1?'ночь':data.nights<5?'ночи':'ночей'}`} roomTitle={<b>Делюкс • 28 м²</b>} image="b6855.png"/>{trip.service&&<p className="demo-trip-note">{trip.service}</p>}<label className="notify"><span>Уведомлять о статусе заявки<small>Хочу получать push-уведомления</small></span><Switch checked={notify} onChange={setNotify} label="Уведомлять о статусе заявки"/></label></>;
}
export function DemoTripDetails({trip,onBack,chrome,nav}:{trip:TripCardData;onBack:()=>void;chrome:ReactNode;nav:ReactNode}){
 return <div className="screen ready-shell trips-browser">{chrome}<header className="trip-search recovery-trip-search"><button aria-label="Назад к поездкам" onClick={onBack}><img src={A+'7c130.svg'} width="24" height="24" alt=""/></button><div><span className={'trip-draft-badge journey-chip '+trip.tone}>{trip.status}</span><b>{trip.city}</b><small>{trip.dates} · Командировка</small></div><span/></header><main className="recovery-content" data-scroll={'trip-'+trip.id}><DemoTripContent trip={trip}/></main>{nav}</div>;
}
