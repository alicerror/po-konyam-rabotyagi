import {useRef, useState, type ReactNode} from 'react';
import {tripCards} from './TripCard';
import './documents.css';
import './document-hub.css';

const A = import.meta.env.BASE_URL + 'assets/document-hub/';
const personal = [
  {name:'Паспорт РФ', icon:'9ad07', color:'#c2255c'},
  {name:'СНИЛС', icon:'dac24', color:'#51cf66'},
  {name:'ИНН', icon:'dac24', color:'#fd7e14'},
];
const orders = tripCards.filter(trip => ['kazan-ready','nizhny'].includes(trip.id));
function Icon({name}:{name:string}) { return <img src={`${A}${name}.svg`} width="24" height="24" alt=""/>; }

export function DocumentHub({chrome, navigation, message, renderSheet}:{
  chrome:ReactNode; navigation:ReactNode; message:(text:string)=>void;
  renderSheet:(children:ReactNode, close:()=>void)=>ReactNode;
}) {
  const [preview,setPreview] = useState<{title:string;details:string}|null>(null);
  const upload = useRef<HTMLInputElement>(null);
  const scan = useRef<HTMLInputElement>(null);
  const signing = useRef<HTMLElement>(null);
  return <div className="screen documents-screen document-hub">
    {chrome}
    <main className="document-hub-scroll">
      <section className="personal-documents" aria-labelledby="personal-title">
        <h2 id="personal-title">Личные документы</h2>
        <div className="personal-document-list">{personal.map(doc => <button className="personal-document" key={doc.name} onClick={()=>setPreview({title:doc.name,details:'Антон Черногоров'})}>
          <span style={{background:doc.color}}><Icon name={doc.icon}/></span>
          <div>{doc.name}<small>Антон Черногоров</small></div>
        </button>)}</div>
      </section>
      <button className="secondary document-hub-add" onClick={()=>upload.current?.click()}>Добавить документ</button>
      <div className="documents-shortcuts">
        {([['224ca','Загрузить',()=>upload.current?.click()],['eb418','Сканировать',()=>scan.current?.click()],['eed18','Чек',()=>upload.current?.click()],['31bea','Подписать',()=>{signing.current?.scrollIntoView({block:'nearest',behavior:'smooth'});signing.current?.focus({preventScroll:true});}]] as const).map(([icon,label,action])=><button key={label} onClick={action}><span><Icon name={icon}/></span>{label}</button>)}
      </div>
      <section className="documents-card" ref={signing} tabIndex={-1} aria-labelledby="signing-title">
        <h2 id="signing-title">На подписание</h2>
        <div className="document-rows">{orders.map(trip=><button className="document-row" key={trip.id} onClick={()=>setPreview({title:'Приказ о командировке',details:`${trip.city} • ${trip.dates}`})}>
          <span className="document-icon"><Icon name="c6b6b"/><i aria-label="Новый документ"/></span>
          <span className="document-copy">Приказ о командировке<small>{trip.city} • {trip.dates}</small></span>
          <Icon name="309bd"/>
        </button>)}</div>
      </section>
    </main>
    {navigation}
    <input ref={upload} type="file" accept="application/pdf,image/*" hidden onChange={e=>{if(e.target.files?.[0]) message(`Выбран документ: ${e.target.files[0].name}`);e.target.value='';}}/>
    <input ref={scan} type="file" accept="image/*" capture="environment" hidden onChange={e=>{if(e.target.files?.[0]) message(`Выбран снимок: ${e.target.files[0].name}`);e.target.value='';}}/>
    {preview && renderSheet(<div className="document-hub-preview"><h2>{preview.title}</h2><p>{preview.details}</p><p className="document-hub-note">{preview.title==='Приказ о командировке'?'На подписание. Сервис подписания пока не подключён.':'Данные документа в демонстрации не заполнены.'}</p><button className="primary" onClick={()=>setPreview(null)}>Закрыть</button></div>,()=>setPreview(null))}
  </div>;
}
