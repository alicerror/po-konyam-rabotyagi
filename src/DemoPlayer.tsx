import { Paragraph } from './Typography';
import { useEffect, useRef, useState } from 'react';

type Step = { screen: string; caption: string; selector?: string; text?: string; type?: boolean; wait?: number; view?: boolean };
const steps: Step[] = [
  { screen: 'home', caption: 'Коллеги, уезжаем в Казань. Навсегда не согласовали.\nЕдем на три дня.', text: 'Оформить командировку', wait: 3500 },
  { screen: 'newTrip', caption: 'Оформляем билеты. Вопрос ночлега пока отложим.', text: 'Создать', wait: 3200 },
  { screen: 'ticketsOnly', caption: 'У меня сестра в Казани. Наверное, переночую у неё.', text: 'Да, жилье не потребуется', wait: 2600 },
  { screen: 'tickets', caption: 'Обратно вечером? Заманчиво.', selector: '.ticket-carousel .ticket-card:nth-child(2)', view: true, wait: 1600 },
  { screen: 'tickets', caption: 'Тут только ручная кладь.', selector: '.ticket-carousel .ticket-card:nth-child(3)', view: true, wait: 850 },
  { screen: 'tickets', caption: 'Берём утренний. В 10:30 нас ждут. На работе, к сожалению.', selector: '.ticket-carousel .ticket-card', wait: 3200 },
  { screen: 'ticketDetails', caption: 'Оформляем билет в Казань. Нас ещё ждут задачи.', text: 'Оформить', wait: 2600 },
  { screen: 'ticketDetails', caption: 'И обратно. Три дня — по заявке.', text: 'Оформить', wait: 2200 },
  { screen: 'withoutHotel', caption: 'Коллеги, поправка. Отель\nвсё-таки потребуется.', selector: '.housing-none', wait: 3800 },
  { screen: 'hotels', caption: 'Рядом с офисом. С уважением к лишним минутам сна.', selector: 'button.hotel-card', wait: 2600 },
  { screen: 'hotel', caption: 'Отель одобряем. Осталось выбрать номер.', selector: '.rooms', view: true, wait: 2000 },
  { screen: 'hotel', caption: 'Тесновато.', selector: '.room-scroll button:first-child', view: true, wait: 650 },
  { screen: 'hotel', caption: 'Делюкс. Ковёр в комплекте.', selector: '.room-scroll button:nth-child(2)', view: true, wait: 650 },
  { screen: 'hotel', caption: 'Уже получше.', selector: '.room-scroll button:nth-child(3)', view: true, wait: 650 },
  { screen: 'hotel', caption: 'Прошу повышение.\nНастроение люксик.', selector: '.room-scroll button:last-child', wait: 1600 },
  { screen: 'overLimit', caption: 'Лимит превышен. Потребуется объяснительная. То есть обоснование.', text: 'Оставить и обосновать', wait: 3800 },
  { screen: 'justify', caption: 'Пишем искренне. По возможности — вежливо.', selector: 'textarea', type: true },
  { screen: 'justify', caption: 'С уважением, уставший сотрудник. Сохраняем.', text: 'Сохранить и продолжить', wait: 2400 },
  { screen: 'reviewLux', caption: 'Номер хороший. Сотрудник тоже заслужил.', selector: '.hotel-summary', wait: 2400 },
  { screen: 'reviewLux', caption: 'Прошу согласовать. Отправляем руководителю.', text: 'Отправить на согласование', wait: 2400 },
  { screen: 'sentLux', caption: 'Заявка отправлена. Здесь видно, за кем решение.', text: 'К заявке', wait: 3200 },
  { screen: 'submittedTrip', caption: 'А где же наш билетик? Нажимаем «Скачать».', selector: '.flights-card .secondary', wait: 3000 },
  { screen: 'flightDocuments', caption: 'Пум-пум, туда-сюда — билетик здесь. Можно скачать.', selector: '.document-viewer-header button', wait: 4500 },
  { screen: 'submittedTrip', caption: 'Позвонила сестра. Говорит, всё-таки оставайся у неё.', wait: 3000 },
  { screen: 'submittedTrip', caption: 'Семейный совет отменил люкс. Открываем отель.', selector: '.hotel-summary .hotel-details-link', wait: 2400 },
  { screen: 'submittedTrip', caption: 'Отменяем бронирование. Сестра уже стелет.', text: 'Отменить бронирование', wait: 2400 },
  { screen: 'submittedTrip', caption: 'Точно отменяем. Не будем спорить с сестрой.', text: 'Да, отменить', wait: 2600 },
  { screen: 'submittedTrip', caption: 'Отель отменён. Статус заявки изменится в течение 24 часов.', wait: 4200 },
];
export function DemoPlayer({ screen, setComment, comment, onExit, onReplay }: {
  screen: string; setComment: (value: string) => void; comment: string; onExit: () => void; onReplay: () => void;
}) {
  const [step, setStep] = useState(0);
  const paused = false;
  const [hidden, setHidden] = useState(document.hidden);
  const [error, setError] = useState('');
  const [pointer, setPointer] = useState<{x:number;y:number;tap:number}|null>(null);
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const typed = useRef(0);
  const finished = step >= steps.length;
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  useEffect(() => {
    if (paused || hidden || finished || error) return;
    let action = 0, typing = 0, move = 0, press = 0;
    let target: HTMLElement | null = null;
    const current = steps[step];
    const timer = window.setTimeout(() => {
      if (screenRef.current !== current.screen) { setError('Показ остановлен: экран изменился. Можно начать заново.'); return; }
      const shell = document.querySelector('.app-shell');
      target = current.selector ? shell?.querySelector<HTMLElement>(current.selector) ?? null
        : current.text ? Array.from(shell?.querySelectorAll<HTMLElement>('button') ?? []).find(el => el.textContent?.trim() === current.text && !el.closest('[inert]')) ?? null : null;
      if ((current.selector || current.text) && !target) { setError('Не удалось найти действие. Повторите показ.'); return; }
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (target && shell) {
        const bounds = shell.getBoundingClientRect(), rect = target.getBoundingClientRect();
        const x = Math.max(bounds.left + 24, Math.min(bounds.right - 24, rect.left + rect.width / 2));
        const y = Math.max(bounds.top + 80, Math.min(bounds.bottom - 90, rect.top + rect.height / 2));
        setPointer(previous => ({x, y, tap:previous?.tap ?? 0}));
        target.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'center', inline: 'center' });
        move = window.setTimeout(() => {
          if (!target) return;
          const end = target.getBoundingClientRect();
          setPointer(previous => ({x:Math.max(bounds.left+24,Math.min(bounds.right-24,end.left+end.width/2)), y:Math.max(bounds.top+80,Math.min(bounds.bottom-50,end.top+end.height/2)),tap:previous?.tap ?? 0}));
        }, 400);
      }

      action = window.setTimeout(() => {
        if (current.type) {
          typing = window.setInterval(() => {
            typed.current = Math.min(comment.length, typed.current + 3);
            setComment(comment.slice(0, typed.current));
            if (typed.current === comment.length) { clearInterval(typing); setStep(value => value + 1); }
          }, 55);
        } else {
          if (!current.view && target?.matches('button, [role="button"]')) {
            setPointer(previous => previous ? {...previous,tap:previous.tap+1} : previous);
            press = window.setTimeout(() => { target?.click(); setStep(value => value + 1); }, 180);
          } else setStep(value => value + 1);
        }
      }, target ? 650 : 0);
    }, Math.round((current.wait ?? 1800) * .85));
    return () => { clearTimeout(timer); clearTimeout(action); clearInterval(typing); clearTimeout(move); clearTimeout(press); };
  }, [step, paused, hidden, finished, error, comment, setComment]);
  return <>
    {pointer && <div className="demo-pointer" aria-hidden="true" style={{left:pointer.x,top:pointer.y}}><span key={pointer.tap} className={pointer.tap ? 'demo-pointer-tap' : ''} /></div>}
    <div className="demo-input-shield" aria-hidden="true" />
    <GuidePanel screen={screen} auto
      caption={error || steps[Math.min(step, steps.length - 1)].caption}
      onMode={value => value ? (finished || error ? onReplay() : undefined) : onExit()} />

  </>;
}

export function GuidePanel({screen,auto,caption,onMode}:{
  screen:string;auto:boolean;caption?:string;onMode:(auto:boolean)=>void;
}) {
  return <aside className={`guide-panel ${auto ? 'guide-auto' : 'guide-manual'}`} aria-label="Подсказки по сценарию">
    {auto && <><div className="guide-person"><img src={import.meta.env.BASE_URL+'assets/stage/guide-horse-worker.png'} alt="Конь-работяга в помятом плаще и шляпе" /></div>
    <div className="guide-caption" aria-live="polite" key={caption || screen}>
      <Paragraph>{caption}</Paragraph>
    </div>
    </>}
    <div className="guide-modes" role="group" aria-label="Режим просмотра">
      <button aria-pressed={auto} onClick={()=>onMode(true)}>Автопоказ</button>
      <button aria-pressed={!auto} onClick={()=>onMode(false)}>Пройти самому</button>
    </div>
  </aside>;
}
