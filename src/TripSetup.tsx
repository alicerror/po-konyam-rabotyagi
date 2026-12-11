import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import './trip-setup.css';
import {useSetupSound} from './setupSound';
export type TripSetupValue = { city: string; start: string; end: string; time: string };
export const emptySetup: TripSetupValue = { city: '', start: '', end: '', time: '' };
export const setupDate = (iso: string) => new Date(`${iso}T12:00:00`);
export const dateLabel = (iso: string, weekday = false) => iso ? setupDate(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) + (weekday ? ', '+setupDate(iso).toLocaleDateString('ru-RU',{weekday:'short'}) : '') : '';
export function rangeLabel(v: TripSetupValue) { if (!v.start || !v.end) return ''; const a=setupDate(v.start), b=setupDate(v.end); return a.getMonth()===b.getMonth() && a.getFullYear()===b.getFullYear() ? `${a.getDate()} — ${dateLabel(v.end)}` : `${dateLabel(v.start)} — ${dateLabel(v.end)}`; }
export function selectRange(start:string,end:string,day:string):[string,string] { return !start || !!end || day<start ? [day,''] : [start,day]; }
const A=`${import.meta.env.BASE_URL}assets/`;
function Wheel({value,count,onChange,label,unit,demoTarget,demoDelay=0}:{demoTarget?:number;demoDelay?:number;value:number;count:number;onChange:(v:number)=>void;label:string;unit:string}) {
 const playSound=useSetupSound();
 const ref=useRef<HTMLDivElement>(null), last=useRef(value), current=useRef(value), locked=useRef(0), drag=useRef<number|null>(null);
 current.current=value;
 useEffect(()=>{
  if(demoTarget===undefined)return;
  let frame=0;const from=current.current;const start=performance.now()+demoDelay;
  const duration=label==='Часы'?900:2700;
  const tick=(now:number)=>{const t=Math.max(0,Math.min(1,(now-start)/duration));const eased=t;onChange(Math.round(from+(demoTarget-from)*eased));if(t<1)frame=requestAnimationFrame(tick);};
  frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
 },[demoTarget,demoDelay,onChange,label]);
 const choose=(n:number)=>onChange((n%count+count)%count);
 useLayoutEffect(()=>{
  let direction=value-last.current;if(Math.abs(direction)>count/2)direction=-Math.sign(direction);last.current=value;
  if(direction)playSound('tick');
  ref.current?.querySelector('.setup-wheel-track')?.getAnimations().forEach(a=>a.cancel());
  if(direction&&!matchMedia('(prefers-reduced-motion: reduce)').matches)ref.current?.querySelector('.setup-wheel-track')?.animate([{transform:`translateY(${Math.sign(direction)*34}px)`},{transform:'translateY(-.5px)',offset:.88},{transform:'translateY(0)'}],{duration:demoTarget===undefined?440:180,easing:'cubic-bezier(.22,.65,.18,1)'});
 },[value]);
 useEffect(()=>{const el=ref.current;if(!el)return;const wheel=(e:WheelEvent)=>{e.preventDefault();if(Math.abs(e.deltaY)<2||performance.now()<locked.current)return;locked.current=performance.now()+460;choose(current.current+Math.sign(e.deltaY));};el.addEventListener('wheel',wheel,{passive:false});return()=>el.removeEventListener('wheel',wheel);},[]);
 return <div className="setup-wheel" ref={ref} role="listbox" aria-label={label} tabIndex={0} onKeyDown={e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();choose(value+(e.key==='ArrowDown'?1:-1));}}} onPointerDown={e=>{drag.current=e.clientY;e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{if(drag.current===null)return;const scale=e.currentTarget.getBoundingClientRect().height/224;const delta=(drag.current-e.clientY)/scale;if(Math.abs(delta)>=28&&performance.now()>=locked.current){locked.current=performance.now()+360;choose(current.current+Math.sign(delta));drag.current=e.clientY;}}} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}>
 <div className="setup-wheel-track">{Array.from({length:9},(_,i)=>i-4).map(offset=>{const n=(value+offset+count)%count;return <button key={offset} role="option" aria-selected={offset===0} tabIndex={-1} onClick={()=>choose(n)} style={{top:[2,15,35,62,96,130,157,177,190][offset+4],opacity:[.0512,.1488,.297,.5248,1,.5248,.297,.1488,.0512][offset+4],transform:`scaleY(${[.2,.42,.68,.9,1,.9,.68,.42,.2][offset+4]})`}}><span>{unit==='мин'?String(n).padStart(2,'0'):String(n)}</span>{offset===0&&<small>{unit}</small>}</button>;})}</div>
 </div>;
}
export function TripSetup({value,onChange,children,interactive=true,autoplay=false}:{autoplay?:boolean;interactive?:boolean;value:TripSetupValue;onChange:(v:TripSetupValue)=>void;children:ReactNode}) {
 const playSound=useSetupSound();
 const [panel,setPanel]=useState<'form'|'city'|'dates'|'time'>('form');
 const [leaving,setLeaving]=useState(false); const transition=useRef<ReturnType<typeof setTimeout>|null>(null);
 const [query,setQuery]=useState(''); const [caps,setCaps]=useState(false);
 const [start,setStart]=useState(''); const [end,setEnd]=useState('');
 const [hour,setHour]=useState(10),[minute,setMinute]=useState(30);
 const focusBack=useRef<HTMLElement|null>(null);const container=useRef<HTMLDivElement>(null);
 useEffect(()=>()=>{if(transition.current)clearTimeout(transition.current);},[]);
 const previousHeight=useRef<number|null>(null);
 useLayoutEffect(()=>{
  const sheet=container.current?.closest<HTMLElement>('.sheet');if(!sheet||previousHeight.current===null)return;
  const before=previousHeight.current;previousHeight.current=null;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   sheet.animate([{height:before+'px'},{height:sheet.offsetHeight+'px'}],{duration:440,easing:'cubic-bezier(.22,.75,.18,1)'});
   container.current?.animate([{transform:`translateY(${panel==='form'?12:38}px)`},{transform:'translateY(0)'}],{duration:440,easing:'cubic-bezier(.22,.75,.18,1)'});
  }
 },[panel]);
 function move(next:typeof panel){if(transition.current)return;previousHeight.current=container.current?.closest<HTMLElement>('.sheet')?.offsetHeight??null;setPanel(next);setLeaving(false);transition.current=setTimeout(()=>{transition.current=null;},440);requestAnimationFrame(()=>{if(autoplay)return;if(next==='form')container.current?.querySelector<HTMLElement>(`[data-setup="${panel}"]`)?.focus({preventScroll:true});else container.current?.querySelector<HTMLElement>('button')?.focus({preventScroll:true});});}
 function open(next:typeof panel){focusBack.current=document.activeElement as HTMLElement;if(next==='city')setQuery(value.city);if(next==='dates'){setStart(value.start);setEnd(value.end);}if(next==='time'){const [h,m]=(value.time||'08:25').split(':').map(Number);setHour(h);setMinute(m);}move(next);}
 function chooseDay(day:string){const [a,b]=selectRange(start,end,day);setStart(a);setEnd(b);playSound('tap');}
 function commit(patch:Partial<TripSetupValue>){onChange({...value,...patch});move('form');}
 const header=(title:string,reset?:()=>void)=><header className="setup-header"><button onClick={()=>move('form')}>Закрыть</button><b>{title}</b>{reset?<button onClick={reset}>Сбросить</button>:<span/>}</header>;
 const field=(key:'city'|'dates'|'time',label:string,text:string)=><button className={`form-field setup-field ${text?'':'is-empty'}`} data-setup={key} onClick={()=>{if(interactive)open(key);}}><small>{label}</small>{text&&<span>{text}</span>}</button>;
 const month=(year:number,index:number)=>{const count=new Date(year,index+1,0).getDate(), offset=(new Date(year,index,1).getDay()+6)%7;return <section className="setup-month" key={`${year}-${index}`}><h2>{new Date(year,index,1).toLocaleDateString('ru-RU',{month:'long'})}, {year}</h2><div className="setup-days">{Array.from({length:offset},(_,i)=><span key={`empty${i}`}/>)}{Array.from({length:count},(_,i)=>{const d=`${year}-${String(index+1).padStart(2,'0')}-${String(i+1).padStart(2,'0')}`;return <button key={d} data-date={d} style={{'--range-delay':`${start&&end?Math.max(0,(setupDate(d).getTime()-setupDate(start).getTime())/86400000)*220:0}ms`,'--range-end-delay':`${start&&end?Math.max(0,(setupDate(end).getTime()-setupDate(start).getTime())/86400000)*220+220:0}ms`} as CSSProperties} disabled={d<'2026-12-09'} aria-label={dateLabel(d)} aria-pressed={d===start||d===end} className={`${d===start?'range-start ':''}${d===end?'range-end ':''}${start&&end&&d>start&&d<end?'in-range':''}`} onClick={()=>chooseDay(d)}><span>{i+1}</span></button>;})}</div></section>;};
 return <div ref={container} className={`trip-setup setup-${panel} ${leaving?'setup-leaving':''}`} onKeyDown={e=>{if(e.key==='Escape'&&panel!=='form'){e.stopPropagation();move('form');}}}>
 {panel==='form'?<><div className="setup-fields">{field('city','Куда',value.city)}<div className="form-row">{field('dates','Когда',rangeLabel(value))}{field('time','В офисе к',value.time)}</div></div>{children}</>:<div className={`setup-panel setup-panel-${panel}`}>
 {panel==='city'&&<>{header('Куда')}<div className="setup-city-content"><div className="setup-search"><img src={A+'setup-search.svg'} alt=""/><input aria-label="Поиск города" placeholder="Город" value={query} onChange={e=>{const input=e.nativeEvent as InputEvent;if(e.target.value!==query&&!input.isComposing)playSound(input.inputType?.startsWith('delete')?'keyDelete':input.data===' '?'keySpace':'key');setQuery(e.target.value);}} onKeyDown={e=>{if(e.key==='Enter'&&'казань'.includes(query.trim().toLowerCase()))commit({city:'Казань'});}}/><button aria-label="Очистить поиск" onClick={()=>setQuery('')}><img src={A+'setup-clear.png'} alt=""/></button></div><span className="setup-route"><img src={A+'setup-route.png'} alt=""/>Сложный маршрут</span>{(!query||'казань'.includes(query.trim().toLowerCase())||query.toLowerCase()==='kzn')?<button className="setup-city-result" data-setup="select-kazan" onClick={()=>commit({city:'Казань'})}><span><b>Казань</b><small>Россия</small></span><small>KZN</small></button>:<p className="setup-no-results">Ничего не найдено</p>}</div><div className="setup-keyboard" aria-label="Экранная клавиатура"><button className="setup-suggestion" onClick={()=>setQuery('Казань')}>«{query||'Казань'}»</button>{['йцукенгшщз','фывапролд','ячсмитью'].map((row,i)=><div className={`setup-key-row key-row-${i}`} key={row}>{i===2&&<button aria-label="Заглавные буквы" onClick={()=>setCaps(!caps)}><img src={A+'setup-shift.png'} alt=""/></button>}{[...row].map(c=><button key={c} data-key={c} onClick={()=>{playSound('key');setQuery(q=>q+(!q||caps?c.toUpperCase():c));}}>{caps?c.toUpperCase():c}</button>)}{i===2&&<button aria-label="Удалить символ" onClick={()=>{if(query)playSound('keyDelete');setQuery(q=>q.slice(0,-1));}}><img src={A+'setup-delete.png'} alt=""/></button>}</div>)}<div className="setup-key-row setup-space-row"><span>123</span><button aria-label="Пробел" onClick={()=>{playSound('keySpace');setQuery(q=>q+' ');}}/><button aria-label="Найти Казань" onClick={()=>{if(!query||'казань'.includes(query.toLowerCase()))commit({city:'Казань'});}}><img src={A+'setup-return.png'} alt=""/></button></div><div className="setup-keyboard-bottom"><img src={A+'setup-globe.png'} alt=""/><img src={A+'setup-mic.png'} alt=""/></div></div></>}
 {panel==='dates'&&<>{header('Даты',()=>{setStart('');setEnd('');})}<div className="setup-date-summary"><div className={start?'':'is-empty'}>{start?<><small>Туда</small><span>{dateLabel(start,true)}</span></>:<span>Туда</span>}</div><div className={end?'':'is-empty'}>{end?<><small>Обратно</small><span>{dateLabel(end,true)}</span></>:<span>Обратно</span>}</div></div><div className="setup-week">{['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'].map(d=><span key={d}>{d}</span>)}</div><div className="setup-calendar">{month(2026,11)}{month(2027,0)}</div><footer><button className="primary" disabled={!start||!end} data-setup="apply-dates" onClick={()=>commit({start,end})}>Выбрать туда — обратно</button></footer></>}
 {panel==='time'&&<>{header('Быть в офисе к')}<div className="setup-wheels"><Wheel demoTarget={autoplay?10:undefined} demoDelay={500} label="Часы" unit="ч" count={24} value={hour} onChange={setHour}/><Wheel demoTarget={autoplay?30:undefined} demoDelay={1500} label="Минуты" unit="мин" count={60} value={minute} onChange={setMinute}/></div><footer><button className="primary" data-setup="apply-time" onClick={()=>commit({time:`${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`})}>Применить</button></footer></>}
 </div>}
 </div>;
}
