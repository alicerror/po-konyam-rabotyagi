import { manualBundle, type ManualPair } from './manualFlights';
import { ticketBundles, flightDuration } from './tripData';

/** A clearly marked local sample, always matching the selected itinerary. */
export function ticketReceiptSvg(index: number, pair?: ManualPair | null) {
  const bundle = pair ? manualBundle(pair) : ticketBundles[index] ?? ticketBundles[0];
  const text = (x: number, y: number, value: string, size = 14, bold = false) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${bold ? 600 : 400}">${value.replaceAll('&','&amp;').replaceAll('<','&lt;')}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="686" viewBox="0 0 480 686"><rect width="480" height="686" rx="18" fill="#faf9f5"/><g font-family="Arial,sans-serif" fill="#222">${text(28,45,bundle.flights[0].airline,24,true)}${text(28,80,'Маршрутная квитанция',20,true)}${text(28,106,'Образец для демонстрации — не для перелёта',12)}${bundle.flights.map((f,i)=>{const y=160+i*160;return `${text(28,y,i===0?'Москва → Казань':'Казань → Москва',18,true)}${text(28,y+30,f.date)}${text(28,y+62,`${f.departure} ${f.from} → ${f.arrival} ${f.to}`,22,true)}${text(28,y+91,`${flightDuration(f.durationMinutes)} · ${'stops' in f && f.stops ? '1 пересадка' : 'прямой'} · ${f.airline}`)}<path d="M28 ${y+115}H452" stroke="#ccc"/>`;}).join('')}${text(28,530,'Пассажир: Антон Черногоров',16,true)}${text(28,564,'Время вылета и прилёта — местное.')}${text(28,590,'Проверьте терминал и правила багажа перед вылетом.',12)}${text(28,645,'Демонстрационный документ. Не является билетом.',12)}</g></svg>`;
}
