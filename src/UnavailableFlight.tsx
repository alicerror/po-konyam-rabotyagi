import {ManualFlightCard} from './ManualFlightCard';
import type {ManualFlight} from './manualFlights';
/** Figma 459:54442; direction and offers are the only variable content. */
export function UnavailableFlight({direction,flights,onChoose,onAll,onLater}:{direction:'outbound'|'return';flights:ManualFlight[];onChoose:(f:ManualFlight)=>void;onAll:()=>void;onLater:()=>void}) {
 const city=direction==='outbound'?'Казань':'Москву';
 return <div className="change-unavailable-sheet"><div className="unavailable-copy"><h2>Выбранный билет в {city} больше недоступен</h2><p>Возможно, его уже выкупили или изменилось расписание. Выберите другой билет {direction==='outbound'?'туда — обратный перелёт':'обратно — перелёт туда'} останется в заявке</p></div><section className="unavailable-options"><div className="unavailable-heading"><h3>Другие билеты</h3><button onClick={onAll}>Все рейсы</button></div><div className="unavailable-carousel" role="region" aria-label="Другие билеты">{flights.map(f=><ManualFlightCard key={f.id} f={{...f,badge:undefined}} direction={direction} showDirectionChips={false} onClick={()=>onChoose(f)}/>)}</div></section><button className="secondary unavailable-later" onClick={onLater}>Подобрать позже</button></div>;
}
