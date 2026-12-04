import { TrialBooking, SearchRefresh, useSearchFreshness } from './BookingTrial';
import { useState, type ReactNode } from 'react';
import { Caption, Paragraph } from './Typography';
import { flightDuration } from './tripData';
import { defaultFlightFilters, flightLimit, filterFlights, outboundFlights, returnFlights, type FlightFilters, type ManualFlight } from './manualFlights';
import './flight-picker.css';
const A=`${import.meta.env.BASE_URL}assets/`;
const money=(value:number)=>new Intl.NumberFormat('ru-RU').format(value)+' ₽';
function Icon({file}:{file:string}) { return <img src={A+file} alt="" />; }
function ManualFlightCard({f,direction,showDirectionChips=true,onClick}:{f:ManualFlight;direction:'outbound'|'return';showDirectionChips?:boolean;onClick?:()=>void}) {
  const Tag=onClick?'button':'div';
  return (<Tag className="manual-flight-card" onClick={onClick} aria-label={`${f.airline}, ${f.departure} — ${f.arrival}, ${money(f.price)}`}>
        {showDirectionChips && <span className="outbound-pin"><img src={A+'flights/b017c.png'} alt="" />{direction==='outbound'?'Туда':'Обратно'}</span>}
        {f.badge&&<span className="manual-flight-badge">{f.badge}</span>}
        <span className="manual-flight-top"><span className="manual-airline"><img className="airline-avatar" src={A+f.avatar} alt="" />{f.airline}</span><strong>{money(f.price)}</strong></span>
        <span className="manual-flight-middle"><span><b>{f.departure} — {f.arrival}</b><small>{f.from}<span>{f.to}</span></small></span><span className="manual-baggage">{f.baggageKg > 0 && <span role="img" aria-label={`Багаж ${f.baggageKg} кг`} title={`Багаж ${f.baggageKg} кг`}><Icon file="flights/64689.svg" /></span>}</span></span>
        <span className="manual-flight-duration">{flightDuration(f.durationMinutes)} в пути · {f.stops?'1 пересадка':'прямой'}<span><Icon file="flights/f809c.svg" /></span></span>
      </Tag>);
}
export function FlightPicker({direction,outbound,onBack,onChoose:onSelected,chrome,renderSheet,recommendations,showDirectionChips=false}:{showDirectionChips?:boolean;recommendations?:ReactNode;direction:'outbound'|'return';outbound?:ManualFlight;onBack:()=>void;onChoose:(flight:ManualFlight, reason?:string)=>void;chrome:ReactNode;renderSheet:(children:ReactNode,close:()=>void)=>ReactNode}) {
  const stale=useSearchFreshness();
  const [booking,setBooking]=useState<{flight:ManualFlight;reason?:string}|null>(null);
  const onChoose=(flight:ManualFlight, reason?:string)=>{if(!stale)setBooking({flight,reason});};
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
  const flights=filterFlights(direction==='outbound'?outboundFlights:returnFlights,filters);
  const chips=[['С багажом','baggage'],['Прямые','direct'],['Не больше 1 пересадки','oneStop']] as const;
  if(booking)return <TrialBooking key={booking.flight.id} flight={booking.flight} direction={direction} chrome={chrome} onBack={()=>setBooking(null)} onConfirm={()=>{setBooking(null);onSelected(booking.flight,booking.reason);}} />;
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

    </div>
    <main key={direction} className="flight-results" data-scroll={`flight-results-${direction}`}>
      <SearchRefresh />
      {direction==='outbound' && recommendations}
      {direction==='return' && outbound && <button className="selected-outbound" onClick={onBack} aria-label="Изменить рейс туда">
        <span className="outbound-pin"><img src={A+'flights/b017c.png'} alt="" />Туда</span>
        <img className="airline-avatar" src={A+outbound.avatar} alt={outbound.airline} />
        <span className="outbound-time"><b>{outbound.departure} — {outbound.arrival}</b><small>{outbound.from}<span>{outbound.to}</span></small></span>
        <span className="outbound-date"><b>{outbound.date}</b><small>{flightDuration(outbound.durationMinutes)} · {outbound.stops?'1 пересадка':'прямой'}</small></span>
        <Icon file="flights/f720e.svg" />
      </button>}
      <h2>{direction==='outbound'?(showDirectionChips?'Выбрать вручную':'Выберите рейс туда'):'Выберите рейс обратно'}</h2>
      <div className="flight-results-list">{flights.map(f=><ManualFlightCard key={f.id} f={f} direction={direction} showDirectionChips={showDirectionChips} onClick={()=>choose(f)} />)}</div>
      {!flights.length&&<div className="flight-empty"><p>Нет рейсов с такими фильтрами</p><button className="secondary" onClick={()=>setFilters(defaultFlightFilters)}>Сбросить фильтры</button></div>}
    </main>
    {exception && renderSheet(<div className={`flight-exception flight-exception-${stage}`}>
      {stage==='alternatives' ? <>
        <div><div className="sheet-title"><h2>Нужно обоснование</h2><button className="flight-conditions" onClick={()=>setConditions(v=>!v)} aria-expanded={conditions}>Условия</button></div><Paragraph>Выберите другой рейс из предложенных или отправьте этот вариант для согласования</Paragraph>{conditions && <Paragraph>Лимит на один рейс — {money(flightLimit)}. Вариант дороже лимита требует обоснования и согласования</Paragraph>}</div>
        <section className="flight-alternatives"><h3>Другие рейсы в {direction==='outbound'?'Казань':'Москву'}</h3><div className="flight-alternatives-scroll" data-scroll={`flight-alternatives-${direction}`} role="region" aria-label="Другие рейсы" tabIndex={0}>{(direction==='outbound'?outboundFlights:returnFlights).filter(f=>f.price<=flightLimit).map(f=><ManualFlightCard key={f.id} f={f} direction={direction} showDirectionChips={false} onClick={()=>{closeException();onChoose(f);}} />)}</div></section>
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
