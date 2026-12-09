import {useSetupSound} from './setupSound';
import type { ManualPair } from './manualFlights';
import { useLayoutEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react';
import { Caption, Paragraph } from './Typography';
import './documents.css';
import { documentSubtitles, documentActions } from './documentState';
import { ticketReceiptSvg } from './ticketReceipt';

const assets = `${import.meta.env.BASE_URL}assets/documents/`;
const rows = [
  ['Авиабилеты', 'Оформлены', '4ec7f.svg'],
  ['Ваучер отеля', 'Бронирование подтверждено', '6f59b.svg'],
  ['Приказ о командировке', 'Ознакомиться и подписать', '41027.svg'],
  ['Авансовый отчёт', 'Добавьте по приезде', '84a8b.svg'],
];
function DocIcon({ file }: { file: string }) { return <img src={assets + file} width="24" height="24" alt="" />; }

function UnfoldingTicket({src}:{src:string}) {
  const [ready, setReady] = useState(false);
  const playSound=useSetupSound();const sounded=useRef(false);
  return <div className="ticket-document-frame">
    <div className={`ticket-paper ${ready ? 'is-ready' : ''}`} style={{'--receipt-image': `url("${src}")`} as CSSProperties}>
      <div className="ticket-fold-art" aria-hidden="true">
        <div className="ticket-half ticket-half-top"><div className="ticket-face ticket-front" /></div>
        <div className="ticket-half ticket-half-bottom"><div className="ticket-face ticket-front" /><div className="ticket-face ticket-back" /></div>
      </div>
      <img className="ticket-document-preview" src={src} width="240" height="343" onLoad={() => {setReady(true);if(!sounded.current){sounded.current=true;playSound('paper');}}} alt="Маршрутная квитанция выбранных рейсов: Москва — Казань и обратно" />
    </div>
  </div>;
}

type Props = {
  manualPair?: ManualPair | null; ticketIndex: number; ticketsAvailable: boolean; hotelCancelled: boolean; housingSelected: boolean; submitted: boolean;
  ticketsDeclined: boolean; housingDeclined: boolean;
  onChooseTickets: () => void; onChooseHousing: () => void; onOpenTrip: () => void;
  directViewer?: boolean;
  completedDesign?: boolean;
  onViewerClose?: () => void;
  chrome: ReactNode;
  message: (text: string) => void;
  renderSheet: (children: ReactNode, close: () => void) => ReactNode;
};
export function DocumentsScreen({ completedDesign = false, chrome, message, renderSheet, directViewer = false, onViewerClose, manualPair, ticketIndex, ticketsAvailable, hotelCancelled, housingSelected, submitted, ticketsDeclined, housingDeclined, onChooseTickets, onChooseHousing, onOpenTrip }: Props) {
  const receipt = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ticketReceiptSvg(ticketIndex, manualPair));
  const filename = 'aviabilety-demo.svg';
  const root = useRef<HTMLDivElement>(null);
  const [viewer, setViewer] = useState(directViewer);
  useLayoutEffect(() => {
    const background = Array.from(root.current?.children ?? []).filter(node => !node.classList.contains('document-modal-root')) as HTMLElement[];
    background.forEach(node => { node.inert = viewer; });
    return () => background.forEach(node => { node.inert = false; });
  }, [viewer]);
  const [closing, setClosing] = useState(false);
  const [attachment, setAttachment] = useState('');
  const upload = useRef<HTMLInputElement>(null);
  const scan = useRef<HTMLInputElement>(null);
  const close = () => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => { setViewer(false); setClosing(false); onViewerClose?.(); }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180);
  };
  async function share() {
    try {
      const response = await fetch(receipt);
      if (!response.ok) throw new Error('Unavailable');
      const file = new File([await response.blob()], filename, { type: 'image/svg+xml' });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'Образец авиабилетов' });
      else message('Скачайте образец и прикрепите его');
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) message('Не удалось открыть общий доступ');
    }
  }
  const state = {ticketsAvailable, hotelCancelled, housingSelected, submitted, ticketsDeclined, housingDeclined};
  const subtitles = completedDesign ? rows.map(row=>row[1]) : documentSubtitles(state);
  const actions = documentActions(state);
  const unavailable = () => message('Этот документ пока не добавлен');
  return <div ref={root} className={"screen documents-screen "+(completedDesign?"completed-documents":"")}>
    {chrome}
    <main className="documents-scroll" hidden={directViewer}>
      <div className="documents-page">
        <div className="documents-body" data-scroll="documents" data-local-edge="true" onScroll={event => { event.currentTarget.classList.toggle('is-scrolled', event.currentTarget.scrollTop > 2); }}>
        {!completedDesign&&<h1>Все важное под рукой</h1>}
        <section className="documents-card">
          <h2>Документы к поездке</h2>
          <div className="document-rows">{rows.map(([title, , icon], index) => {
            const action = actions[index];
            const Row = action === 'none' ? 'div' : 'button';
            const onClick = action === 'view' ? () => setViewer(true) : action === 'tickets' ? onChooseTickets : action === 'hotels' ? onChooseHousing : action === 'trip' ? onOpenTrip : action === 'unavailable' ? unavailable : undefined;
            return <Row data-sound={action==='view'?'paper':undefined} className="document-row" key={title} onClick={onClick}>
            <span className="document-icon"><DocIcon file={icon} /></span>
            <span className="document-copy"><span className="document-title">{title}{!completedDesign && index === 0 && ticketsAvailable && <span className="document-issued-dot" aria-hidden="true" />}</span><Caption>{subtitles[index]}</Caption></span>
            {action !== 'none' && <DocIcon file={index === 0 ? 'f7137.svg' : '4fe93.svg'} />}
          </Row>;})}</div>
        </section>
        <div className="documents-shortcuts">
          {([['Загрузить','23c63.svg', () => upload.current?.click()], ['Сканировать','12174.svg', () => scan.current?.click()], ['Чек','ee5d7.svg', () => upload.current?.click()], ['Подписать','90f11.svg', () => message('Сервис подписания пока не подключён')]] as const).map(([label, icon, action]) => <button key={label} onClick={action}><span><DocIcon file={icon} /></span>{label}</button>)}
        </div>
        <section className="documents-accounting"><h3>Напрямую в бухгалтерию</h3><Paragraph>Документы не нужно пересылать вручную, все уже в приложении</Paragraph><img src={assets + 'b35de.png'} width="145" height="133" alt="" /></section>
        <button className="documents-expenses" onClick={() => upload.current?.click()}>
          <span className="document-icon"><DocIcon file="14c87.svg" /></span>
          <span className="document-copy"><span>Дополнительные расходы</span><Caption>{attachment || 'Можно прикрепить к поездке'}</Caption></span>
          <img src={`${import.meta.env.BASE_URL}assets/a833d.svg`} width="24" height="24" alt="" />
        </button>
        <input hidden ref={upload} type="file" accept="application/pdf,image/*" onChange={e => { const file = e.target.files?.[0]; if (file) { setAttachment(file.name); } }} />
        <input hidden ref={scan} type="file" accept="image/*" capture="environment" onChange={e => { const file = e.target.files?.[0]; if (file) { setAttachment(file.name); } }} />
        </div>
      </div>
    </main>
    {viewer && <div className={`document-modal-root ${closing ? 'is-closing' : ''}`}>{renderSheet(<>
      <header className="document-viewer-header"><button onClick={close}>Закрыть</button><DocIcon file="45d13.svg" /></header>
      <div className="document-viewer-content" data-scroll="document-preview">
        <UnfoldingTicket key={receipt} src={receipt} />
        <h2>Ваши авиабилеты</h2>
        <div className="document-actions">
          <button onClick={share}><DocIcon file="06ce0.svg" /><span>Поделиться<br />билетами</span></button>
          <a href={`mailto:?subject=${encodeURIComponent('Образец авиабилетов')}&body=${encodeURIComponent('Прикрепите скачанный образец авиабилетов к письму.')}`}><DocIcon file="94487.svg" /><span>Отправить<br />на почту</span></a>
          <a href={receipt} download={filename}><DocIcon file="aaa2d.svg" /><span>Скачать<br />билеты</span></a>
        </div>
      </div>
    </>, close)}</div>}
  </div>;
}
