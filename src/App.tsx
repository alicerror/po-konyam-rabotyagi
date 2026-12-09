import {SiteNavigation} from './SiteNavigation';
import {ApprovalResult} from './ApprovalResult';
import {ScreenLoader} from './ScreenLoader';
import { StaleSearchDemo } from './StaleSearchDemo';
import { MeetingChangeDemo } from './MeetingChangeDemo';
import { ChangeRequest } from './ChangeRequest';
import { TripSetup, emptySetup, rangeLabel, dateLabel, type TripSetupValue } from './TripSetup';
import {StatusBar} from './StatusBar';
import { TripSetupDemo } from './TripSetupDemo';
import { ScenarioGallery } from './ScenarioGallery';
import { TripCard, tripCards, type TripCardData } from './TripCard';
import {TripsList,DemoTripDetails} from './TripsBrowser';
import { ReadyDocumentsDemo } from './ReadyDocumentsDemo';
import { BookingRecovery } from './BookingRecovery';
import { Switch } from './Switch';
import { SearchRefresh, isSearchStale, useSearchFreshness, refreshSearch } from './BookingTrial';
import { FlightPicker } from './FlightPicker';
import { manualBundle, validManualPair, outboundFlights, returnFlights, flightLimit, type ManualPair, type Flight } from './manualFlights';
import {Info,Map} from 'lucide-react';
import { createPortal } from 'react-dom';
import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { afterTickets, resumeTrip, confirmNoHousing, startTrip, type Housing, type TripOptions } from './tripFlow';
import { Caption, Paragraph } from './Typography';
import { ScrollEffects, Toast } from './ScrollEffects';
import { rooms, getRoom, ticketBundles, flightDuration, type RoomId } from './tripData';
import { DeviceFrame } from './DeviceFrame';
import { DocumentHub } from './DocumentHub';
import { DocumentsScreen } from './DocumentsScreen';
import { DocumentsHint } from './DocumentsHint';
import { DemoPlayer, GuidePanel } from './DemoPlayer';
import './demo-player.css';
import './accommodation.css';


type Screen =
  | 'pendingTrips'
  | 'trips'
  | 'savedTrip'
  | 'changeRequest'
  | 'submittedTrip'
  | 'documentHub'
  | 'documents'
  | 'flightDocuments'
  | 'home'
  | 'newTrip'
  | 'ticketsOnly'
  | 'tickets'
  | 'ticketDetails'
  | 'flightsOutbound'
  | 'flightsReturn'
  | 'trip'
  | 'ticketsUnavailable'
  | 'housingReminder'
  | 'withoutHotel'
  | 'reviewNoHotel'
  | 'sentNoHotel'
  | 'hotels'
  | 'hotel'
  | 'reviewStandard'
  | 'sentStandard'
  | 'overLimit'
  | 'justify'
  | 'reviewLux'
  | 'sentLux';

type Flow = {
  openSavedTrip:(trip:TripCardData)=>void; currentTripCard:TripCardData|null; demo: boolean; hotelRefreshed: boolean; refreshHotels: () => void; setupOnly: boolean; setupAutoplay: boolean; setup: TripSetupValue; setSetup: (v: TripSetupValue) => void;
  editTicketDirection: (direction:'outbound'|'return') => void; addTickets: () => void; ticketSearchReturn: Screen; ticketDetailsReturn: Screen;
  hasTrip: boolean; resume: () => void; ticketsConfirmed: boolean; createTrip: (options: TripOptions) => void;
  hotelRequest: string; cancelAccommodation: () => void;
  submitted: boolean;
  hotelSearchSaved: boolean; setHotelSearchSaved: (value: boolean) => void;
  options: TripOptions; setOptions: (v: TripOptions) => void;
  housing: Housing; setHousing: (v: Housing) => void;
  baggage: boolean; setBaggage: (v: boolean) => void;
  notify: boolean; setNotify: (v: boolean) => void;
  comment: string; setComment: (v: string) => void;
  roomId: RoomId; selectRoom: (id: RoomId) => void;
  selectedTicket: typeof ticketBundles[number]; detailTicket: typeof ticketBundles[number]; manualDetails: boolean; confirmTickets: () => void;
  ticketIndex: number; setTicketIndex: (id: number) => void;
  go: (s: Screen) => void;
};
const FlowContext = createContext<Flow | null>(null);
function useFlow() { const value = useContext(FlowContext); if (!value) throw new Error('Missing trip state'); return value; }

const A = `${import.meta.env.BASE_URL}assets/`;

function AssetIcon({ file, className = '' }: { file: string; className?: string }) {
  return <img className={`asset-icon ${className}`} src={A + file} alt="" />;
}


function PrimaryButton({ children, onClick, className = '', disabled = false }: { children: React.ReactNode; onClick?: () => void; className?: string; disabled?: boolean }) {
  return <button className={`primary ${className}`} disabled={disabled} onClick={onClick}>{children}</button>;
}

function IconBox({ children, blue = false }: { children: React.ReactNode; blue?: boolean }) {
  return <span className={`iconbox ${blue ? 'blue' : ''}`}>{children}</span>;
}

function BottomNav({ home = false, chat = false, documents = false }: { home?: boolean; chat?:boolean; documents?:boolean }) {
  const { go, submitted } = useFlow();
  const items = [[home ? 'f2350.svg' : 'efd57.svg', 'Главная'], [home || documents ? 'd4311.svg' : 'b7770.svg', 'Поездки'], [documents ? 'document-hub/e7e94.svg' : '53e45.svg', 'Документы'], ['22fa1.svg', 'Чат'], ['e043f.svg', 'Профиль']];
  return <nav className="bottom-nav home-nav" aria-label="Основная навигация">{items.map(([icon, label], index) =>
    <button key={label} disabled={index === 4 || (index === 3 && !submitted)} onClick={index === 0 ? () => go('home') : index === 1 ? () => go('trips') : index === 2 ? () => go('documentHub') : index === 3 && submitted ? () => go('changeRequest') : undefined} className={index === (documents ? 2 : chat ? 3 : home ? 0 : 1) ? 'active' : ''} aria-current={index === (documents ? 2 : chat ? 3 : home ? 0 : 1) ? 'page' : undefined}>
      <span className="nav-icon"><AssetIcon file={icon} />{index === (home || documents ? 2 : 1) && <i>{home || documents ? 2 : 1}</i>}</span><Caption>{label}</Caption>
    </button>)}
  </nav>;
}

function BackHeader({ title, onBack, compact = false, onDocuments }: { title?: string; onBack: () => void; compact?: boolean; onDocuments?: () => void }) {
  return (
    <header className={`topbar ${compact ? 'compact' : ''}`}>
      <button aria-label="Назад" onClick={onBack}><AssetIcon file="7c130.svg" /></button>
      {title && <b>{title}</b>}
      {onDocuments ? <button className="documents-menu-button" aria-label="Документы и действия поездки" onClick={onDocuments}><AssetIcon file="documents/ticket.svg" /></button> : <span>{title === 'Детали перелета' && <AssetIcon file="62077.svg" />}</span>}
    </header>
  );
}

function TripSearchHeader({ onBack, hotels = false }: { onBack: () => void; hotels?: boolean }) {
  const { go, submitted, hotelSearchSaved, setHotelSearchSaved, setup } = useFlow();
  return (
    <header className={`trip-search ${submitted && !hotels ? 'trip-search-submitted' : ''}`}>
      <button aria-label="Назад" onClick={onBack}><AssetIcon file="7c130.svg" /></button>
      <div>{!hotels && <span className={`trip-draft-badge ${submitted ? 'is-submitted' : ''}`}>{submitted ? 'На согласовании' : 'Черновик'}</span>}<b>Казань {!hotels && !submitted && <AssetIcon file="fb10f.svg" />}</b><Caption>{`${rangeLabel(setup) || '15 — 17 декабря'}${hotels ? '' : ' · Командировка'}`}</Caption></div>
      {hotels ? <button className="search-more hotel-search-favorite" aria-label={hotelSearchSaved ? 'Убрать поиск из избранного' : 'Добавить поиск в избранное'} aria-pressed={hotelSearchSaved} onClick={() => setHotelSearchSaved(!hotelSearchSaved)}><AssetIcon file="2d583.svg" /></button> : <button className="search-more documents-menu-button" aria-label="Документы и действия поездки" onClick={() => go('documents')}><AssetIcon file="documents/ticket.svg" /></button>}
    </header>
  );
}

function TicketRows({ index, detail = false }: { index?: number; detail?: boolean } = {}) {
  const { selectedTicket, detailTicket, editTicketDirection, setup } = useFlow();
  const ticket = index !== undefined ? ticketBundles[index] : detail ? detailTicket : selectedTicket;
  return <TicketSegments flights={ticket.flights.map((flight,i)=>({...flight,date:dateLabel(i ? setup.end : setup.start) || flight.date}))} onSelect={detail ? i=>editTicketDirection(i===0?'outbound':'return') : undefined}/>;
}

export function TicketSegments({flights,onSelect}:{flights:Flight[];onSelect?:(index:number)=>void}) {
  return <div className="ticket-rows">{flights.map((flight,i)=>{const Row=onSelect?'button':'div';return <Row type={onSelect?'button':undefined} className="ticket-row" key={i} aria-label={onSelect?(i===0?'Изменить билет туда':'Изменить билет обратно'):undefined} onClick={onSelect?()=>onSelect(i):undefined}>
    <img src={A+flight.avatar} alt={flight.airline}/><div><b>{flight.departure} — {flight.arrival}</b><Caption className="airports"><span>{flight.from}</span><span>{flight.to}</span></Caption></div><div className="right"><b>{flight.date}</b><Caption>{flightDuration(flight.durationMinutes)} · {'stops' in flight && flight.stops ? '1 пересадка' : 'прямой'}</Caption></div><AssetIcon file="c87fe.svg"/>
  </Row>})}</div>;
}

function TicketCard({ bundle = false, onClick, index, detail = false }: { bundle?: boolean; onClick?: () => void; index?: number; detail?: boolean }) {
  const { selectedTicket, detailTicket } = useFlow();
  const ticket = index !== undefined ? ticketBundles[index] : detail ? detailTicket : selectedTicket;
  return (
    <div className={`ticket-card ${bundle ? 'bundle' : ''}`} role={onClick ? "button" : undefined} tabIndex={onClick ? 0 : undefined} aria-label={onClick ? ticket.label : undefined} onClick={onClick} onKeyDown={e => { if (onClick && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onClick(); } }}>
      {bundle && ticket.label && <span className={`chip fast ${ticket.tone}`}><AssetIcon file={ticket.icon} />{ticket.label}</span>}
      <TicketRows index={index} detail={detail} />
    </div>
  );
}

function TicketRecommendations() {
  const { go, setTicketIndex } = useFlow();
  return (<section className="card ticket-picker">
          <div className="section-title"><h3>Подобрать билеты</h3><button className="all-flights-link" onClick={() => go('flightsOutbound')}>Все рейсы</button></div>
          <div className="ticket-carousel" data-scroll="tickets" role="region" aria-label="Варианты билетов" tabIndex={0}>{ticketBundles.map((ticket, index) => <TicketCard key={ticket.label} bundle index={index} onClick={() => { setTicketIndex(index); go('ticketDetails'); }} />)}</div>
        </section>);
}

function FlightsCard() {
  const { go, options, submitted, ticketsConfirmed, addTickets, selectedTicket } = useFlow();
  if (!options.tickets) return <button className="card housing-none tickets-none" onClick={addTickets}><IconBox blue><AssetIcon file="c552f.svg" /></IconBox><span>Билеты не нужны</span><AssetIcon file="91750.svg" /></button>;
  if (!ticketsConfirmed) return <TicketRecommendations />;
  return (
    <section className="card flights-card">
      <div className="section-title"><h3>Авиабилеты</h3><span className="section-icon"><AssetIcon file="c552f.svg" /></span></div>
      {selectedTicket.flights.some(f=>'price' in f && Number(f.price)>flightLimit) && <span className="flight-approval-chip"><AssetIcon file="74fac.svg" />Требует согласования</span>}
      <TicketRows />
      <button className="secondary" onClick={() => go(submitted ? 'changeRequest' : 'ticketDetails')}>{submitted ? 'Запросить изменения' : 'Редактировать'}</button>
    </section>
  );
}

export function Allowance({amount=2800,days=3}:{amount?:number;days?:number}={}) {
  return (<>
    <section className="card allowance">
      <IconBox blue><AssetIcon file="8ae6d.svg" /></IconBox>
      <div><span>Суточные</span><Caption>Выплатим на карту</Caption></div>
      <div className="money"><b>{amount.toLocaleString('ru-RU')} ₽</b><Caption>На {days} {days===1?'день':days<5?'дня':'дней'}</Caption></div>
    </section></>
  );
}

function OptionalList({ onHotel, hideHousing = false, hideTickets = false }: { onHotel?: () => void; hideHousing?: boolean; hideTickets?: boolean }) {
  const { options, addTickets } = useFlow();
  return <section className="card optional">
    <div className="section-title"><h3>Можно добавить</h3><a>Все</a></div>
    <div className="optional-rows">
      {!options.tickets && !hideTickets && <button onClick={addTickets}><IconBox><AssetIcon file="c552f.svg" /></IconBox><span className="optional-copy">Билеты<Caption>Транспорт туда и обратно</Caption></span><AssetIcon file="a833d.svg" /></button>}
      {!hideHousing && <button onClick={onHotel}><IconBox><AssetIcon file="78769.svg" /></IconBox><span className="optional-copy">Проживание<Caption>Отель или апартаменты</Caption></span><AssetIcon file="a833d.svg" /></button>}
      <button><IconBox><AssetIcon file="e19d9.svg" /></IconBox><span className="optional-copy">Аэроэкспресс<Caption>Добраться до города</Caption></span><AssetIcon file="a833d.svg" /></button>
      <button><IconBox><AssetIcon file="c5897.svg" /></IconBox><span className="optional-copy">Такси по городу<Caption>Для поездок в офис и отель</Caption></span><AssetIcon file="a833d.svg" /></button>
    </div>
  </section>;
}

function HousingNone() {
  const { go, hotelRequest } = useFlow();
  if (hotelRequest === 'Отель отменён') return <section className="card housing-none housing-cancelled"><IconBox blue><AssetIcon file="b612e.svg" /></IconBox><span>Вы отменили отель<Caption>Статус заявки скоро изменится</Caption></span><Info className="housing-status-info" size={24} aria-label="Информация о статусе" /></section>;
  return <button className="card housing-none" onClick={() => go('hotels')}><IconBox blue><AssetIcon file="b612e.svg" /></IconBox><span>Жилье не потребуется</span><AssetIcon file="91750.svg" /></button>;
}

export function Sheet({ children, className = '', onClose, label = 'Параметры поездки', hideGrabber = false }: { children: React.ReactNode; className?: string; onClose?: () => void; label?: string; hideGrabber?: boolean }) {
  const overlay = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const siblings = Array.from(overlay.current?.parentElement?.children ?? []).filter(item => item !== overlay.current) as HTMLElement[];
    siblings.forEach(item => { item.inert = true; });
    overlay.current?.querySelector<HTMLElement>('.sheet button')?.focus({ preventScroll: true });
    return () => { siblings.forEach(item => { item.inert = false; }); if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  }, []);
  return <div ref={overlay} className="overlay" onKeyDown={event => {
    if (event.key === 'Escape') onClose?.();
    if (event.key === 'Tab') {
      const buttons = Array.from(overlay.current?.querySelectorAll<HTMLElement>('.sheet button:not(:disabled), .sheet input, .sheet textarea, .sheet a[href], .sheet [tabindex="0"]') ?? []);
      const first = buttons[0], last = buttons.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus({preventScroll:true}); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus({preventScroll:true}); }
    }
  }}><button className="overlay-dismiss" tabIndex={-1} aria-label="Закрыть окно" onClick={onClose} /><div className={`sheet ${className}`} role="dialog" aria-label={label} aria-modal="true">{!hideGrabber && <button className="grabber" aria-label="Закрыть окно" onClick={onClose} />}{children}</div></div>;
}

function HomeScreen({ go }: { go: (s: Screen) => void }) {
  const { currentTripCard, resume, openSavedTrip } = useFlow();
  return (
    <div className="screen home-screen">
      <StatusBar light={false} home />
      <div className="home-scroll">
      <div className="hero">
        <img src={`${A}5871f.png`} />
        <div className="hero-copy"><h1>По коням, коллеги</h1><Paragraph>Собрали полезное для рабочих поездок</Paragraph></div>
        <PrimaryButton onClick={() => go('newTrip')}>Оформить командировку</PrimaryButton>
      </div>
      <main className="home-main">
        <div className="home-grid">
          <article><button className="home-tile-link" aria-label="Командировки на согласовании" onClick={()=>go('pendingTrips')}/><b>Командировки<br />на согласовании</b><img src={`${A}8de0f.png`} alt="" /></article>
          <article><button className="home-tile-link" aria-label="Документы и отчеты" onClick={()=>go('documentHub')}/><b>Документы<br />и отчеты</b><img src={`${A}652c5.png`} alt="" /></article>
          <em className="home-new-badge">2 новых</em>
        </div>
        <div className="home-services">
          {[["ffac3.png","Бонусы"],["92fac.png","Трансфер"],["22837.png","Страховка"],["9df67.png","Виза"]].map(([img,label]) => <span key={label}><i><img src={A+img} /></i><Caption>{label}</Caption></span>)}
        </div>
        <section className="home-trips"><h2>Мои поездки</h2><div className="home-journeys">
          {currentTripCard&&<TripCard compact trip={currentTripCard} onOpen={resume}/>}
          {tripCards.filter(trip=>trip.id!=='kazan-ready').map(trip=><TripCard key={trip.id} compact trip={trip} onOpen={()=>openSavedTrip(trip)}/>)}
        </div></section>
      </main>
      </div>
      <BottomNav home />
    </div>
  );
}

function NewTrip({ go }: { go: (s: Screen) => void }) {
  const { demo, options: initialOptions, createTrip, setup, setSetup, setupOnly, setupAutoplay } = useFlow();
  const [options, setOptions] = useState(initialOptions);
  return (
    <div className="screen home-screen blurred-home">
      <HomeScreen go={go} />
      <Sheet className="trip-form" onClose={() => go('home')}>
        <h2>Новая командировка</h2>
        <Paragraph className="city-note">Город выезда <a>Москва</a> <AssetIcon file="8e43b.svg" /></Paragraph>
        <TripSetup autoplay={setupAutoplay} value={setup} onChange={setSetup} interactive={setupOnly || !demo}>
        <label>Подобрать билеты <Switch label="Подобрать билеты" checked={options.tickets} onChange={tickets => setOptions({ ...options, tickets })} /></label>
        <label>Подобрать проживание <Switch label="Подобрать проживание" checked={options.housing} onChange={housing => setOptions({ ...options, housing })} /></label>
        <PrimaryButton onClick={() => createTrip(options)}>Создать</PrimaryButton>
        <Caption className="draft-note">Сохраним поездку в черновиках</Caption>
        </TripSetup>
      </Sheet>
    </div>
  );
}

function TicketsOnly({ go }: { go: (s: Screen) => void }) {
  const { options, setHousing } = useFlow();
  return (
    <div className="screen home-screen blurred-home"><HomeScreen go={go} />
      <Sheet className="confirm-sheet" onClose={() => go('newTrip')}>
        <h2>{options.tickets ? 'Оформить только билеты?' : 'Без билетов и проживания?'}</h2>
        {options.tickets ? <Paragraph>Жилье можно не выбирать, если вам уже есть<br />где остановиться, это не отменит суточные</Paragraph> : <Paragraph>Создадим заявку без билетов и проживания, при желании их можно будет добавить позже</Paragraph>}
        <PrimaryButton onClick={() => { setHousing('declined'); go(confirmNoHousing(options)); }}>{options.tickets ? 'Да, жилье не потребуется' : 'Поеду своим ходом'}</PrimaryButton>
        <button className="link-btn" onClick={() => go('newTrip')}>Назад</button>
      </Sheet>
    </div>
  );
}

function TicketsScreen({ go }: { go: (s: Screen) => void }) {
  const { ticketSearchReturn, options } = useFlow();
  return (
    <div className="screen scroll-screen">
      <StatusBar /><TripSearchHeader onBack={() => go(ticketSearchReturn)} />
      <main className="screen-content">
        <TicketRecommendations />
        {options.housing && <HotelRecommendations />}
        <Allowance />
        <OptionalList hideTickets onHotel={() => go('hotels')} />
      </main>
      <BottomNav />
    </div>
  );
}

function TicketDetails({ go }: { go: (s: Screen) => void }) {
  const { baggage, setBaggage, ticketDetailsReturn, confirmTickets } = useFlow();
  return (
    <div className="screen ticket-details-screen">
      <StatusBar /><BackHeader title="Детали перелета" onBack={() => go(ticketDetailsReturn)} />
      <main className="details-content">
        <h3>Вы выбрали билеты</h3><TicketCard bundle detail />
        <label className="bag-row"><span>Дополнительный багаж<Caption>Можно добавить к билетам</Caption></span><Switch label="Дополнительный багаж" checked={baggage} onChange={setBaggage} /></label>
        <PrimaryButton onClick={confirmTickets}>Подтвердить выбор</PrimaryButton>
      </main>
    </div>
  );
}

function TicketsUnavailable({ go }: { go: (s: Screen) => void }) {
  const { ticketIndex, setTicketIndex } = useFlow();
  return <div className="screen"><TicketDetails go={go}/><Sheet className="main-unavailable-modal" label="Билеты больше недоступны" onClose={()=>go('tickets')}>
    <div className="main-unavailable-sheet"><div><h2>Билеты больше недоступны</h2><Paragraph>Возможно, билеты раскуплены или изменилось расписание. Выберите другие билеты из списка</Paragraph></div>
    <section><div className="section-title"><h3>Подобрать новые билеты</h3><button className="link-btn" onClick={()=>go('flightsOutbound')}>Все рейсы</button></div>
    <div className="ticket-carousel">{ticketBundles.map((ticket,index)=>index!==ticketIndex&&<TicketCard key={ticket.label} bundle index={index} onClick={()=>{setTicketIndex(index);go('ticketDetails');}}/>)}</div></section>
    <button className="secondary" onClick={()=>go('tickets')}>Подобрать позже</button></div>
  </Sheet></div>;
}

function TripScreen({ go }: { go: (s: Screen) => void }) {
  const { options } = useFlow();
  return (
    <div className="screen scroll-screen">
      <StatusBar /><TripSearchHeader onBack={() => go('newTrip')} />
      <main className="screen-content"><FlightsCard />{options.housing && <HotelRecommendations />}<Allowance /><OptionalList hideHousing={options.housing} onHotel={() => go('hotels')} /></main>
      <div className="sticky-action"><PrimaryButton onClick={() => go('housingReminder')}>Оформить</PrimaryButton></div>
    </div>
  );
}

function HousingReminder({ go }: { go: (s: Screen) => void }) {
  const { setHousing } = useFlow();
  return (
    <div className="screen dimmed"><TripScreen go={go} />
      <Sheet className="confirm-sheet reminder" onClose={() => go('trip')}>
        <h2>Жилье можно выбрать позже</h2><Paragraph>Сохраним билеты в черновике. Когда решите вопрос с жильем — сможете отправить заявку</Paragraph>
        <PrimaryButton onClick={() => go('trip')}>Сохранить черновик</PrimaryButton>
        <button className="link-btn" onClick={() => { setHousing('declined'); go('withoutHotel'); }}>Жилье уже есть</button>
      </Sheet>
    </div>
  );
}

function WithoutHotel({ go }: { go: (s: Screen) => void }) {
  const { options } = useFlow();
  return (
    <div className="screen scroll-screen"><StatusBar /><TripSearchHeader onBack={() => go('newTrip')} />
      <main className="screen-content">{!options.tickets ? <Allowance /> : <><FlightsCard /><Allowance /></>}
        <OptionalList onHotel={() => go('hotels')} />
      </main><div className="sticky-action"><PrimaryButton onClick={() => go('reviewNoHotel')}>Оформить</PrimaryButton></div>
    </div>
  );
}

function Review({ go, hotel = 'none' }: { go: (s: Screen) => void; hotel?: 'none'|'standard'|'lux' }) {
  const { options } = useFlow();
  const withoutServices = hotel === 'none' && !options.tickets;
  return (
    <div className={`screen review-screen ${hotel === 'lux' ? 'review-lux' : ''} ${withoutServices ? 'review-without-services' : ''}`}><StatusBar />{hotel === 'lux' ? <TripSearchHeader onBack={() => go('justify')} /> : <BackHeader onBack={() => go(hotel === 'none' ? 'withoutHotel' : 'hotel')} onDocuments={hotel === 'none' && !withoutServices ? () => go('documents') : undefined} />}
      <main>{hotel !== 'lux' && <h1>{hotel === 'none' ? 'Проверьте поездку' : 'Вы добавили отель'}</h1>}
        {withoutServices ? <><div className="review-services-summary"><FlightsCard /><HousingNone /><Allowance /></div><OptionalList hideTickets hideHousing /></> : <><FlightsCard />
          {hotel === 'none' ? <><HousingNone /><Allowance /></> : <><HotelSummary room={hotel} /><Allowance />{hotel === 'lux' && <OptionalList hideHousing />}</>}
        </>}
      </main>
      <div className="sticky-action"><PrimaryButton onClick={() => go(hotel === 'none' ? 'sentNoHotel' : hotel === 'standard' ? 'sentStandard' : 'sentLux')}>Отправить на согласование</PrimaryButton></div>
    </div>
  );
}

export function HotelSummaryCard({name,dates,nights,roomTitle,image,children}:{name:React.ReactNode;dates:string;nights:React.ReactNode;roomTitle:React.ReactNode;image:string;children?:React.ReactNode}) {
 return <section className="card hotel-summary"><div className="section-title"><h3>Проживание</h3><AssetIcon file="78769.svg"/></div><div className="hotel-meta"><span>{name}</span><span>{dates}<Caption>{nights}</Caption></span></div><div className="room-title">{roomTitle}</div>{children}<img src={A+image} alt="Номер отеля"/></section>;
}

function HotelSummary({ room }: { room: 'standard' | 'lux' }) {
  const lux = room === 'lux';
  const { roomId, submitted, setup } = useFlow();
  const selectedRoom = getRoom(roomId);
  const [details, setDetails] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  return (
    <><HotelSummaryCard name={<><button className="hotel-details-link" onClick={() => setDetails(true)}>Black Swan Hotel</button><button className="hotel-details-link action hotel-map-link" onClick={() => setMapOpen(true)}>На карте<Map size={16} aria-hidden="true" /></button></>} dates={rangeLabel(setup)} nights={`${Math.round((new Date(setup.end).getTime()-new Date(setup.start).getTime())/86400000)} ночи`} roomTitle={<><b>{selectedRoom.title}</b><button className="room-details-edit" aria-label="Действия с бронированием номера" onClick={() => setDetails(true)}><AssetIcon file="91750.svg" /></button></>} image={selectedRoom.image}>
      {lux && <span className="chip alert">{!submitted && <AssetIcon file="74fac.svg" />}{submitted ? 'На согласовании' : 'Требует согласования'}</span>}
    </HotelSummaryCard>
      {details && <AccommodationDetails onClose={() => setDetails(false)} />}
      {mapOpen && createPortal(<Sheet className="hotel-map-sheet" label="Отель на карте" onClose={() => setMapOpen(false)}><h2>Black Swan Hotel</h2><Paragraph>Большая Красная улица, д. 4, к. 2, Казань</Paragraph><img src={A+'31a8d.png'} alt="Расположение Black Swan Hotel и офиса на карте" /><button className="link-btn" onClick={() => setMapOpen(false)}>Закрыть</button></Sheet>, document.querySelector('.app-shell')!)}
    </>
  );
}

function AccommodationDetails({ onClose }: { onClose: () => void }) {
  const { roomId, submitted, cancelAccommodation } = useFlow();
  const [confirm,setConfirm] = useState(false);
  const room=getRoom(roomId);
  return createPortal(<Sheet className="accommodation-sheet" label="Детали проживания" hideGrabber onClose={onClose}>
    <img className="accommodation-cover" src={A+'52fe1.png'} alt="Фасад Black Swan Hotel" />
    <div className="accommodation-section"><div className="accommodation-heading"><h2>Проживание в отеле<br/>Black Swan Hotel</h2><button aria-label="Закрыть детали проживания" onClick={onClose}><AssetIcon file="2b975.svg" /></button></div><span className={`status-chip ${submitted?'':'is-draft'}`}>{submitted?'На согласовании':'Черновик'}</span><div className="accommodation-info"><Paragraph>Большая Красная улица, д. 4, к. 2, Казань, Россия</Paragraph><span>15 — 17 декабря<Caption>2 ночи</Caption></span></div></div>
    <div className="accommodation-widgets"><button type="button" aria-disabled="true"><AssetIcon file="4ae41.svg" />Изменить<br/>бронирование</button><button type="button" aria-disabled="true"><AssetIcon file="06ce0.svg" />Поделиться</button><button className="negative" onClick={()=>setConfirm(true)}><AssetIcon file="576fc.svg" />Отменить бронирование</button></div>
    <div className="accommodation-section accommodation-room"><div className="room-title"><b>{room.title}</b></div><img src={A+room.image} alt={room.title}/></div><div className="accommodation-section"><h3>Об отеле</h3><Paragraph>Black Swan Hotel в центре Казани. До офиса — 400 м, рядом галерея искусств.</Paragraph></div>
    {confirm && <Sheet className="accommodation-confirm" label="Подтверждение отмены" onClose={()=>setConfirm(false)}><h2>Точно отменить бронирование?</h2><Paragraph>Вы можете добавить проживание позже</Paragraph><PrimaryButton className="cancel-hotel" onClick={()=>{onClose();cancelAccommodation();}}>Да, отменить</PrimaryButton><button className="link-btn" onClick={()=>setConfirm(false)}>Не отменять</button></Sheet>}
  </Sheet>, document.querySelector('.app-shell')!);
}

function Sent({ go, hotel = 'none' }: { go: (s: Screen) => void; hotel?: 'none'|'standard'|'lux' }) {
  const { notify, setNotify, options } = useFlow();
  return <div className="screen sent-screen"><StatusBar/>
    <div className="sent-actions"><button className="close" onClick={()=>go('submittedTrip')}>Закрыть</button></div>
    <ApprovalResult title="Заявка отправлена" tickets={options.tickets} housing={hotel!=='none'} onManager={()=>go('changeRequest')} notify={notify} setNotify={setNotify}/>
    <div className="sticky-action"><PrimaryButton onClick={()=>go('submittedTrip')}>К заявке</PrimaryButton></div>
  </div>;
}


const hotelFilterLabels = ['Лучшее', 'Ближе к офису', 'Ранний заезд', 'Завтрак', 'Оценка гостей • 8', 'Коворкинг'];
function Hotels({ go, selected, setSelected }: { go: (s: Screen) => void; selected: boolean[]; setSelected: (v: boolean[]) => void }) {
  const {demo,hotelRefreshed,refreshHotels}=useFlow();
  const searchExpired=useSearchFreshness();
  useEffect(()=>{if(searchExpired)setStale(true);},[searchExpired]);
  const [stale,setStale]=useState(false),[refreshing,setRefreshing]=useState(false);
  const refreshTimer=useRef<number|undefined>(undefined);
  useEffect(()=>{if(hotelRefreshed||demo)return;const timer=window.setTimeout(()=>setStale(true),10*60*1000);return()=>window.clearTimeout(timer);},[demo,hotelRefreshed]);
  useEffect(()=>()=>window.clearTimeout(refreshTimer.current),[]);
  const refresh=()=>{if(refreshing)return;setRefreshing(true);refreshTimer.current=window.setTimeout(()=>{refreshSearch();refreshHotels();setStale(false);setRefreshing(false);mapScroll.current?.scrollTo({top:227,behavior:'smooth'});},800);};
  const [filtersOpen, setFiltersOpen] = useState(false);
  const mapScroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = mapScroll.current;
    if (!element) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const read = () => Math.min(1, Math.max(0, element.scrollTop / 227));
    let current = read(), target = current, frame = 0, previous = 0;
    const paint = () => element.style.setProperty('--map-progress', String(current));
    const tick = (time: number) => {
      const elapsed = previous ? Math.min(64, time - previous) : 16;
      previous = time;
      current += (target - current) * (1 - Math.exp(-elapsed / 85));
      if (Math.abs(target - current) < .0001) current = target;
      paint();
      if (current !== target) frame = requestAnimationFrame(tick);
      else { frame = 0; previous = 0; }
    };
    const scroll = () => {
      target = read();
      if (reduced.matches) { cancelAnimationFrame(frame); frame = 0; previous = 0; current = target; paint(); }
      else if (!frame) frame = requestAnimationFrame(tick);
    };
    paint();
    element.addEventListener('scroll', scroll, { passive: true });
    return () => { element.removeEventListener('scroll', scroll); cancelAnimationFrame(frame); };
  }, []);
  const toggle = (index: number) => setSelected(selected.map((value, i) => i === index ? !value : value));
  return <div className="screen hotels-screen"><div className="hotel-top-panel"><StatusBar />
    <TripSearchHeader hotels onBack={() => go('trip')} />
    <div className="filters" aria-label="Фильтры отелей"><button aria-label="Все фильтры" onClick={() => setFiltersOpen(true)}><span className="hotel-filter-icon"><AssetIcon file="b0589.png" /></span></button>{hotelFilterLabels.map((label, index) => <button key={label} aria-pressed={selected[index]} onClick={() => toggle(index)}>{label}{index === 0 && <AssetIcon file="feaa1.svg" />}</button>)}</div></div>
    <div ref={mapScroll} className="hotel-browser-scroll" data-scroll="hotel-list" data-local-edge="true"><div className="map"><img src={A+'d4240.png'} alt="Карта отелей Казани" /><span><AssetIcon file="8b178.svg" /> На карте</span></div>
    <main className="hotel-list">
      

      {!hotelRefreshed && <HotelCard image="b8038.png" title="Апартаменты на Гашека" />}
      <HotelCard image="dd547.png" title="Black Swan Hotel" label="Рекомендуем" remaining={hotelRefreshed} rating="8,4" distance="400 м" stars={4} onClick={() => go('hotel')} />
      <HotelCard image="e624b.png" title="Tatar Inn Kazan Hotel" rating="8,4" distance="400 м" stars={5} />
    </main></div>
    {stale && <div className="hotel-stale-screen" role="dialog" aria-modal="true" aria-label="Результаты поиска могли устареть"><StatusBar/><TripSearchHeader hotels onBack={()=>go('trip')}/><div className="stale-art"><img src={A+'hotel-search-stale.png'} alt=""/></div><div className="hotel-stale-copy"><h2>Результаты поиска могли устареть</h2><p>Обновите поиск отелей, чтобы увидеть актуальные предложения</p><PrimaryButton disabled={refreshing} onClick={refresh}>{refreshing?'Обновляем отели':'Обновить поиск'}</PrimaryButton></div></div>}
    {refreshing && <ScreenLoader label="Обновляем отели"/>}
    {filtersOpen && <Sheet label="Фильтры отелей" className="hotel-filter-sheet" onClose={() => setFiltersOpen(false)}><h2>Фильтры отелей</h2>{hotelFilterLabels.map((label, index) => <div className="hotel-filter-row" key={label}><span>{label}</span><Switch label={label} checked={selected[index]} onChange={() => toggle(index)} /></div>)}<PrimaryButton onClick={() => setFiltersOpen(false)}>Готово</PrimaryButton></Sheet>}
  </div>;
}

function HotelRecommendations() {
 const {go}=useFlow();return <section className="card hotel-recommendations"><div className="section-title"><h3>Подобрать отель</h3><button onClick={()=>go('hotels')}>Все отели</button></div><div className="hotel-recommendation-scroll"><HotelCard image="b8038.png" title="Апартаменты на Гашека" onClick={()=>go('hotels')}/><HotelCard image="dd547.png" title="Black Swan Hotel" rating="8,4" distance="400 м" stars={4} onClick={()=>go('hotels')}/><HotelCard image="e624b.png" title="Tatar Inn Kazan Hotel" rating="8,4" distance="400 м" stars={5} onClick={()=>go('hotels')}/></div></section>;
}

function HotelCard({ image, title, label, remaining=false, onClick, rating = '8,7', distance = '600 м', stars }: { image: string; title: string; label?: string; remaining?:boolean; onClick?: () => void; rating?: string; distance?: string; stars?: number }) {
  const Tag = onClick ? 'button' : 'article';
  return <Tag className="hotel-card" onClick={onClick}>{label && <span>{label}</span>}{remaining && <span className="hotel-remaining">Осталось 4 номера</span>}<AssetIcon file="2d583.svg" /><img src={A+image} alt={title} /><div><div className="hotel-card-title"><h2>{title}</h2>{stars && <span className="hotel-stars">{stars}<img src={A+'86678.png'} alt="звёзд" /></span>}</div><div className="hotel-card-rating"><b>{rating}</b><span>Завтрак · {distance} до офиса</span></div></div></Tag>;
}

function Hotel({ go }: { go: (s: Screen) => void }) {
  const { selectRoom } = useFlow();
  return <div className="screen hotel-detail"><div className="hotel-cover"><img src={A+'375d5.png'} /><StatusBar /><button onClick={() => go('hotels')}>Закрыть</button><div className="cover-actions"><IconBox><AssetIcon file="c6fca.svg" /></IconBox><IconBox><AssetIcon file="2d583.svg" /></IconBox></div><div className="dots"><AssetIcon file="a4434.svg" /></div></div>
    <main><div className="hotel-title"><h1>Black Swan Hotel</h1><span>4 ★</span></div><div className="tags"><span>Центр города</span><span>Ближе к офису</span><span>Парковка</span></div>
      <section className="card location"><h3>Расположение</h3><Paragraph>Большая Красная улица, д. 4, к. 2, Казань, Россия</Paragraph><img src={A+'31a8d.png'} /><ul><li><AssetIcon file="fbebe.svg" />Центр города <Caption>1,2 км</Caption></li><li><AssetIcon file="44221.svg" />Близко к офису <Caption>400 м</Caption></li><li><AssetIcon file="44221.svg" />Рядом галерея искусств <Caption>280 м</Caption></li></ul></section>
      <section className="card rooms"><h3>Выберите номер</h3><div className="room-scroll">{rooms.map(room => <Room key={room.id} image={room.image} title={room.title} subtitle={room.subtitle} onClick={() => selectRoom(room.id)} />)}</div></section>
    </main>
  </div>;
}

function Room({ image, title, subtitle, onClick }: { image: string; title: string; subtitle: string; onClick: () => void }) {
  return <button onClick={onClick}><span className="room-photo"><img src={A+image} alt="" /></span><b>{title}</b><Caption>{subtitle}</Caption></button>;
}

function OverLimit({ go }: { go: (s: Screen) => void }) {
  const { selectRoom } = useFlow();
  return <div className="screen dimmed hotel-background"><Hotel go={go} />
    <Sheet className="over-sheet" onClose={() => go('hotel')}><div className="sheet-title"><h2>Нужно обоснование</h2><a>Условия</a></div><Paragraph>Выберите номер из предложенных или отправьте этот вариант для согласования</Paragraph><h3>Другие номера</h3><div className="other-rooms">{rooms.filter(room => room.policy === 'within').map(room => <Room key={room.id} image={room.image} title={room.title} subtitle={room.subtitle} onClick={() => selectRoom(room.id)} />)}</div><PrimaryButton onClick={() => go('justify')}>Оставить и обосновать</PrimaryButton><button className="link-btn" onClick={() => go('hotel')}>Выбрать другой номер</button></Sheet>
  </div>;
}

function Justify({ go }: { go: (s: Screen) => void }) {
  const { comment, setComment } = useFlow();
  return <div className="screen justify-screen"><StatusBar /><div className="justify-backdrop" /><div className="justify-panel"><div className="justify-header"><button onClick={() => go('overLimit')}>Закрыть</button><b>Обоснование</b><span /></div>
    <main><h1>Почему этот номер?</h1><Paragraph>Обоснование поможет руководителю<br/>принять решение о превышении</Paragraph><img className="lux-image" src={A+'d0505.png'} /><h3>Люкс • 56 м²</h3><Caption>Улучшенный, вид на город</Caption><label className="comment"><Caption>Комментарий в свое оправдание</Caption><textarea value={comment} onChange={e => setComment(e.target.value)} aria-label="Комментарий в свое оправдание" placeholder="Расскажите, почему нужен этот номер" /><AssetIcon file="41e39.svg" /></label></main>
    <div className="sticky-action"><PrimaryButton disabled={!comment.trim()} onClick={() => go('reviewLux')}>Сохранить и продолжить</PrimaryButton></div>
  </div></div>;
}

const authoredComment = 'Вы не одобрите, но я просто хочу в этот роскошный номер с видом на Казань, порадуйте дизайнера, сколько можно только и делать, что батрачить';
function restoreAuthoredComment(value: string) {
  const testComments = ['', 'Номер рядом с местом встречи.', 'Номер рядом с местом проведения встречи.', 'Номер нужен для встречи с коллегами.', 'Вы не одобрите, но я просто хочу в этот роскошный номер с видом на Казань, порадуйте дизайнера, сколько можно т...'];
  return testComments.includes(value) ? authoredComment : value;
}

const isolatedPreview = new URLSearchParams(window.location.search).has('qa');
function readDraft(demo = false) {
  if (demo || isolatedPreview) return null;
  try {
    const value = JSON.parse(localStorage.getItem('rabotyagi-draft') || 'null');
    if (value && typeof value.options?.tickets === 'boolean' && typeof value.options?.housing === 'boolean' && rooms.some(room => room.id === value.roomId)) return value;
  } catch { /* Storage is optional for the local prototype. */ }
  return null;
}

export function App() {
  const [demo, setDemo] = useState(true);
  const [run, setRun] = useState(0);
  return <><SiteNavigation/><div className="primary-demo" id="main-scenario"><TripApp key={String(demo) + run} demo={demo} onExit={() => setDemo(false)} onReplay={() => setRun(value => value + 1)} onStart={() => setDemo(true)} /></div><header className="what-if-heading" id="what-if-section"><h2>ЧТО, ЕСЛИ?</h2></header><ScenarioGallery three id="change-scenarios"><StaleSearchDemo /><MeetingChangeDemo /><BookingRecovery chrome={<StatusBar />} /></ScenarioGallery><ScenarioGallery id="trip-details-scenarios"><TripSetupDemo /><ReadyDocumentsDemo chrome={<StatusBar />} /></ScenarioGallery></>;
}

function SubmittedTrip({ go }: { go: (s: Screen) => void }) {
  const { housing } = useFlow();
  return <div className="screen scroll-screen submitted-trip"><StatusBar /><TripSearchHeader onBack={() => go('home')} />
    <main className="screen-content"><FlightsCard />{housing === 'lux' || housing === 'standard' ? <HotelSummary room={housing} /> : <HousingNone />}
      <Allowance /></main>
  </div>;
}

export function TripApp({ demo, onExit, onReplay, onStart, setupOnly = false, setupAutoplay = false, changeScenario = false, changeAutoplay = false, searchPair }: { setupAutoplay?:boolean; changeAutoplay?:boolean; searchPair?:ManualPair; changeScenario?:boolean; setupOnly?: boolean; demo: boolean; onExit: () => void; onReplay: () => void; onStart: () => void }) {
  const [hotelRefreshed,setHotelRefreshed] = useState(false);
  const [archive,setArchive]=useState(false);
  const [savedTrip,setSavedTrip]=useState(tripCards[1]);
  const [savedTripReturn,setSavedTripReturn]=useState<Screen>('trips');
  const [changeRequest,setChangeRequest] = useState<import('./manualFlights').ManualFlight|null>(null);
  const [hotelFilters, setHotelFilters] = useState([true, true, true, false, false, false]);
  const [saved] = useState(() => readDraft(demo || setupOnly || !!searchPair));
  const [setup, setSetup] = useState<TripSetupValue>(setupOnly ? emptySetup : {city:'Казань',start:'2026-12-15',end:'2026-12-17',time:'10:30'});
  const [hasTrip, setHasTrip] = useState(!!searchPair || (saved?.hasTrip ?? Boolean(saved)));
  const [submitted, setSubmitted] = useState(changeScenario || saved?.status === 'sent');
  const [hotelRequest,setHotelRequest] = useState<string>(saved?.hotelRequest ?? '');
  const [hotelSearchSaved, setHotelSearchSaved] = useState(saved?.hotelSearchSaved === true);
  const [availabilityChecked, setAvailabilityChecked] = useState(false);
  const [ticketsConfirmed, setTicketsConfirmed] = useState(changeScenario || saved?.ticketsConfirmed === true);
  const [documentsHintPending, setDocumentsHintPending] = useState(saved?.documentsHintPending === true);
  const validScreens: Screen[] = ['documentHub','submittedTrip','documents','flightDocuments','home','newTrip','ticketsOnly','tickets','ticketDetails','flightsOutbound','flightsReturn','trip','housingReminder','withoutHotel','reviewNoHotel','sentNoHotel','hotels','hotel','reviewStandard','sentStandard','overLimit','justify','reviewLux','sentLux'];
  // Every new viewing session starts on the home screen, including local preview URLs.
  const [screen, setScreen] = useState<Screen>(changeScenario?'sentLux':searchPair?'ticketDetails':setupOnly&&setupAutoplay?'newTrip':'home');
  const [documentsReturn, setDocumentsReturn] = useState<Screen>(validScreens.includes(saved?.documentsReturn) && saved.documentsReturn !== 'documents' ? saved.documentsReturn : 'trip');
  const [ticketSearchReturn, setTicketSearchReturn] = useState<Screen>(changeScenario?'sentLux':'home');
  const [flightSearchReturn, setFlightSearchReturn] = useState<Screen>('tickets');
  const [emptyTripFlightPicker, setEmptyTripFlightPicker] = useState(false);
  const [ticketDetailsReturn, setTicketDetailsReturn] = useState<Screen>(searchPair?'flightsReturn':'tickets');
  const [hotelReturn, setHotelReturn] = useState<Screen>(saved?.hotelReturn ?? 'trip');
  const [leaving, setLeaving] = useState(false);
  const pendingNavigation = useRef<number | null>(null);
  useEffect(() => () => { if (pendingNavigation.current !== null) window.clearTimeout(pendingNavigation.current); }, []);
  const [roomId, setRoomId] = useState<RoomId>(saved?.roomId ?? 'standard');
  const [ticketIndex, setTicketIndexState] = useState(saved?.ticketIndex >= 0 && saved?.ticketIndex < ticketBundles.length ? saved.ticketIndex : 0);
  const [manualPair, setManualPair] = useState<ManualPair | null>(searchPair ?? (validManualPair(saved?.manualPair) ? saved.manualPair : null));
  const [flightReasons, setFlightReasons] = useState<Record<string,string>>(saved?.manualPair?.justifications ?? {});
  const [editingDirection, setEditingDirection] = useState<'outbound'|'return'|null>(null);
  const [pendingManualPair, setPendingManualPair] = useState<ManualPair | null>(searchPair ?? null);
  const [outboundId, setOutboundId] = useState<string>(searchPair?.outboundId ?? (validManualPair(saved?.manualPair) ? saved.manualPair.outboundId : outboundFlights[0].id));
  const setTicketIndex = (index: number) => { setTicketIndexState(index); setPendingManualPair(null); };
  const withDates = (ticket: typeof ticketBundles[number]) => ({ ...ticket, flights: ticket.flights.map((flight,index) => ({...flight,date:dateLabel(index ? setup.end : setup.start) || flight.date})) });
  const selectedTicket = withDates(manualPair ? manualBundle(manualPair) : ticketBundles[ticketIndex]);
  const detailTicket = withDates(pendingManualPair ? manualBundle(pendingManualPair) : ticketBundles[ticketIndex]);
  const [toast, setToast] = useState('');
  const dismissToast = useCallback(() => setToast(''), []);
  const [options, setOptions] = useState<TripOptions>(saved?.options ?? { tickets: true, housing: !searchPair });
  const [housing, setHousing] = useState<Housing>(['pending','declined','standard','lux'].includes(saved?.housing) ? saved.housing : changeScenario?'standard':'pending');
  const [baggage, setBaggage] = useState(saved?.baggage ?? true);
  const [notify, setNotify] = useState(saved?.notify ?? true);
  const [comment, setComment] = useState<string>(() => demo ? '' : restoreAuthoredComment(typeof saved?.comment === 'string' ? saved.comment : ''));
  useEffect(() => { if (!demo) setComment(restoreAuthoredComment); }, [demo]);
  const navigate = (next: Screen) => {
    if(next==='trips' && screen==='home')setArchive(false);
    if(next === 'ticketDetails' && ['flightsOutbound','flightsReturn'].includes(screen) && isSearchStale()) return;
    if (next.startsWith('sent')) setSubmitted(true);

    if (next === 'flightsOutbound' && !['flightsReturn','ticketDetails'].includes(screen)) { setFlightSearchReturn(screen); setEmptyTripFlightPicker(screen === 'documents' || (!options.tickets && !options.housing)); }
    if (next === 'ticketDetails' && !editingDirection) setTicketDetailsReturn(['tickets','flightsOutbound','flightsReturn'].includes(screen) ? screen : 'tickets');
    if (next === 'ticketDetails' && screen !== 'tickets' && screen !== 'flightsReturn' && screen !== 'flightsOutbound') { setPendingManualPair(manualPair); if (manualPair) setOutboundId(manualPair.outboundId); }
    if (next === 'documents' || next === 'newTrip') setDocumentsHintPending(false);
    if (next === 'flightDocuments' || (next === 'documents' && !['tickets','hotels','flightsOutbound','flightsReturn'].includes(screen))) setDocumentsReturn(screen);
    if (next === 'hotels' && screen !== 'hotel') setHotelReturn(screen);
    if (next === 'trip' && screen === 'hotels') next = hotelReturn;
    if (next.startsWith('sent') && options.tickets && !ticketsConfirmed) { setSubmitted(false); setScreen('tickets'); return; }
    if (next === 'reviewStandard') setHousing('standard');
    if (next === 'reviewLux') { setHousing('lux'); setRoomId('lux'); }
    // Destination screens already show the new selection, saved comment or status.
    setToast('');
    setScreen(next);
  };
  const go = (next: Screen) => {
    if (searchPair && next === 'housingReminder') next = 'sentNoHotel';
    if (setupOnly && !['home','newTrip'].includes(next)) return;
    if (pendingNavigation.current !== null || next === screen) return;
    if ((['newTrip','ticketsOnly','housingReminder','overLimit','justify','ticketsUnavailable'].includes(screen) || (screen === 'hotel' && next === 'hotels')) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLeaving(true);
      pendingNavigation.current = window.setTimeout(() => { pendingNavigation.current = null; setLeaving(false); navigate(next); }, !setupOnly && !changeScenario && !searchPair ? 520 : 180);
    } else navigate(next);
  };
  const selectRoom = (id: RoomId) => {
    if (pendingNavigation.current !== null) return;
    const room = getRoom(id);
    if (room.policy === 'within') { setRoomId(id); setHousing('standard'); setHotelRequest(''); }
    go(room.policy === 'exception' ? 'overLimit' : 'reviewStandard');
  };
  useEffect(() => {
    if (isolatedPreview || demo || setupOnly || changeScenario || searchPair) return;
    try { localStorage.setItem('rabotyagi-draft', JSON.stringify({ changeRequest, hasTrip, hotelRequest, screen, documentsReturn, hotelReturn, documentsHintPending, ticketsConfirmed, hotelSearchSaved, options, housing, accommodation: housing === 'pending' ? { status: 'unresolved' } : housing === 'declined' ? { status: 'declined' } : { status: 'selected', hotelId: 'black-swan', roomId, policy: getRoom(roomId).policy }, roomId, ticketIndex, manualPair, baggage, notify, comment, status: submitted ? 'sent' : 'draft' })); } catch { /* Private mode can disable storage. */ }
  }, [changeRequest, hasTrip, hotelRequest, demo, submitted, options, housing, roomId, ticketIndex, manualPair, baggage, notify, comment, screen, hotelReturn, documentsReturn, documentsHintPending, ticketsConfirmed, hotelSearchSaved]);
  const cancelAccommodation = () => {
    setHousing('declined');
    setOptions(value => ({...value, housing:false}));
    setHotelRequest('Отель отменён');
    if (!submitted) go('withoutHotel');
    setToast('Отель отменён');
  };
  const createTrip = (nextOptions: TripOptions) => {
    if (setupOnly) return;
    setAvailabilityChecked(false);refreshSearch();setHotelRefreshed(false);setChangeRequest(null);setTicketSearchReturn('home'); setSubmitted(false); setHasTrip(true); setHotelRequest(''); setTicketsConfirmed(false);
    setOptions(nextOptions); setHousing('pending'); setRoomId('standard'); setTicketIndex(0); setManualPair(null); setOutboundId(outboundFlights[0].id);
    setBaggage(true); setNotify(true); setDocumentsHintPending(false);
    setHotelFilters([true,true,true,false,false,false]); setComment(demo ? '' : authoredComment);
    go(startTrip(nextOptions));
  };
  const resume = () => go(resumeTrip({submitted, tickets:options.tickets, ticketsConfirmed, housing}));
  const addTickets = () => { setTicketSearchReturn(screen); go(!options.tickets && !options.housing ? 'flightsOutbound' : 'tickets'); };
  const confirmTickets = () => { if (!setupOnly && !changeScenario && !searchPair && !availabilityChecked && !ticketsConfirmed) { setAvailabilityChecked(true); go('ticketsUnavailable'); return; } setOptions(value=>({...value,tickets:true})); setManualPair(pendingManualPair); setTicketsConfirmed(true); setDocumentsHintPending(true); go(afterTickets(housing)); };
  const editTicketDirection = (direction:'outbound'|'return') => {
    const pair = pendingManualPair ?? {outboundId:outboundFlights[0].id, returnId:returnFlights[0].id, outboundFlight:detailTicket.flights[0], returnFlight:detailTicket.flights[1]};
    setPendingManualPair(pair); setOutboundId(pair.outboundId); setEditingDirection(direction);
    go(direction==='outbound'?'flightsOutbound':'flightsReturn');
  };
  const flightPicker = (direction: 'outbound' | 'return') => <FlightPicker isolatedSearch={!!searchPair} direction={direction} outbound={editingDirection && pendingManualPair ? manualBundle(pendingManualPair).flights[0] : outboundFlights.find(f => f.id === outboundId)} chrome={<StatusBar />} renderSheet={(children,close)=><Sheet label="Обоснование выбора рейса" onClose={close}>{children}</Sheet>} showDirectionChips={emptyTripFlightPicker} recommendations={emptyTripFlightPicker && !editingDirection ? <section className="ticket-picker flight-recommendations"><div className="section-title"><h3>Рекомендуем туда — обратно</h3></div><div className="ticket-carousel" data-scroll="manual-recommendations" role="region" aria-label="Рекомендуемые билеты туда и обратно" tabIndex={0}>{ticketBundles.map((ticket,index)=><TicketCard key={ticket.label} bundle index={index} onClick={()=>{setTicketIndex(index);go('ticketDetails');}} />)}</div></section> : undefined} onBack={()=>{if(editingDirection){go('ticketDetails');setEditingDirection(null);}else go(direction === 'return' ? 'flightsOutbound' : flightSearchReturn);}} onChoose={(flight,reason)=>{
    const reasons = {...flightReasons};
    if (reason) reasons[flight.id] = reason;
    setFlightReasons(reasons);
    if(editingDirection && pendingManualPair) { setPendingManualPair({...pendingManualPair, [direction==='outbound'?'outboundId':'returnId']:flight.id, [direction==='outbound'?'outboundFlight':'returnFlight']:undefined, justifications:reasons}); go('ticketDetails'); setEditingDirection(null); return; }
    if(direction === 'outbound') { setOutboundId(flight.id); setPendingManualPair(null); go('flightsReturn'); }
    else { setManualPair({outboundId,returnId:flight.id,justifications:reasons}); setTicketsConfirmed(true); setOptions(v=>({...v,tickets:true})); go(afterTickets(housing)); }
  }} />;
  const currentTripCard:TripCardData|null=hasTrip?{...tripCards[0],id:'current',dates:rangeLabel(setup),status:submitted?'На согласовании':'Черновик',tone:submitted?'pending':'draft',service:undefined}:null;
  const openSavedTrip=(trip:TripCardData)=>{if(trip.id==='current'){resume();return;}setSavedTrip(trip);setSavedTripReturn(screen==='home'?'home':screen==='pendingTrips'?'pendingTrips':'trips');go('savedTrip');};
  const flow = { openSavedTrip,currentTripCard, demo, hotelRefreshed, refreshHotels:()=>setHotelRefreshed(true), setupOnly, setupAutoplay, setup, setSetup, editTicketDirection, addTickets, ticketSearchReturn, ticketDetailsReturn, selectedTicket, detailTicket, manualDetails:!!pendingManualPair, confirmTickets, hasTrip, resume, createTrip, ticketsConfirmed, hotelRequest, cancelAccommodation, submitted, hotelSearchSaved, setHotelSearchSaved, roomId, selectRoom, ticketIndex, setTicketIndex, options, setOptions, housing, setHousing, baggage, setBaggage, notify, setNotify, comment, setComment, go };
  const pages: Record<Screen, React.ReactNode> = {
    pendingTrips:<TripsList pendingOnly chrome={<StatusBar/>} nav={<BottomNav/>} archive={false} onArchive={setArchive} trips={[...(currentTripCard?[currentTripCard]:[]),...tripCards.filter(t=>t.status==='На согласовании')]} onOpen={openSavedTrip} onBack={()=>go('home')} onRepeat={()=>go('newTrip')}/>,
    trips:<TripsList chrome={<StatusBar/>} nav={<BottomNav/>} archive={archive} onArchive={setArchive} trips={[...(currentTripCard?[currentTripCard]:[]),...tripCards.filter(t=>t.id!=='kazan-ready')]} onOpen={openSavedTrip} onBack={()=>go('home')} onRepeat={()=>go('newTrip')}/>,
    savedTrip:<DemoTripDetails key={savedTrip.id} trip={savedTrip} chrome={<StatusBar/>} nav={<BottomNav/>} onBack={()=>go(savedTripReturn)}/>,
    changeRequest: <ChangeRequest autoplay={changeAutoplay} initialChange={changeRequest} navigation={<BottomNav chat/>} ticket={selectedTicket} hotel={housing==='standard'||housing==='lux'?<HotelSummary room={housing}/>:<HousingNone/>} allowance={<Allowance/>} onBack={()=>go('sentLux')} onSubmit={setChangeRequest} renderSheet={(children,close)=><Sheet label="Рейс недоступен" onClose={close}>{children}</Sheet>}/>,
    submittedTrip: <SubmittedTrip go={go} />,
    flightDocuments: <DocumentsScreen ticketsDeclined={hasTrip && !options.tickets} housingDeclined={housing === 'declined'} onOpenTrip={resume} onChooseTickets={() => go('flightsOutbound')} onChooseHousing={() => go('hotels')} manualPair={manualPair} ticketIndex={ticketIndex} ticketsAvailable={false} hotelCancelled={!!hotelRequest} housingSelected={housing === 'standard' || housing === 'lux'} submitted={submitted} directViewer onViewerClose={() => go(documentsReturn)} chrome={<><StatusBar /><BackHeader onBack={() => go(documentsReturn)} /></>} message={setToast} renderSheet={(children, close) => <Sheet className="document-viewer" label="Ваши авиабилеты" hideGrabber onClose={close}>{children}</Sheet>} />,
    documents: <DocumentsScreen ticketsDeclined={hasTrip && !options.tickets} housingDeclined={housing === 'declined'} onOpenTrip={resume} onChooseTickets={() => go('flightsOutbound')} onChooseHousing={() => go('hotels')} manualPair={manualPair} ticketIndex={ticketIndex} ticketsAvailable={false} hotelCancelled={!!hotelRequest} housingSelected={housing === 'standard' || housing === 'lux'} submitted={submitted} chrome={<><StatusBar /><BackHeader onBack={() => go(documentsReturn)} /></>} message={setToast} renderSheet={(children, close) => <Sheet className="document-viewer" label="Ваши авиабилеты" hideGrabber onClose={close}>{children}</Sheet>} />,
    documentHub: <DocumentHub chrome={<><StatusBar/><header className="topbar"><button aria-label="Назад" onClick={()=>go('home')}><AssetIcon file="document-hub/459f7.svg"/></button><b>Документы</b><span><AssetIcon file="document-hub/ded21.svg"/></span></header></>} navigation={<BottomNav documents/>} message={setToast} renderSheet={(children,close)=><Sheet label="Просмотр документа" onClose={close}>{children}</Sheet>}/>,
    home: <HomeScreen go={go} />,
    newTrip: <NewTrip go={go} />,
    ticketsOnly: <TicketsOnly go={go} />,
    tickets: <TicketsScreen go={go} />,
    flightsOutbound: flightPicker('outbound'),
    flightsReturn: flightPicker('return'),
    ticketDetails: <TicketDetails go={go} />,
    ticketsUnavailable: <TicketsUnavailable go={go} />,
    trip: <TripScreen go={go} />,
    housingReminder: <HousingReminder go={go} />,
    withoutHotel: <WithoutHotel go={go} />,
    reviewNoHotel: <Review go={go} />,
    sentNoHotel: <Sent go={go} />,
    hotels: <Hotels go={go} selected={hotelFilters} setSelected={setHotelFilters} />,
    hotel: <Hotel go={go} />,
    reviewStandard: <Review go={go} hotel="standard" />,
    sentStandard: <Sent go={go} hotel="standard" />,
    overLimit: <OverLimit go={go} />,
    justify: <Justify go={go} />,
    reviewLux: <Review go={go} hotel="lux" />,
    sentLux: <Sent go={go} hotel="lux" />,
  };
  if (setupOnly || changeScenario || searchPair) return <FlowContext.Provider value={flow}><div className={leaving?"setup-scene is-leaving":"setup-scene"}>{pages[screen]}</div></FlowContext.Provider>;
  return <FlowContext.Provider value={flow}><DeviceFrame><ScrollEffects screen={screen} leaving={leaving}>{pages[screen]}{documentsHintPending && options.tickets && ['trip','withoutHotel','reviewLux'].includes(screen) && <DocumentsHint onOpen={() => go('documents')} onDismiss={() => setDocumentsHintPending(false)} />}{toast && <Toast key={toast} message={toast} dismiss={dismissToast} />}</ScrollEffects></DeviceFrame>{demo ? <DemoPlayer screen={screen} setComment={setComment} comment={authoredComment} onExit={onExit} onReplay={onReplay} /> : <GuidePanel screen={screen} auto={false} onMode={value => { if (value) onStart(); }} />}</FlowContext.Provider>;
}
