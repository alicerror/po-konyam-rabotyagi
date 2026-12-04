import { manualBundle, type ManualPair } from './manualFlights';
import { ticketBundles, flightDuration } from './tripData';

/** Dynamic itinerary in the same compact paper form as the authored receipt. */
export function ticketReceiptSvg(index: number, pair?: ManualPair | null) {
  const bundle = pair ? manualBundle(pair) : ticketBundles[index] ?? ticketBundles[0];
  const text = (x: number, y: number, value: string, size = 9, bold = false, color = '#222') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${bold ? 600 : 400}" fill="${color}">${value.replaceAll('&','&amp;').replaceAll('<','&lt;')}</text>`;
  const rule = (y:number) => `<path d="M24 ${y}H456" stroke="#d0d0d0" stroke-width=".7"/>`;
  const scallops = Array.from({length:28},(_,i)=>`<circle cx="${10+i*17}" cy="3" r="4" fill="black"/><circle cx="${10+i*17}" cy="683" r="4" fill="black"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="686" viewBox="0 0 480 686">
  <defs><mask id="paper"><rect x="0" y="3" width="480" height="680" rx="16" fill="white"/>${scallops}<circle cx="0" cy="343" r="11" fill="black"/><circle cx="480" cy="343" r="11" fill="black"/></mask><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter></defs>
  <g mask="url(#paper)"><rect width="480" height="686" fill="#fff"/><rect width="480" height="686" filter="url(#grain)" opacity=".035"/>
  <g font-family="Arial,sans-serif">${text(24,45,bundle.flights[0].airline.toUpperCase(),14,true,'#164c91')}${text(24,58,'ЭЛЕКТРОННЫЙ БИЛЕТ · МАРШРУТНАЯ КВИТАНЦИЯ',7)}${rule(70)}
  ${text(24,85,'25 октября 2026',8)}${text(24,106,'Маршрутная квитанция электронного билета',16)}
  ${text(24,121,'Настоящая маршрутная квитанция подтверждает оформление электронного билета.',8)}${text(24,132,'Рекомендуем сохранить документ до окончания поездки.',8)}${rule(143)}
  ${text(24,160,'МАРШРУТ СЛЕДОВАНИЯ',12,true)}${text(24,173,'Время вылета и прилёта — местное. Указано для каждого направления.',8)}${rule(182)}
  ${bundle.flights.map((f,i)=>{const y=198+i*100;return `${text(24,y,f.airline.toUpperCase(),9,true,'#164c91')}${text(24,y+15,i===0?'Москва — Казань':'Казань — Москва',11,true)}${['Дата','Вылет','Прилёт','Длительность','Авиакомпания','Класс'].map((v,j)=>text([24,100,185,270,345,420][j],y+29,v,7)).join('')}${text(24,y+43,f.date,9,true)}${text(100,y+43,f.departure,11,true)}${text(185,y+43,f.arrival,11,true)}${text(270,y+43,flightDuration(f.durationMinutes),9)}${text(345,y+43,f.airline,8)}${text(420,y+43,'Эконом',8)}${text(100,y+55,f.from,8)}${text(185,y+55,f.to,8)}${text(270,y+55,'stops' in f&&f.stops?'1 пересадка':'Прямой',8)}${rule(y+73)}`;}).join('')}
  ${text(24,388,'Норма багажа и ручной клади — согласно условиям выбранного тарифа.',8)}${rule(398)}
  ${text(24,419,'СВЕДЕНИЯ ОБ ОПЛАТЕ',12,true)}${text(24,434,'Способ оплаты',8)}${text(24,447,'Оплачено компанией',9,true)}${text(266,434,'Статус оплаты',8)}${text(266,447,'Оплачено',9,true)}${rule(458)}
  ${text(24,477,'ИНФОРМАЦИЯ ДЛЯ ПАССАЖИРОВ',12,true)}${text(24,495,'Пассажир: Антон Черногоров',10,true)}
  ${['Регистрация на рейс открывается за 24 часа и заканчивается за 40 минут до вылета.', 'Для внутренних рейсов рекомендуем прибыть в аэропорт заранее.', 'Посадка на борт заканчивается за 20 минут до вылета.', '', 'Документы для перелёта: паспорт, указанный при оформлении билета.', 'Проверьте терминал отправления, условия тарифа и правила перевозки багажа.', '', 'Изменение условий перевозки и возврат — по правилам авиакомпании.', 'Сохраните маршрутную квитанцию и посадочный талон для отчёта о поездке.'].map((v,i)=>text(24,512+i*12,v,8)).join('')}
  ${rule(632)}${text(173,654,'Образец — не для перелёта.',9)}
  </g></g></svg>`;
}
