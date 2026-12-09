import {useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {DynamicIsland} from './DynamicIsland';
import './status-bar.css';
const A=import.meta.env.BASE_URL+'assets/';

/** System chrome lives outside page filters, fades and sheet stacking contexts. */
export function StatusBar({light=true,home=false}:{light?:boolean;home?:boolean}){
 const anchor=useRef<HTMLDivElement>(null);
 const [host,setHost]=useState<Element|null>(null);
 useLayoutEffect(()=>{setHost(anchor.current?.closest('.app-shell, .recovery-shell')??null);},[]);
 const bar=<div className="phone-system-chrome"><div className={`statusbar system-statusbar ${light?'light-status':'dark-status'}`} aria-label="9:41, сотовая сеть, Wi-Fi, батарея заряжена"><b>9:41</b><DynamicIsland/><div className="home-status-levels"><span className="cellular"><i/><i/><i/><i/></span><img className="asset-icon" src={A+'d5285.svg'} alt=""/><img className="asset-icon" src={A+'7f1c1.svg'} alt=""/></div></div></div>;
 return <><div ref={anchor} className={home?'system-chrome-home-anchor':'statusbar system-statusbar system-chrome-spacer'} aria-hidden="true"/>{host&&createPortal(bar,host)}</>;
}
