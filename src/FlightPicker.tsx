import { useState, type ReactNode } from 'react';
import { flightDuration } from './tripData';
import { defaultFlightFilters, filterFlights, outboundFlights, returnFlights, type FlightFilters, type ManualFlight } from './manualFlights';
import './flight-picker.css';
const A=`${import.meta.env.BASE_URL}assets/`;
const money=(value:number)=>new Intl.NumberFormat('ru-RU').format(value)+' ₽';
function Icon({file}:{file:string}) { return <img src={A+file} alt="" />; }
export function FlightPicker({direction,outbound,onBack,onChoose,chrome,renderSwitch,recommendations,showDirectionChips=false}:{showDirectionChips?:boolean;recommendations?:ReactNode;direction:'outbound'|'return';outbound?:ManualFlight;onBack:()=>void;onChoose:(flight:ManualFlight)=>void;chrome:ReactNode;renderSwitch:(checked:boolean,onChange:(v:boolean)=>void)=>ReactNode;renderSheet:(children:ReactNode,close:()=>void)=>ReactNode}) {
  const [filters,setFilters]=useState<FlightFilters>(defaultFlightFilters);
  const [saved,setSaved]=useState(false);
  const update=(patch:Partial<FlightFilters>)=>setFilters(v=>({...v,...patch}));
  const toggleAirline=(name:string)=>update({airlines:filters.airlines.includes(name)?filters.airlines.filter(x=>x!==name):[...filters.airlines,name]});
  const flights=filterFlights(direction==='outbound'?outboundFlights:returnFlights,filters);
  const chips=[['С багажом','baggage'],['Прямые','direct'],['Не больше 1 пересадки','oneStop']] as const;
  return <div className="screen flight-picker-screen">
    <div className="flight-picker-top">
      {chrome}
      <header className="flight-search">
        <button aria-label="Назад" onClick={onBack}><Icon file="flights/8a88b.svg" /></button>
        <div><span>Москва — Казань</span><small>25 — 27 нояб</small></div>
        <button className="flight-favorite" aria-label="Добавить поиск в избранное" aria-pressed={saved} onClick={()=>setSaved(v=>!v)}><Icon file="b2ae0.svg" /></button>
      </header>
      <div className="flight-filter-scroll" data-scroll={`flight-filters-${direction}`} aria-label="Фильтры рейсов">
        <button className="flight-filter-icon" aria-label="Все фильтры"><span><img src={A+'b0589.png'} alt="" /></span></button>
        <button className="flight-filter">{filters.sort==='best'?'Лучшее':filters.sort==='price'?'Дешевле':'Раньше'}<Icon file="feaa1.svg" /></button>
        {chips.map(([label,key])=><button key={key} className="flight-filter" aria-pressed={filters[key]} onClick={()=>update({[key]:!filters[key]})}>{label}</button>)}
        {['S7 Airlines','Аэрофлот','Победа'].map(name=><button key={name} className="flight-filter" aria-pressed={filters.airlines.includes(name)} onClick={()=>toggleAirline(name)}>{name}</button>)}
      </div>
      <div className="flight-limit"><Icon file="flights/info.svg" /><span>Только в лимите</span>{renderSwitch(filters.limit,limit=>update({limit}))}</div>
    </div>
    <main key={direction} className="flight-results" data-scroll={`flight-results-${direction}`}>
      {direction==='outbound' && recommendations}
      {direction==='return' && outbound && <button className="selected-outbound" onClick={onBack} aria-label="Изменить рейс туда">
        <span className="outbound-pin"><img src={A+'flights/b017c.png'} alt="" />Туда</span>
        <img className="airline-avatar" src={A+outbound.avatar} alt={outbound.airline} />
        <span className="outbound-time"><b>{outbound.departure} — {outbound.arrival}</b><small>{outbound.from}<span>{outbound.to}</span></small></span>
        <span className="outbound-date"><b>{outbound.date}</b><small>{flightDuration(outbound.durationMinutes)} · {outbound.stops?'1 пересадка':'прямой'}</small></span>
        <Icon file="flights/f720e.svg" />
      </button>}
      <h2>{direction==='outbound'?(showDirectionChips?'Выбрать вручную':'Выберите рейс туда'):'Выберите рейс обратно'}</h2>
      <div className="flight-results-list">{flights.map(f=><button className="manual-flight-card" key={f.id} onClick={()=>onChoose(f)} aria-label={`${f.airline}, ${f.departure} — ${f.arrival}, ${money(f.price)}`}>
        {showDirectionChips && <span className="outbound-pin"><img src={A+'flights/b017c.png'} alt="" />{direction==='outbound'?'Туда':'Обратно'}</span>}
        {f.badge&&<span className="manual-flight-badge">{f.badge}</span>}
        <span className="manual-flight-top"><span className="manual-airline"><img className="airline-avatar" src={A+f.avatar} alt="" />{f.airline}</span><strong>{money(f.price)}</strong></span>
        <span className="manual-flight-middle"><span><b>{f.departure} — {f.arrival}</b><small>{f.from}<span>{f.to}</span></small></span><span className="manual-baggage">{f.baggageKg > 0 && <span role="img" aria-label={`Багаж ${f.baggageKg} кг`} title={`Багаж ${f.baggageKg} кг`}><Icon file="flights/64689.svg" /></span>}</span></span>
        <span className="manual-flight-duration">{flightDuration(f.durationMinutes)} в пути · {f.stops?'1 пересадка':'прямой'}<span><Icon file="flights/f809c.svg" /></span></span>
      </button>)}</div>
      {!flights.length&&<div className="flight-empty"><p>Нет рейсов с такими фильтрами</p><button className="secondary" onClick={()=>setFilters(defaultFlightFilters)}>Сбросить фильтры</button></div>}
    </main>
  </div>;
}
