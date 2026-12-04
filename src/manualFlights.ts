import type { ticketBundles } from './tripData';
export type Flight = typeof ticketBundles[number]['flights'][number];
export type ManualFlight = Flight & { id: string; price: number; baggageKg: number; stops: number; badge?: string };
export type ManualPair = { outboundId: string; returnId: string; justifications?: Record<string, string> };
// Illustrative inventory for 25–27 November, not live airline prices.
// The prototype policy fixture allows up to 6,000 ₽ per direction.
export const flightLimit = 6000;
const airlines = [
  { airline:'Победа', avatar:'flights/e75ff.png', airport:'VKO' },
  { airline:'Аэрофлот', avatar:'2d8f9.png', airport:'SVO' },
  { airline:'S7 Airlines', avatar:'8c5e5.png', airport:'DME' },
];
const outboundTimes = [['06:21','07:59',98],['07:00','08:30',90],['06:55','08:35',100],['06:40','08:20',100],['07:10','08:50',100],['05:15','08:45',210],['07:25','08:55',90]] as const;
const returnTimes = [['07:30','09:10',100],['08:10','09:40',90],['21:25','23:10',105],['18:20','20:00',100],['19:05','20:45',100],['13:00','16:30',210],['20:30','22:00',90]] as const;
function inventory(direction:'outbound'|'return', times:typeof outboundTimes|typeof returnTimes): ManualFlight[] {
  return times.map(([departure,arrival,durationMinutes],i) => {
    const a=airlines[[0,1,2,1,1,2,1][i]];
    return { id:`${direction}-${i}`, airline:a.airline, avatar:direction==='return' && i===0?'flights/da0dc.png':a.avatar,
      from:direction==='outbound'?a.airport:'KZN', to:direction==='outbound'?'KZN':a.airport,
      date:direction==='outbound'?'25 ноября':'27 ноября', departure,arrival,durationMinutes,
      price:[4320,4484,5016,5628,5820,5900,7320][i], baggageKg:i===0||i===4||i===6?0:i===2?10:23, stops:i===5?1:0,
      badge:i===1?'Самый быстрый':i===2?'Багаж 10кг':undefined };
  });
}
export const outboundFlights=inventory('outbound',outboundTimes);
export const returnFlights=inventory('return',returnTimes);
export function validManualPair(value:unknown): value is ManualPair {
  if (!value || typeof value !== 'object') return false;
  const p=value as ManualPair;
  return outboundFlights.some(f=>f.id===p.outboundId) && returnFlights.some(f=>f.id===p.returnId);
}
export function manualBundle(pair:ManualPair) {
  const flights = [outboundFlights.find(f=>f.id===pair.outboundId)!,returnFlights.find(f=>f.id===pair.returnId)!];
  const label = flights[0].stops ? (flights[1].stops ? 'Туда и обратно — с пересадкой' : 'Туда — с пересадкой') : flights[1].stops ? 'Обратно — с пересадкой' : '';
  return { label, icon:'documents/hint-route.svg', tone:'manual', flights };
}
export type FlightFilters={limit:boolean;baggage:boolean;direct:boolean;oneStop:boolean;airlines:string[];sort:'best'|'price'|'departure'};
export const defaultFlightFilters:FlightFilters={limit:false,baggage:false,direct:false,oneStop:false,airlines:[],sort:'best'};
export function filterFlights(flights:ManualFlight[],f:FlightFilters) {
  const result=flights.filter(x=>(!f.limit||x.price<=flightLimit)&&(!f.baggage||x.baggageKg>0)&&(!f.direct||x.stops===0)&&(!f.oneStop||x.stops<=1)&&(!f.airlines.length||f.airlines.includes(x.airline)));
  return result.sort((a,b)=>f.sort==='departure'?a.departure.localeCompare(b.departure):a.price-b.price);
}
