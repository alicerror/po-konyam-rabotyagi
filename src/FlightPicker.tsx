import { Switch } from './Switch';
import { ManualFlightCard } from './ManualFlightCard';
import { SearchRefresh, useSearchFreshness, useSearchRevision } from './BookingTrial';
import { Fragment, useState, type ReactNode } from 'react';
import { Caption, Paragraph } from './Typography';
import { flightDuration } from './tripData';
import { defaultFlightFilters, flightLimit, filterFlights, outboundFlights, returnFlights, type FlightFilters, type ManualFlight } from './manualFlights';
import './flight-picker.css';
const A=`${import.meta.env.BASE_URL}assets/`;
const money=(value:number)=>new Intl.NumberFormat('ru-RU').format(value)+' ₽';
function Icon({file}:{file:string}) { return <img src={A+file} alt="" />; }
export function FlightPicker({saveSearchAfter,direction,outbound,onBack,onChoose:onSelected,chrome,renderSheet,recommendations,showDirectionChips=false,tripTitle='Москва — Казань',excludedFlightId,demoFlights,isolatedSearch=false}:{saveSearchAfter?:number;demoFlights?:ManualFlight[];isolatedSearch?:boolean;excludedFlightId?:string;tripTitle?:string;showDirectionChips?:boolean;recommendations?:ReactNode;direction:'outbound'|'return';outbound?:typeof import('./manualFlights').outboundFlights[number] | import('./manualFlights').Flight;onBack:()=>void;onChoose:(flight:ManualFlight, reason?:string)=>void;chrome:ReactNode;renderSheet:(children:ReactNode,close:()=>void)=>ReactNode}) {
  const globalStale=useSearchFreshness();
  const stale=!isolatedSearch&&globalStale;
  const searchRevision=useSearchRevision();
  const availableFlights=(demoFlights??(direction==='outbound'?outboundFlights:returnFlights)).filter(f=>f.id!==excludedFlightId && (isolatedSearch || !searchRevision || !f.seatsLeft || f.seatsLeft>3));
  const onChoose=(flight:ManualFlight, reason?:string)=>{if(!stale)onSelected(flight,reason);};
  const [filters,setFilters]=useState<FlightFilters>(defaultFlightFilters);
  const [saved,setSaved]=useState(false);
  const [exception,setException]=useState<ManualFlight|null>(null);
  const [stage,setStage]=useState<'alternatives'|'justify'>('alternatives');
  const [conditions,setConditions]=useState(false);
  const [reason,setReason]=useState('');
  const [error,setError]=useState(false);
  const choose=(flight:ManualFlight)=>{
    if(stale)return;
    if(flight.price>flightLimit) { setException(flight); setStage('alternatives'); setConditions(false); setReason(''); setError(false); }
    else onChoose(flight);
  };
  const closeException=()=>setException(null);
  const update=(patch:Partial<FlightFilters>)=>setFilters(v=>({...v,...patch}));
  const toggleAirline=(name:string)=>update({airlines:filters.airlines.includes(name)?filters.airlines.filter(x=>x!==name):[...filters.airlines,name]});
  const flights=filterFlights(availableFlights,filters);
  const chips=[['С багажом','baggage'],['Прямые','direct'],['Не больше 1 пересадки','oneStop']] as const;
  return <div className="screen flight-picker-screen">
    <div className="flight-picker-top">
      {chrome}
      <header className="flight-search">
        <button aria-label="Назад" onClick={onBack}><Icon file="flights/8a88b.svg" /></button>
        <div><span>{tripTitle}</span><small>15 — 17 дек{tripTitle==='Казань'?' · Командировка':''}</small></div>
        <button className="flight-favorite" aria-label="Добавить поиск в избранное" aria-pressed={saved} onClick={()=>setSaved(v=>!v)}><Icon file="b2ae0.svg" /></button>
      </header>
      <div className="flight-filter-scroll" data-scroll={`flight-filters-${direction}`} aria-label="Фильтры рейсов">
        <button className="flight-filter-icon" aria-label="Все фильтры"><span><img src={A+'b0589.png'} alt="" /></span></button>
        <button className="flight-filter">{filters.sort==='best'?'Лучшее':filters.sort==='price'?'Дешевле':'Раньше'}<Icon file="feaa1.svg" /></button>
        {chips.map(([label,key])=><button key={key} className="flight-filter" aria-pressed={filters[key]} onClick={()=>update({[key]:!filters[key]})}>{label}</button>)}
        {['S7 Airlines','Аэрофлот','Победа','Nordwind Airlines'].map(name=><button key={name} className="flight-filter" aria-pressed={filters.airlines.includes(name)} onClick={()=>toggleAirline(name)}>{name}</button>)}
      </div>

    </div>
    <main key={direction} className="flight-results" data-scroll={`flight-results-${direction}`}>
      {!isolatedSearch&&<SearchRefresh />}
      {direction==='outbound' && recommendations}
      {direction==='return' && outbound && <button className="selected-outbound" onClick={onBack} aria-label="Изменить рейс туда">
        <span className="outbound-pin"><img src={A+'flights/b017c.png'} alt="" />Туда</span>
        <img className="airline-avatar" src={A+outbound.avatar} alt={outbound.airline} />
        <span className="outbound-time"><b>{outbound.departure} — {outbound.arrival}</b><small>{outbound.from}<span>{outbound.to}</span></small></span>
        <span className="outbound-date"><b>{outbound.date}</b><small>{flightDuration(outbound.durationMinutes)} · {'stops' in outbound && outbound.stops?'1 пересадка':'прямой'}</small></span>
        <Icon file="flights/f720e.svg" />
      </button>}
      <h2>{showDirectionChips?(direction==='outbound'?'Выбрать билет туда':'Выбрать билет обратно'):(direction==='outbound'?'Выберите рейс туда':'Выберите рейс обратно')}</h2>
      <div className="flight-results-list">{flights.map((f,index)=><Fragment key={f.id}><ManualFlightCard f={f} direction={direction} showDirectionChips={false} onClick={()=>choose(f)} />{index===(saveSearchAfter!==undefined?saveSearchAfter-1:demoFlights?demoFlights.length===outboundFlights.length?1:0:2) && <section className="save-flight-search" aria-label="Сохранение поиска"><span className="save-search-icon"><img src={A+'search-heart-outline.svg'} width="24" height="24" alt="" /></span><span className="save-search-copy"><span>Сохранить поиск</span><small>И следить за наличием</small></span><Switch label="Сохранить поиск" checked={saved} onChange={setSaved} /></section>}</Fragment>)}</div>
      {!flights.length&&<div className="flight-empty"><p>Нет рейсов с такими фильтрами</p><button className="secondary" onClick={()=>setFilters(defaultFlightFilters)}>Сбросить фильтры</button></div>}
    </main>
    {exception && renderSheet(<div className={`flight-exception flight-exception-${stage}`}>
      {stage==='alternatives' ? <>
        <div><div className="sheet-title"><h2>Нужно обоснование</h2><button className="flight-conditions" onClick={()=>setConditions(v=>!v)} aria-expanded={conditions}>Условия</button></div><Paragraph>Выберите другой рейс из предложенных или отправьте этот вариант для согласования</Paragraph>{conditions && <Paragraph>Лимит на один рейс — {money(flightLimit)}. Вариант дороже лимита требует обоснования и согласования</Paragraph>}</div>
        <section className="flight-alternatives"><h3>Другие рейсы в {direction==='outbound'?'Казань':'Москву'}</h3><div className="flight-alternatives-scroll" data-scroll={`flight-alternatives-${direction}`} role="region" aria-label="Другие рейсы" tabIndex={0}>{availableFlights.filter(f=>f.price<=flightLimit).map(f=><ManualFlightCard key={f.id} f={f} direction={direction} showDirectionChips={false} onClick={()=>{closeException();onChoose(f);}} />)}</div></section>
        <div className="flight-exception-actions"><button className="primary" onClick={()=>setStage('justify')}>Оставить и обосновать</button><button className="link-btn" onClick={closeException}>Выбрать другой рейс</button></div>
      </> : <>
        <header className="flight-justify-header"><button onClick={closeException}>Закрыть</button><strong>Обоснование</strong></header>
        <div className="flight-justify-body" data-scroll="flight-justification"><div><h2>Почему этот рейс?</h2><Paragraph>Обоснование поможет руководителю<br />принять решение о превышении</Paragraph></div>
        <ManualFlightCard f={exception} direction={direction} showDirectionChips={false} />
        <label className="comment"><Caption>Комментарий в свое оправдание</Caption><textarea aria-label="Обоснование выбора рейса" value={reason} onChange={e=>{setReason(e.target.value);setError(false);}} placeholder="Расскажите, почему нужен этот рейс" aria-invalid={error} /><img className="flight-comment-edit" src={A+'41e39.svg'} alt="" />{error && <span role="alert">Добавьте обоснование</span>}</label></div>
        <div className="flight-exception-actions"><button className="primary" onClick={()=>{if(!reason.trim()){setError(true);return;} onChoose(exception,reason.trim());closeException();}}>Сохранить и продолжить</button></div>
      </>}
    </div>,closeException)}
  </div>;
}
