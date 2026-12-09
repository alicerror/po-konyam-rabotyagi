import type { ticketBundles } from './tripData';
export type Flight = typeof ticketBundles[number]['flights'][number];
export type ManualFlight = Flight & { id: string; price: number; baggageKg: number; stops: number; badge?: string; cabinKg: number; seatsLeft?: number; badgeTone?: 'early' | 'fast' };
export type ManualPair = { outboundId: string; returnId: string; justifications?: Record<string, string>; outboundFlight?: Flight; returnFlight?: Flight };
// Illustrative inventory for 15–17 December, not live airline prices.
// The prototype policy fixture allows up to 6,000 ₽ per direction.
export const flightLimit = 6000;
const minutes = (time: string) => Number(time.slice(0,2))*60 + Number(time.slice(3));
type Fixture = [string,string,string,number,number,number,number?,('early'|'fast')?];
const carriers = {
  'Победа':'aad2c.png', 'Аэрофлот':'2d8f9.png', 'S7 Airlines':'8c5e5.png', 'Nordwind Airlines':'flight-cards/2d9d1.png',
};
// Outbound content follows Figma 372:21984. Durations derive from its times.
const outbound: Fixture[] = [
  ['Победа','06:21','07:59',4320,5,5,6,'early'],
  ['Аэрофлот','06:40','08:13',4484,10,15,2,'fast'],
  ['S7 Airlines','06:55','08:30',5016,8,0],
  ['Nordwind Airlines','06:23','08:45',5628,10,25],
  ['Аэрофлот','07:30','09:10',5820,10,25,2],
  ['Победа','07:35','09:20',5900,10,25],
  ['S7 Airlines','08:00','09:36',7320,5,15,3],
];
// Illustrative return inventory uses the same component, with independent data.
const inbound: Fixture[] = [
  ['Победа','07:30','09:10',4190,5,0,4,'early'],
  ['Аэрофлот','08:10','09:40',4670,10,23,3,'fast'],
  ['S7 Airlines','21:25','23:10',5280,8,23],
  ['Nordwind Airlines','18:20','20:50',5490,10,20,5],
  ['Аэрофлот','19:05','20:45',5790,10,0],
  ['Победа','20:00','21:45',5980,5,10,2],
  ['S7 Airlines','20:30','22:05',7540,8,23],
];
function inventory(direction:'outbound'|'return', rows:Fixture[]): ManualFlight[] {
  return rows.map(([airline,departure,arrival,price,cabinKg,baggageKg,seatsLeft,badgeTone],i) => ({
    id:`${direction}-${i}`, airline, avatar:carriers[airline as keyof typeof carriers],
    from:direction==='outbound'?'SVO':'KZN', to:direction==='outbound'?'KZN':'SVO',
    date:direction==='outbound'?'15 декабря':'17 декабря', departure,arrival,
    durationMinutes:minutes(arrival)-minutes(departure), price,cabinKg,baggageKg,seatsLeft,
    stops:airline==='Nordwind Airlines'?1:0, badgeTone,
    badge:badgeTone==='early'?'Раньше всех':badgeTone==='fast'?'Самый быстрый':undefined,
  }));
}
export const outboundFlights=inventory('outbound',outbound);
export const returnFlights=inventory('return',inbound);
export function validManualPair(value:unknown): value is ManualPair {
  if (!value || typeof value !== 'object') return false;
  const p=value as ManualPair;
  return outboundFlights.some(f=>f.id===p.outboundId) && returnFlights.some(f=>f.id===p.returnId);
}
export function manualBundle(pair:ManualPair) {
  const flights = [pair.outboundFlight ?? outboundFlights.find(f=>f.id===pair.outboundId)!,pair.returnFlight ?? returnFlights.find(f=>f.id===pair.returnId)!];
  const label = ('stops' in flights[0] && flights[0].stops) ? (('stops' in flights[1] && flights[1].stops) ? 'Туда и обратно — с пересадкой' : 'Туда — с пересадкой') : ('stops' in flights[1] && flights[1].stops) ? 'Обратно — с пересадкой' : '';
  return { label, icon:'documents/hint-route.svg', tone:'manual', flights };
}
export type FlightFilters={limit:boolean;baggage:boolean;direct:boolean;oneStop:boolean;airlines:string[];sort:'best'|'price'|'departure'};
export const defaultFlightFilters:FlightFilters={limit:false,baggage:false,direct:false,oneStop:false,airlines:[],sort:'best'};
export function filterFlights(flights:ManualFlight[],f:FlightFilters) {
  const result=flights.filter(x=>(!f.limit||x.price<=flightLimit)&&(!f.baggage||x.baggageKg>0)&&(!f.direct||x.stops===0)&&(!f.oneStop||x.stops<=1)&&(!f.airlines.length||f.airlines.includes(x.airline)));
  return f.sort==='best' ? result : result.sort((a,b)=>f.sort==='departure'?a.departure.localeCompare(b.departure):a.price-b.price);
}
