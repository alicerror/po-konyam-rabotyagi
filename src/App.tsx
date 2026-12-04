import ufaTripPhoto from './trip-assets/ufa.png';
import petersburgTripPhoto from './trip-assets/petersburg.png';
import kazanTripPhoto from './trip-assets/kazan.png';
import { TrialBooking, TrialControls, SearchRefresh, isSearchStale } from './BookingTrial';
import { FlightPicker } from './FlightPicker';
import { manualBundle, validManualPair, outboundFlights, flightLimit, type ManualPair } from './manualFlights';
import { Info, Map } from 'lucide-react';
import { createPortal } from 'react-dom';
import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { afterTickets, resumeTrip, confirmNoHousing, startTrip, type Housing, type TripOptions } from './tripFlow';
import { Caption, Paragraph } from './Typography';
import { ScrollEffects, Toast } from './ScrollEffects';
import { rooms, getRoom, ticketBundles, flightDuration, type RoomId } from './tripData';
import { DynamicIsland } from './DynamicIsland';
import { DeviceFrame } from './DeviceFrame';
import { DocumentsScreen } from './DocumentsScreen';
import { DocumentsHint } from './DocumentsHint';
import { DemoPlayer, GuidePanel } from './DemoPlayer';
import './demo-player.css';
import './accommodation.css';


type Screen =
  | 'submittedTrip'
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
  addTickets: () => void; ticketSearchReturn: Screen; ticketDetailsReturn: Screen;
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

function StatusBar({ light = true }: { light?: boolean }) {
  return <div className={`statusbar system-statusbar ${light ? 'light-status' : 'dark-status'}`} aria-label="9:41, сотовая сеть, Wi-Fi, батарея заряжена">
    <b>9:41</b><div className="dynamic-island" />
    <div className="home-status-levels"><span className="cellular"><i /><i /><i /><i /></span><AssetIcon file="d5285.svg" /><AssetIcon file="7f1c1.svg" /></div>
  </div>;
}

function PrimaryButton({ children, onClick, className = '', disabled = false }: { children: React.ReactNode; onClick?: () => void; className?: string; disabled?: boolean }) {
  return <button className={`primary ${className}`} disabled={disabled} onClick={onClick}>{children}</button>;
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`switch ${checked ? 'on' : ''}`} onClick={() => onChange(!checked)}><i className="switch-track" aria-hidden="true"><i className="switch-thumb" /></i></button>;
}

function IconBox({ children, blue = false }: { children: React.ReactNode; blue?: boolean }) {
  return <span className={`iconbox ${blue ? 'blue' : ''}`}>{children}</span>;
}

function BottomNav({ home = false }: { home?: boolean }) {
  const { go } = useFlow();
  const items = [[home ? 'f2350.svg' : 'efd57.svg', 'Главная'], [home ? 'd4311.svg' : 'b7770.svg', 'Поездки'], ['53e45.svg', 'Документы'], ['22fa1.svg', 'Чат'], ['e043f.svg', 'Профиль']];
  return <nav className="bottom-nav home-nav" aria-label="Основная навигация">{items.map(([icon, label], index) =>
    <button key={label} onClick={index === 0 ? () => go('home') : undefined} className={index === (home ? 0 : 1) ? 'active' : ''} aria-current={index === (home ? 0 : 1) ? 'page' : undefined}>
      <span className="nav-icon"><AssetIcon file={icon} />{index === (home ? 2 : 1) && <i>1</i>}</span><Caption>{label}</Caption>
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
  const { go, submitted, hotelSearchSaved, setHotelSearchSaved } = useFlow();
  return (
    <header className={`trip-search ${submitted && !hotels ? 'trip-search-submitted' : ''}`}>
      <button aria-label="Назад" onClick={onBack}><AssetIcon file="7c130.svg" /></button>
      <div>{!hotels && <span className={`trip-draft-badge ${submitted ? 'is-submitted' : ''}`}>{submitted ? 'На согласовании' : 'Черновик'}</span>}<b>Казань {!hotels && !submitted && <AssetIcon file="fb10f.svg" />}</b><Caption>{hotels ? '25 — 27 ноября' : '25 — 27 нояб · Командировка'}</Caption></div>
      {hotels ? <button className="search-more hotel-search-favorite" aria-label={hotelSearchSaved ? 'Убрать поиск из избранного' : 'Добавить поиск в избранное'} aria-pressed={hotelSearchSaved} onClick={() => setHotelSearchSaved(!hotelSearchSaved)}><AssetIcon file="2d583.svg" /></button> : <button className="search-more documents-menu-button" aria-label="Документы и действия поездки" onClick={() => go('documents')}><AssetIcon file="documents/ticket.svg" /></button>}
    </header>
  );
}

function TicketRows({ index, detail = false }: { index?: number; detail?: boolean } = {}) {
  const { selectedTicket, detailTicket } = useFlow();
  const ticket = index !== undefined ? ticketBundles[index] : detail ? detailTicket : selectedTicket;
  return (
    <div className="ticket-rows">
      {ticket.flights.map(flight => <div className="ticket-row" key={flight.date}>
        <img src={A + flight.avatar} alt={flight.airline} title={flight.airline} />
        <div><b>{flight.departure} — {flight.arrival}</b><Caption className="airports"><span>{flight.from}</span><span>{flight.to}</span></Caption></div>
        <div className="right"><b>{flight.date}</b><Caption>{flightDuration(flight.durationMinutes)} · {'stops' in flight && flight.stops ? '1 пересадка' : 'прямой'}</Caption></div>
        <AssetIcon file="c87fe.svg" />
      </div>)}
    </div>
  );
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
      <button className="secondary" onClick={() => go(submitted ? 'flightDocuments' : 'ticketDetails')}>{submitted ? 'Скачать' : 'Редактировать'}</button>
    </section>
  );
}

function Allowance() {
  return (<>
    <section className="card allowance">
      <IconBox blue><AssetIcon file="8ae6d.svg" /></IconBox>
      <div><span>Суточные</span><Caption>Выплатим на карту</Caption></div>
      <div className="money"><b>2 800 ₽</b><Caption>На 3 дня</Caption></div>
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

function Sheet({ children, className = '', onClose, label = 'Параметры поездки', hideGrabber = false }: { children: React.ReactNode; className?: string; onClose?: () => void; label?: string; hideGrabber?: boolean }) {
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
      const buttons = Array.from(overlay.current?.querySelectorAll<HTMLElement>('.sheet button:not(:disabled), .sheet textarea, .sheet a[href], .sheet [tabindex="0"]') ?? []);
      const first = buttons[0], last = buttons.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
  }}><button className="overlay-dismiss" tabIndex={-1} aria-label="Закрыть окно" onClick={onClose} /><div className={`sheet ${className}`} role="dialog" aria-label={label} aria-modal="true">{!hideGrabber && <button className="grabber" aria-label="Закрыть окно" onClick={onClose} />}{children}</div></div>;
}

function HomeScreen({ go }: { go: (s: Screen) => void }) {
  const { hasTrip, submitted, resume } = useFlow();
  return (
    <div className="screen home-screen">
      <div className="home-statusbar" aria-label="9:41, сотовая сеть, Wi-Fi, батарея заряжена">
        <b>9:41</b><DynamicIsland />
        <div className="home-status-levels"><span className="cellular"><i /><i /><i /><i /></span><img src={`${A}d5285.svg`} alt="" /><img src={`${A}7f1c1.svg`} alt="" /></div>
      </div>
      <div className="home-scroll">
      <div className="hero">
        <img src={`${A}5871f.png`} />
        <div className="hero-copy"><h1>По коням, работяги</h1><Paragraph>Собрали полезное для рабочих поездок</Paragraph></div>
        <PrimaryButton onClick={() => go('newTrip')}>Оформить командировку</PrimaryButton>
      </div>
      <main className="home-main">
        <div className="home-grid">
          <article><b>Командировки<br />на согласовании</b><img src={`${A}8de0f.png`} alt="" /></article>
          <article><b>Документы<br />и отчеты</b><img src={`${A}652c5.png`} alt="" /></article>
          <em className="home-new-badge">2 новых</em>
        </div>
        <div className="home-services">
          {[["ffac3.png","Бонусы"],["92fac.png","Трансфер"],["22837.png","Страховка"],["9df67.png","Виза"]].map(([img,label]) => <span key={label}><i><img src={A+img} /></i><Caption>{label}</Caption></span>)}
        </div>
        <section className="home-trips"><h2>Мои поездки</h2><div className="home-trip-cards">
          {hasTrip && <article className="kazan-current-trip">
            <img className="kazan-photo" src={kazanTripPhoto} alt="" />
            <span className={submitted ? 'pending' : 'draft'}>{submitted ? 'На согласовании' : 'В черновике'}</span>
            <div><h3>Казань</h3><Paragraph>25 нояб — 27 нояб • из Москвы</Paragraph></div>
            <button className="trip-card-open" onClick={resume} aria-label="Открыть поездку в Казань" />
          </article>}
          {[["ef5b4.png", "Санкт-Петербург", "В черновике", "16 дек — 19 дек"], ["1f13f.png", "Казань", "Уже прошла", "22 сент — 25 сент"], ["0d482.png", "Уфа", "Уже прошла", "2 июн — 8 июн"]].map(([, city, status, dates], index) => <article key={city} className={city === 'Казань' ? 'kazan-trip' : undefined}>
            <img src={city === 'Уфа' ? ufaTripPhoto : city === 'Казань' ? kazanTripPhoto : petersburgTripPhoto} className={city === 'Уфа' ? 'ufa-photo' : city === 'Казань' ? 'kazan-photo' : 'petersburg-photo'} alt="" /><span className={index === 0 ? 'draft' : ''}>{status}</span>
            {status === 'Уже прошла' && <span className="trip-refresh" aria-label="Повторить поездку"><img src={`${A}17e48.svg`} alt="" /></span>}
            <div><h3>{city}</h3><Paragraph>{dates} • из Москвы</Paragraph></div>
          </article>)}
        </div></section>
      </main>
      </div>
      <BottomNav home />
    </div>
  );
}

function NewTrip({ go }: { go: (s: Screen) => void }) {
  const { options: initialOptions, createTrip } = useFlow();
  const [options, setOptions] = useState(initialOptions);
  return (
    <div className="screen home-screen blurred-home">
      <HomeScreen go={go} />
      <Sheet className="trip-form" onClose={() => go('home')}>
        <h2>Новая командировка</h2>
        <Paragraph className="city-note">Город выезда <a>Москва</a> <AssetIcon file="8e43b.svg" /></Paragraph>
        <div className="form-field"><Caption>Куда</Caption><span>Казань</span></div>
        <div className="form-row"><div className="form-field"><Caption>Когда</Caption><span>25 — 27 ноября</span></div><div className="form-field"><Caption>В офис к</Caption><span>10:30</span></div></div>
        <label>Подобрать билеты <Switch label="Подобрать билеты" checked={options.tickets} onChange={tickets => setOptions({ ...options, tickets })} /></label>
        <label>Подобрать жилье <Switch label="Подобрать жилье" checked={options.housing} onChange={housing => setOptions({ ...options, housing })} /></label>
        <PrimaryButton onClick={() => createTrip(options)}>Создать</PrimaryButton>
        <Caption className="draft-note">Сохраним поездку в черновиках</Caption>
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
  const { ticketSearchReturn } = useFlow();
  return (
    <div className="screen scroll-screen">
      <StatusBar /><TripSearchHeader onBack={() => go(ticketSearchReturn)} />
      <main className="screen-content">
        <SearchRefresh /><TicketRecommendations />
        <Allowance />
        <OptionalList hideTickets onHotel={() => go('hotels')} />
      </main>
      <BottomNav />
    </div>
  );
}

function TicketDetails({ go }: { go: (s: Screen) => void }) {
 const { detailTicket, ticketDetailsReturn, confirmTickets } = useFlow();
 const [leg,setLeg]=useState(0);
 return <TrialBooking key={leg} flight={detailTicket.flights[leg]} direction={leg===0?'outbound':'return'} chrome={<StatusBar />} onBack={()=>leg?setLeg(0):go(ticketDetailsReturn)} onConfirm={()=>leg?confirmTickets():setLeg(1)} />;
}

function TripScreen({ go }: { go: (s: Screen) => void }) {
  return (
    <div className="screen scroll-screen">
      <StatusBar /><TripSearchHeader onBack={() => go('newTrip')} />
      <main className="screen-content"><FlightsCard /><Allowance /><OptionalList onHotel={() => go('hotels')} /></main>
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
      <main className="screen-content">{!options.tickets ? <Allowance /> : <><FlightsCard /><Allowance /><HousingNone /></>}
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

function HotelSummary({ room }: { room: 'standard' | 'lux' }) {
  const lux = room === 'lux';
  const { roomId, submitted } = useFlow();
  const selectedRoom = getRoom(roomId);
  const [details, setDetails] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  return (
    <section className="card hotel-summary">

      <div className="section-title"><h3>Проживание</h3><AssetIcon file="78769.svg" /></div>
      <div className="hotel-meta"><span><button className="hotel-details-link" onClick={() => setDetails(true)}>Black Swan Hotel</button><button className="hotel-details-link action hotel-map-link" onClick={() => setMapOpen(true)}>На карте<Map size={16} aria-hidden="true" /></button></span><span>25 — 27 ноября<Caption>2 ночи</Caption></span></div>
      <div className="room-title"><b>{selectedRoom.title}</b><button className="room-details-edit" aria-label="Действия с бронированием номера" onClick={() => setDetails(true)}><AssetIcon file="91750.svg" /></button></div>
      {lux && <span className="chip alert">{!submitted && <AssetIcon file="74fac.svg" />}{submitted ? 'На согласовании' : 'Требует согласования'}</span>}
      <img src={A + selectedRoom.image} alt={selectedRoom.title} />
      {details && <AccommodationDetails onClose={() => setDetails(false)} />}
      {mapOpen && createPortal(<Sheet className="hotel-map-sheet" label="Отель на карте" onClose={() => setMapOpen(false)}><h2>Black Swan Hotel</h2><Paragraph>Большая Красная улица, д. 4, к. 2, Казань</Paragraph><img src={A+'31a8d.png'} alt="Расположение Black Swan Hotel и офиса на карте" /><button className="link-btn" onClick={() => setMapOpen(false)}>Закрыть</button></Sheet>, document.querySelector('.app-shell')!)}
    </section>
  );
}

function AccommodationDetails({ onClose }: { onClose: () => void }) {
  const { roomId, submitted, cancelAccommodation } = useFlow();
  const [confirm,setConfirm] = useState(false);
  const room=getRoom(roomId);
  return createPortal(<Sheet className="accommodation-sheet" label="Детали проживания" hideGrabber onClose={onClose}>
    <img className="accommodation-cover" src={A+'52fe1.png'} alt="Фасад Black Swan Hotel" />
    <div className="accommodation-section"><div className="accommodation-heading"><h2>Проживание в отеле<br/>Black Swan Hotel</h2><button aria-label="Закрыть детали проживания" onClick={onClose}><AssetIcon file="2b975.svg" /></button></div><span className={`status-chip ${submitted?'':'is-draft'}`}>{submitted?'На согласовании':'Черновик'}</span><div className="accommodation-info"><Paragraph>Большая Красная улица, д. 4, к. 2, Казань, Россия</Paragraph><span>25 — 27 ноября<Caption>2 ночи</Caption></span></div></div>
    <div className="accommodation-widgets"><button type="button" aria-disabled="true"><AssetIcon file="4ae41.svg" />Изменить<br/>бронирование</button><button type="button" aria-disabled="true"><AssetIcon file="06ce0.svg" />Поделиться</button><button className="negative" onClick={()=>setConfirm(true)}><AssetIcon file="576fc.svg" />Отменить бронирование</button></div>
    <div className="accommodation-section accommodation-room"><div className="room-title"><b>{room.title}</b></div><img src={A+room.image} alt={room.title}/></div><div className="accommodation-section"><h3>Об отеле</h3><Paragraph>Black Swan Hotel в центре Казани. До офиса — 400 м, рядом галерея искусств.</Paragraph></div>
    {confirm && <Sheet className="accommodation-confirm" label="Подтверждение отмены" onClose={()=>setConfirm(false)}><h2>Точно отменить бронирование?</h2><Paragraph>Вы можете добавить проживание позже</Paragraph><PrimaryButton className="cancel-hotel" onClick={()=>{onClose();cancelAccommodation();}}>Да, отменить</PrimaryButton><button className="link-btn" onClick={()=>setConfirm(false)}>Не отменять</button></Sheet>}
  </Sheet>, document.querySelector('.app-shell')!);
}

function Sent({ go, hotel = 'none' }: { go: (s: Screen) => void; hotel?: 'none'|'standard'|'lux' }) {
  const lux = hotel === 'lux';
  const { notify, setNotify, options } = useFlow();
  return (
    <div className={`screen sent-screen ${lux ? 'sent-lux' : ''} ${hotel === 'standard' ? 'sent-standard' : ''}`}><StatusBar />
      <div className="sent-actions"><button className="close" onClick={() => go('submittedTrip')}>Закрыть</button><button className="documents-menu-button" aria-label="Документы и действия поездки" onClick={() => go('documents')}><AssetIcon file="documents/ticket.svg" /></button></div>
      <main><h1>Заявка отправлена</h1><span className="status-chip">На согласовании</span>
        {lux && <Paragraph className="sent-copy">Руководителю уже пришло уведомление,<br />следите за статусом заявки в приложении</Paragraph>}
        <section className="card stages">{!lux && <h3>Что дальше</h3>}
          {lux ? <ApprovalTimeline /> : <>
            <Stage icon={<img src={A+'230ac.svg'} />} title="Согласование руководителя" sub="Антон Смирнов" />
            <Stage icon={<img src={A+'828c3.svg'} />} title="Проверка в бухгалтерии" sub="После согласования руководителя" />
            {(options.tickets || hotel !== 'none') && <Stage icon={<img src={A+'b110d.svg'} />} title={options.tickets ? `Бронирование билетов${hotel === 'standard' ? ' и отеля' : ''}` : 'Бронирование отеля'} sub="После одобрения заявки на поездку" />}
          </>}
        </section>
        <label className="notify"><span>Уведомлять о статусе заявки<Caption>Хочу получать push-уведомления</Caption></span><Switch label="Уведомлять о статусе заявки" checked={notify} onChange={setNotify} /></label>
      </main>
      <div className="sticky-action"><PrimaryButton onClick={() => go('submittedTrip')}>К заявке</PrimaryButton></div>
    </div>
  );
}

function Stage({ icon, title, sub }: { icon: React.ReactNode; title: string; sub: string }) {
  return <div className="stage"><IconBox>{icon}</IconBox><span>{title}<Caption>{sub === 'Антон Смирнов' ? <span className="manager"><img src={A + 'd2ac7.png'} alt="" />{sub}</span> : sub}</Caption></span></div>;
}

function ApprovalTimeline() {
  const [expanded, setExpanded] = useState(true);
  const { options } = useFlow();
  return <><button className="timeline-toggle" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}><span>Этапы согласования</span><AssetIcon file="b19c7.svg" /></button>{expanded && <div className="approval-timeline">
    <AssetIcon file="6e6c9.svg" className="timeline-track" />
    <div className="timeline-entry sent-entry"><b>Вы отправили заявку</b><Caption>Командировка · Москва — Казань</Caption></div>
    {[["Согласование руководителем", "Антон Смирнов", "Руководитель дизайн-отдела", "2a93b.png"], ["Согласование в бухгалтерии", "Ольга Марченко", "Главная по документам", "cf6ad.png"], [options.tickets ? "Бронирование билетов и отеля" : "Бронирование отеля", "Пока не назначен", "Ваш тревел-агент", ""]].map(([title,name,role,avatar]) => <div className="timeline-entry" key={title}><b>{title}</b><div className="timeline-person">{avatar ? <img src={A+avatar} alt="" /> : <span className="avatar-placeholder">ФИ</span>}<span>{name}<Caption>{role}</Caption></span><span className="timeline-chat"><AssetIcon file="d17f4.svg" /></span></div></div>)}
  </div>}</>;
}

const hotelFilterLabels = ['Лучшее', 'Ближе к офису', 'Ранний заезд', 'Завтрак', 'Оценка гостей • 8', 'Коворкинг'];
function Hotels({ go, selected, setSelected }: { go: (s: Screen) => void; selected: boolean[]; setSelected: (v: boolean[]) => void }) {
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

      <HotelCard image="b8038.png" title="Апартаменты на Гашека" label="Рекомендуем" />
      <HotelCard image="dd547.png" title="Black Swan Hotel" rating="8,4" distance="400 м" stars={4} onClick={() => go('hotel')} />
      <HotelCard image="e624b.png" title="Tatar Inn Kazan Hotel" rating="8,4" distance="400 м" stars={5} />
    </main></div>
    {filtersOpen && <Sheet label="Фильтры отелей" className="hotel-filter-sheet" onClose={() => setFiltersOpen(false)}><h2>Фильтры отелей</h2>{hotelFilterLabels.map((label, index) => <div className="hotel-filter-row" key={label}><span>{label}</span><Switch label={label} checked={selected[index]} onChange={() => toggle(index)} /></div>)}<PrimaryButton onClick={() => setFiltersOpen(false)}>Готово</PrimaryButton></Sheet>}
  </div>;
}

function HotelCard({ image, title, label, onClick, rating = '8,7', distance = '600 м', stars }: { image: string; title: string; label?: string; onClick?: () => void; rating?: string; distance?: string; stars?: number }) {
  const Tag = onClick ? 'button' : 'article';
  return <Tag className="hotel-card" onClick={onClick}>{label && <span>{label}</span>}<AssetIcon file="2d583.svg" /><img src={A+image} alt={title} /><div><div className="hotel-card-title"><h2>{title}</h2>{stars && <span className="hotel-stars">{stars}<img src={A+'86678.png'} alt="звёзд" /></span>}</div><div className="hotel-card-rating"><b>{rating}</b><span>Завтрак · {distance} до офиса</span></div></div></Tag>;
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
  return <div className="screen justify-screen"><div className="justify-backdrop" /><div className="justify-panel"><div className="justify-header"><button onClick={() => go('overLimit')}>Закрыть</button><b>Обоснование</b><span /></div>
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
// Keep manual progress within this page visit; a fresh visit starts a new demo.
let currentVisitDraft: string | null = null;
function readDraft(demo = false) {
  if (demo || isolatedPreview) return null;
  try {
    const value = JSON.parse(currentVisitDraft || 'null');
    if (value && typeof value.options?.tickets === 'boolean' && typeof value.options?.housing === 'boolean' && rooms.some(room => room.id === value.roomId)) return value;
  } catch { /* Storage is optional for the local prototype. */ }
  return null;
}

export function App() {
  const [demo, setDemo] = useState(true);
  const [run, setRun] = useState(0);
  return <><TripApp key={String(demo) + run} demo={demo} onExit={() => setDemo(false)} onReplay={() => setRun(value => value + 1)} onStart={() => setDemo(true)} /></>;
}

function SubmittedTrip({ go }: { go: (s: Screen) => void }) {
  const { housing } = useFlow();
  return <div className="screen scroll-screen submitted-trip"><StatusBar /><TripSearchHeader onBack={() => go('home')} />
    <main className="screen-content"><FlightsCard />{housing === 'lux' || housing === 'standard' ? <HotelSummary room={housing} /> : <HousingNone />}
      <Allowance /></main>
  </div>;
}

function TripApp({ demo, onExit, onReplay, onStart }: { demo: boolean; onExit: () => void; onReplay: () => void; onStart: () => void }) {
  const [hotelFilters, setHotelFilters] = useState([true, true, true, false, false, false]);
  const [saved] = useState(() => readDraft(demo));
  const [hasTrip, setHasTrip] = useState(saved?.hasTrip ?? Boolean(saved));
  const [submitted, setSubmitted] = useState(saved?.status === 'sent');
  const [hotelRequest,setHotelRequest] = useState<string>(saved?.hotelRequest ?? '');
  const [hotelSearchSaved, setHotelSearchSaved] = useState(saved?.hotelSearchSaved === true);
  const [ticketsConfirmed, setTicketsConfirmed] = useState(saved?.ticketsConfirmed === true);
  const [documentsHintPending, setDocumentsHintPending] = useState(saved?.documentsHintPending === true);
  const validScreens: Screen[] = ['submittedTrip','documents','flightDocuments','home','newTrip','ticketsOnly','tickets','ticketDetails','flightsOutbound','flightsReturn','trip','housingReminder','withoutHotel','reviewNoHotel','sentNoHotel','hotels','hotel','reviewStandard','sentStandard','overLimit','justify','reviewLux','sentLux'];
  // Every new viewing session starts on the home screen, including local preview URLs.
  const [screen, setScreen] = useState<Screen>('home');
  const [documentsReturn, setDocumentsReturn] = useState<Screen>(validScreens.includes(saved?.documentsReturn) && saved.documentsReturn !== 'documents' ? saved.documentsReturn : 'trip');
  const [ticketSearchReturn, setTicketSearchReturn] = useState<Screen>('home');
  const [flightSearchReturn, setFlightSearchReturn] = useState<Screen>('tickets');
  const [emptyTripFlightPicker, setEmptyTripFlightPicker] = useState(false);
  const [ticketDetailsReturn, setTicketDetailsReturn] = useState<Screen>('tickets');
  const [hotelReturn, setHotelReturn] = useState<Screen>(saved?.hotelReturn ?? 'trip');
  const [leaving, setLeaving] = useState(false);
  const pendingNavigation = useRef<number | null>(null);
  useEffect(() => () => { if (pendingNavigation.current !== null) window.clearTimeout(pendingNavigation.current); }, []);
  const [roomId, setRoomId] = useState<RoomId>(saved?.roomId ?? 'standard');
  const [ticketIndex, setTicketIndexState] = useState(saved?.ticketIndex >= 0 && saved?.ticketIndex < ticketBundles.length ? saved.ticketIndex : 0);
  const [manualPair, setManualPair] = useState<ManualPair | null>(validManualPair(saved?.manualPair) ? saved.manualPair : null);
  const [flightReasons, setFlightReasons] = useState<Record<string,string>>(saved?.manualPair?.justifications ?? {});
  const [pendingManualPair, setPendingManualPair] = useState<ManualPair | null>(null);
  const [outboundId, setOutboundId] = useState<string>(validManualPair(saved?.manualPair) ? saved.manualPair.outboundId : outboundFlights[0].id);
  const setTicketIndex = (index: number) => { setTicketIndexState(index); setPendingManualPair(null); };
  const selectedTicket = manualPair ? manualBundle(manualPair) : ticketBundles[ticketIndex];
  const detailTicket = pendingManualPair ? manualBundle(pendingManualPair) : ticketBundles[ticketIndex];
  const [toast, setToast] = useState('');
  const dismissToast = useCallback(() => setToast(''), []);
  const [options, setOptions] = useState<TripOptions>(saved?.options ?? { tickets: true, housing: false });
  const [housing, setHousing] = useState<Housing>(['pending','declined','standard','lux'].includes(saved?.housing) ? saved.housing : 'pending');
  const [baggage, setBaggage] = useState(saved?.baggage ?? true);
  const [notify, setNotify] = useState(saved?.notify ?? true);
  const [comment, setComment] = useState<string>(() => demo ? '' : restoreAuthoredComment(typeof saved?.comment === 'string' ? saved.comment : ''));
  useEffect(() => { if (!demo) setComment(restoreAuthoredComment); }, [demo]);
  const navigate = (next: Screen) => {
    if(next === 'ticketDetails' && ['tickets','flightsOutbound','flightsReturn'].includes(screen) && isSearchStale()) return;
    if (next.startsWith('sent')) setSubmitted(true);

    if (next === 'flightsOutbound' && !['flightsReturn','ticketDetails'].includes(screen)) { setFlightSearchReturn(screen); setEmptyTripFlightPicker(screen === 'documents' || (!options.tickets && !options.housing)); }
    if (next === 'ticketDetails') setTicketDetailsReturn(['tickets','flightsOutbound','flightsReturn'].includes(screen) ? screen : 'tickets');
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
    if (pendingNavigation.current !== null || next === screen) return;
    if (['newTrip','ticketsOnly','housingReminder','overLimit','justify'].includes(screen) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLeaving(true);
      pendingNavigation.current = window.setTimeout(() => { pendingNavigation.current = null; setLeaving(false); navigate(next); }, 180);
    } else navigate(next);
  };
  const selectRoom = (id: RoomId) => {
    if (pendingNavigation.current !== null) return;
    const room = getRoom(id);
    if (room.policy === 'within') { setRoomId(id); setHousing('standard'); setHotelRequest(''); }
    go(room.policy === 'exception' ? 'overLimit' : 'reviewStandard');
  };
  useEffect(() => {
    if (isolatedPreview || demo) return;
    try { currentVisitDraft = JSON.stringify({ hasTrip, hotelRequest, screen, documentsReturn, hotelReturn, documentsHintPending, ticketsConfirmed, hotelSearchSaved, options, housing, accommodation: housing === 'pending' ? { status: 'unresolved' } : housing === 'declined' ? { status: 'declined' } : { status: 'selected', hotelId: 'black-swan', roomId, policy: getRoom(roomId).policy }, roomId, ticketIndex, manualPair, baggage, notify, comment, status: submitted ? 'sent' : 'draft' }); } catch { /* Private mode can disable storage. */ }
  }, [hasTrip, hotelRequest, demo, submitted, options, housing, roomId, ticketIndex, manualPair, baggage, notify, comment, screen, hotelReturn, documentsReturn, documentsHintPending, ticketsConfirmed, hotelSearchSaved]);
  const cancelAccommodation = () => {
    setHousing('declined');
    setOptions(value => ({...value, housing:false}));
    setHotelRequest('Отель отменён');
    if (!submitted) go('withoutHotel');
    setToast('Отель отменён');
  };
  const createTrip = (nextOptions: TripOptions) => {
    setTicketSearchReturn('home'); setSubmitted(false); setHasTrip(true); setHotelRequest(''); setTicketsConfirmed(false);
    setOptions(nextOptions); setHousing('pending'); setRoomId('standard'); setTicketIndex(0); setManualPair(null); setOutboundId(outboundFlights[0].id);
    setBaggage(true); setNotify(true); setDocumentsHintPending(false);
    setHotelFilters([true,true,true,false,false,false]); setComment(demo ? '' : authoredComment);
    go(startTrip(nextOptions));
  };
  const resume = () => go(resumeTrip({submitted, tickets:options.tickets, ticketsConfirmed, housing}));
  const addTickets = () => { setTicketSearchReturn(screen); go(!options.tickets && !options.housing ? 'flightsOutbound' : 'tickets'); };
  const confirmTickets = () => { setOptions(value=>({...value,tickets:true})); setManualPair(pendingManualPair); setTicketsConfirmed(true); setDocumentsHintPending(true); go(afterTickets(housing)); };
  const flightPicker = (direction: 'outbound' | 'return') => <FlightPicker direction={direction} outbound={outboundFlights.find(f => f.id === outboundId)} chrome={<StatusBar />} renderSheet={(children,close)=><Sheet label="Обоснование выбора рейса" onClose={close}>{children}</Sheet>} showDirectionChips={emptyTripFlightPicker} recommendations={emptyTripFlightPicker ? <section className="ticket-picker flight-recommendations"><div className="section-title"><h3>Рекомендуем туда — обратно</h3></div><div className="ticket-carousel" data-scroll="manual-recommendations" role="region" aria-label="Рекомендуемые билеты туда и обратно" tabIndex={0}>{ticketBundles.map((ticket,index)=><TicketCard key={ticket.label} bundle index={index} onClick={()=>{setTicketIndex(index);go('ticketDetails');}} />)}</div></section> : undefined} onBack={()=>go(direction === 'return' ? 'flightsOutbound' : flightSearchReturn)} onChoose={(flight,reason)=>{
    const reasons = {...flightReasons};
    if (reason) reasons[flight.id] = reason;
    setFlightReasons(reasons);
    if(direction === 'outbound') { setOutboundId(flight.id); setPendingManualPair(null); go('flightsReturn'); }
    else { setManualPair({outboundId,returnId:flight.id,justifications:reasons}); setTicketsConfirmed(true); setOptions(v=>({...v,tickets:true})); go(afterTickets(housing)); }
  }} />;
  const flow = { addTickets, ticketSearchReturn, ticketDetailsReturn, selectedTicket, detailTicket, manualDetails:!!pendingManualPair, confirmTickets, hasTrip, resume, createTrip, ticketsConfirmed, hotelRequest, cancelAccommodation, submitted, hotelSearchSaved, setHotelSearchSaved, roomId, selectRoom, ticketIndex, setTicketIndex, options, setOptions, housing, setHousing, baggage, setBaggage, notify, setNotify, comment, setComment, go };
  const pages: Record<Screen, React.ReactNode> = {
    submittedTrip: <SubmittedTrip go={go} />,
    flightDocuments: <DocumentsScreen ticketsDeclined={hasTrip && !options.tickets} housingDeclined={housing === 'declined'} onOpenTrip={resume} onChooseTickets={() => go('flightsOutbound')} onChooseHousing={() => go('hotels')} manualPair={manualPair} ticketIndex={ticketIndex} ticketsAvailable={options.tickets && ticketsConfirmed} hotelCancelled={!!hotelRequest} housingSelected={housing === 'standard' || housing === 'lux'} submitted={submitted} directViewer onViewerClose={() => go(documentsReturn)} chrome={<><StatusBar /><BackHeader onBack={() => go(documentsReturn)} /></>} message={setToast} renderSheet={(children, close) => <Sheet className="document-viewer" label="Ваши авиабилеты" hideGrabber onClose={close}>{children}</Sheet>} />,
    documents: <DocumentsScreen ticketsDeclined={hasTrip && !options.tickets} housingDeclined={housing === 'declined'} onOpenTrip={resume} onChooseTickets={() => go('flightsOutbound')} onChooseHousing={() => go('hotels')} manualPair={manualPair} ticketIndex={ticketIndex} ticketsAvailable={options.tickets && ticketsConfirmed} hotelCancelled={!!hotelRequest} housingSelected={housing === 'standard' || housing === 'lux'} submitted={submitted} chrome={<><StatusBar /><BackHeader onBack={() => go(documentsReturn)} /></>} message={setToast} renderSheet={(children, close) => <Sheet className="document-viewer" label="Ваши авиабилеты" hideGrabber onClose={close}>{children}</Sheet>} />,
    home: <HomeScreen go={go} />,
    newTrip: <NewTrip go={go} />,
    ticketsOnly: <TicketsOnly go={go} />,
    tickets: <TicketsScreen go={go} />,
    flightsOutbound: flightPicker('outbound'),
    flightsReturn: flightPicker('return'),
    ticketDetails: <TicketDetails go={go} />,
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
  return <FlowContext.Provider value={flow}><TrialControls /><DeviceFrame><ScrollEffects screen={screen} leaving={leaving}>{pages[screen]}{documentsHintPending && options.tickets && ['trip','withoutHotel','reviewLux'].includes(screen) && <DocumentsHint onOpen={() => go('documents')} onDismiss={() => setDocumentsHintPending(false)} />}{toast && <Toast key={toast} message={toast} dismiss={dismissToast} />}</ScrollEffects></DeviceFrame>{demo ? <DemoPlayer screen={screen} setComment={setComment} comment={authoredComment} onExit={onExit} onReplay={onReplay} /> : <GuidePanel screen={screen} auto={false} onMode={value => { if (value) onStart(); }} />}</FlowContext.Provider>;
}
