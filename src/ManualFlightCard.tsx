import type { ManualFlight } from './manualFlights';
import { flightDuration } from './tripData';
const A=import.meta.env.BASE_URL+'assets/';
function Allowance({kg, cabin=false}:{kg:number;cabin?:boolean}) {
  return <span className={`flight-allowance ${cabin?'is-cabin':'is-baggage'}`} role="img" aria-label={cabin?`Ручная кладь ${kg} кг`:kg?`Багаж ${kg} кг`:'Без багажа'}>
    <img src={A+'flight-cards/'+(cabin?'cdc4e.svg':kg?'749a9.svg':'1f99a.svg')} alt="" />
    {(cabin||kg>0)&&<span>{kg}</span>}
  </span>;
}
export function ManualFlightCard({f,direction,showDirectionChips=true,onClick}:{f:ManualFlight;direction:'outbound'|'return';showDirectionChips?:boolean;onClick?:()=>void}) {
  const Tag=onClick?'button':'div';
  const seats=f.seatsLeft;
  return <Tag className="manual-flight-card detailed-flight-card" onClick={onClick} aria-label={`${f.airline}, ${f.departure} — ${f.arrival}`}>
    {showDirectionChips&&<span className="outbound-pin"><img src={A+'flights/b017c.png'} alt=""/>{direction==='outbound'?'Туда':'Обратно'}</span>}
    {f.badge&&<span className={`manual-flight-badge badge-${f.badgeTone}`}><img src={A+'flight-cards/'+(f.badgeTone==='early'?'a3d78.svg':'b65b4.svg')} alt=""/>{f.badge}</span>}
    <span className="manual-flight-top"><span className="manual-airline"><img className="airline-avatar" src={A+f.avatar} alt=""/>{f.airline}</span>{seats&&<span className="flight-seats">Осталось {seats} {seats===1?'билет':seats<5?'билета':'билетов'}</span>}</span>
    <span className="manual-flight-middle"><span><b>{f.departure} — {f.arrival}</b><small>{f.from}<span>{f.to}</span></small></span><span className="flight-allowances"><Allowance kg={f.cabinKg} cabin/><Allowance kg={f.baggageKg}/></span></span>
    <span className="manual-flight-duration"><span className="duration-copy">{flightDuration(f.durationMinutes)} в пути</span><span className="duration-dot"><img src={A+'flight-cards/9546c.svg'} alt=""/></span><span className="duration-copy">{f.stops?'с пересадкой':'прямой'}</span><span className="duration-arrow"><img src={A+'flight-cards/f809c.svg'} alt=""/></span></span>
  </Tag>;
}
