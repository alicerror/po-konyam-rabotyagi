import {useSetupSound} from './setupSound';
import { useEffect, useRef, useState } from 'react';
const A=import.meta.env.BASE_URL+'assets/recovery/';
export function RecoveryLockScreen({onOpen,active}:{onOpen:()=>void;active:boolean}){
 const playSound=useSetupSound();const soundRef=useRef(playSound);soundRef.current=playSound;
 const announced=useRef(false);
 useEffect(()=>{if(active&&!announced.current){announced.current=true;soundRef.current('notification');}},[active]);
 const [arrived,setArrived]=useState(false);
 useEffect(()=>{if(!active||arrived)return;const timer=window.setTimeout(()=>{setArrived(true);},450);return()=>clearTimeout(timer);},[active,arrived]);
 return <div className="recovery-lock" data-node-id="398:35829"><img className="recovery-wallpaper" src={A+'97b34.png'} alt=""/><p className="lock-date">Пятница, 4 декабря</p><img className="lock-time" src={A+'e49db.svg'} alt="9:41"/><div className="lock-notification-area" aria-label="Уведомления">
 <div className="lock-notifications">
 <div className={"lock-stack "+(arrived?"is-arrived":"is-waiting")}><button className="lock-notification bank-notification" onClick={onOpen} disabled={!arrived}><img className="lock-app-icon" src={A+'77fca.png'} alt=""/><span className="lock-copy"><span className="lock-notification-title"><b>Нужно заменить билеты</b><time>Сейчас</time></span><span>Условия перелёта изменились. Выберите новые билеты и отправьте изменения на согласование</span></span></button></div>
 <div className="lock-notification duck-notification"><span className="lock-avatar"><img src={A+'290c0.png'} alt=""/><img className="lock-telegram" src={A+'938f5.png'} alt=""/></span><span className="lock-copy"><b>Утка Утёныш</b><span>Выздоравливай давай бро</span></span><time>6 минут назад</time><img className="lock-thumbnail" src={A+'33308.png'} alt=""/></div>
 <div className="lock-notification team-notification"><span className="lock-avatar"><img src={A+'19b00.png'} alt=""/><img className="lock-telegram" src={A+'938f5.png'} alt=""/><img className="lock-count" src={A+'b436e.svg'} alt="4"/></span><span className="lock-copy"><span className="lock-notification-title"><b>Вводные изменились</b><time>1 час назад</time></span><b>Denis Barashevich 👁️</b><span>Финал. Правки от разработчика уже здесь</span><span className="lock-preview">Молчал-молчал, а сейчас залетел и такой: Коллеги, выяснили, что API поставщика не гарантирует актуальность стоимости билетов и гостиниц</span></span></div>
 <div className="lock-notification pinterest-notification"><img className="lock-app-icon" src={A+'8a22d.png'} alt=""/><span className="lock-copy"><b>Pinterest</b><span>Коллега, слишком круто!</span></span><time>1 час назад</time><img className="lock-thumbnail" src={A+'47fb1.png'} alt=""/></div>
 </div></div></div>;
}
