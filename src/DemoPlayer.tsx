import {useSetupSound} from './setupSound';
import {useAutoplayCamera} from './useAutoplayCamera';
import {useReelProgress} from './useReelProgress';
import { Paragraph } from './Typography';
import { useEffect, useRef, useState } from 'react';

type Step = { screen: string; caption: string; selector?: string; text?: string; type?: boolean; wait?: number; view?: boolean };
const steps: Step[] = [
 {screen:'home',caption:'Коллеги, уезжаем в Казань. Навсегда не согласовали.\nЕдем на три дня.',text:'Оформить командировку',wait:400},
 {screen:'newTrip',caption:'Оформляем билеты. Вопрос ночлега пока отложим.',selector:'button[aria-label="Подобрать проживание"]',wait:700},
 {screen:'newTrip',caption:'Три дня — по заявке.',text:'Создать',wait:700},
 {screen:'ticketsOnly',caption:'У меня сестра в Казани. Наверное, переночую у неё.',text:'Да, жилье не потребуется',wait:2000},
 {screen:'tickets',caption:'Берём утренний. В 10:30 нас ждут. На работе, к сожалению.',selector:'.ticket-carousel .ticket-card',wait:1400},
 {screen:'ticketDetails',caption:'Оформляем билет в Казань. Нас ещё ждут задачи.',text:'Подтвердить выбор',wait:1600},
 {screen:'ticketsUnavailable',caption:'Билеты разобрали. Задачи остались. Подбираем другие.',selector:'.main-unavailable-sheet .ticket-card',wait:3000},
 {screen:'ticketDetails',caption:'Попытка номер два. Туда и обратно, пожалуйста.',text:'Подтвердить выбор',wait:1600},
 {screen:'withoutHotel',caption:'Коллеги, поправка. Отель\nвсё-таки потребуется.',selector:'.optional-rows button',wait:1600},
 {screen:'hotels',caption:'Рядом с офисом. С уважением к лишним минутам сна.',selector:'button.hotel-card',wait:1800},
 {screen:'hotel',caption:'Отель одобряем. Осталось выбрать номер.',selector:'.rooms',view:true,wait:1800},
 {screen:'hotel',caption:'Прошу повышение.\nНастроение люксик.',selector:'.room-scroll button:last-child',wait:2000},
 {screen:'overLimit',caption:'Лимит превышен. Потребуется объяснительная. То есть обоснование.',text:'Оставить и обосновать',wait:3200},
 {screen:'justify',caption:'Пишем искренне. По возможности — вежливо.',selector:'textarea',type:true},
 {screen:'justify',caption:'С уважением, уставший сотрудник. Сохраняем.',text:'Сохранить и продолжить',wait:2000},
 {screen:'reviewLux',caption:'Номер хороший. Сотрудник тоже заслужил.',selector:'.hotel-summary',view:true,wait:2000},
 {screen:'reviewLux',caption:'Прошу согласовать. Отправляем руководителю.',text:'Отправить на согласование',wait:2000},
 {screen:'sentLux',caption:'Заявка отправлена. Здесь видно, за кем решение.',wait:3500},
];
export function DemoPlayer({ screen, setComment, comment, onExit, onReplay }: {
  screen: string; setComment: (value: string) => void; comment: string; onExit: () => void; onReplay: () => void;
}) {
  const playSound=useSetupSound();const soundRef=useRef(playSound);soundRef.current=playSound;
  const [step, setStep] = useState(0);
  const paused = false;
  const [hidden, setHidden] = useState(document.hidden);
  const [inView,setInView]=useState(true);
  useEffect(()=>{const el=document.querySelector('.primary-demo');if(!el)return;const observer=new IntersectionObserver(([entry])=>setInView(entry.isIntersecting),{threshold:.3});observer.observe(el);return()=>observer.disconnect();},[]);
  const [error, setError] = useState('');
  const [pointer, setPointer] = useState<{x:number;y:number;tap:number}|null>(null);
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const typed = useRef(0);
  const finished = step >= steps.length;
  // A camera beat spans a meaningful scene, not every individual tap.
  const cameraCue=screen==='newTrip'||screen==='ticketsOnly'?'trip-setup':screen==='ticketsUnavailable'?'unavailable':'wide';
  useAutoplayCamera('.primary-demo .device-frame',!finished&&!error&&!hidden&&inView&&cameraCue!=='wide',cameraCue,()=>{
    const shell=document.querySelector('.primary-demo .app-shell');
    return shell?.querySelector<HTMLElement>(cameraCue==='unavailable'?'.main-unavailable-sheet':'.sheet')??null;
  },{scale:1.13,duration:1400,clearance:40});
  useReelProgress('main',!hidden && inView && !error,step,steps.length,0,steps.reduce((sum,s)=>sum+Math.round((s.wait??1800)*.85)+((s.selector||s.text)?650:0)+(s.type?Math.ceil(comment.length/3)*55:!s.view&&(s.selector||s.text)?180:0),0));
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  useEffect(() => {
    if (paused || hidden || !inView || finished || error) return;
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
        // Reveal the control only within scrollable ancestors inside this phone.
        // scrollIntoView also scrolls the document and pulls other showreels into view.
        for (let parent = target.parentElement; parent && parent !== shell; parent = parent.parentElement) {
          const style = getComputedStyle(parent);
          const frame = parent.getBoundingClientRect();
          const item = target.getBoundingClientRect();
          const scaleX = frame.width / parent.offsetWidth || 1;
          const scaleY = frame.height / parent.offsetHeight || 1;
          const canX = /(auto|scroll)/.test(style.overflowX) && parent.scrollWidth > parent.clientWidth;
          const canY = /(auto|scroll)/.test(style.overflowY) && parent.scrollHeight > parent.clientHeight;
          const left = canX && (item.left < frame.left || item.right > frame.right)
            ? (item.left + item.width / 2 - frame.left - frame.width / 2) / scaleX : 0;
          const top = canY && (item.top < frame.top || item.bottom > frame.bottom)
            ? (item.top + item.height / 2 - frame.top - frame.height / 2) / scaleY : 0;
          if (left || top) parent.scrollBy({left, top, behavior: reduced ? 'instant' : 'smooth'});
        }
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
            soundRef.current('key');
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
  }, [step, paused, hidden, inView, finished, error, comment, setComment]);
  return <>
    {pointer && <div className="demo-pointer" aria-hidden="true" style={{left:pointer.x,top:pointer.y}}><span key={pointer.tap} className={pointer.tap ? 'demo-pointer-tap' : ''} /></div>}
    <div className="demo-input-shield" data-demo-finished={finished} aria-hidden="true" />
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
