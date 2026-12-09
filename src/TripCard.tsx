import './trip-cards.css';
const A=import.meta.env.BASE_URL+'assets/trips-v2/';
export type TripCardData={id:string;city:string;dates:string;photo:string;archivePhoto?:string;status:string;tone:'approved'|'draft'|'past'|'pending';service?:string;serviceTone?:'approved'|'draft'|'pending';archived?:boolean};
export const tripCards:TripCardData[]=[
 {id:'kazan-ready',city:'Казань',dates:'15 дек — 17 дек',photo:'1a5dd.png',status:'Согласовано',tone:'approved',service:'Билеты оформлены',serviceTone:'approved'},
 {id:'nizhny',city:'Нижний Новгород',dates:'12 дек — 13 дек',photo:'cce8a.png',status:'Согласовано',tone:'approved',service:'Готовим документы',serviceTone:'draft'},
 {id:'petersburg',city:'Санкт-Петербург',dates:'10 дек — 12 дек',photo:'90945.png',status:'На согласовании',tone:'pending'},
 {id:'kazan-past',city:'Казань',dates:'12 авг — 17 авг',photo:'ae0a7.png',archivePhoto:'5cef3.png',status:'Уже прошла',tone:'past',archived:true},
 {id:'ufa',city:'Уфа',dates:'5 июл — 8 июл',photo:'4fcee.png',archivePhoto:'e0285.png',status:'Уже прошла',tone:'past',service:'Билеты отменены',serviceTone:'pending',archived:true},
];
export function TripCard({trip,compact=false,onOpen,onRepeat}:{trip:TripCardData;compact?:boolean;onOpen:()=>void;onRepeat?:()=>void}){
 return <article className={'journey-card '+(compact?'is-compact':'is-list')}>
 <div className="journey-photo"><button className="journey-photo-link" onClick={onOpen} aria-label={"Открыть поездку: "+trip.city}/><img src={A+(!compact&&trip.archivePhoto?trip.archivePhoto:trip.photo)} alt=""/><div className="journey-chips"><span className={'journey-chip '+trip.tone}>{trip.status}</span>{trip.service&&(!compact||!trip.archived)&&<span className={'journey-chip '+trip.serviceTone}>{trip.service}</span>}</div>{trip.archived&&!compact&&<button className="journey-repeat" aria-label={'Повторить поездку: '+trip.city} onClick={onRepeat}><img src={A+'5aee5.svg'} alt=""/></button>}</div>
 <button className="journey-caption" onClick={onOpen}><span><b>{trip.city}</b><img src={A+'7a31d.svg'} alt=""/></span><small>{trip.dates}{!compact&&' · из Москвы'}</small></button>
 </article>;
}
