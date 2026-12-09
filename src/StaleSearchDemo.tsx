import {useAutoplayCamera} from './useAutoplayCamera';
import {RotateCcw} from 'lucide-react';
import {RestartProgress} from './RestartProgress';
import {useReelProgress} from './useReelProgress';
import {useShowreelFocus} from './useShowreelFocus';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {TripApp,Sheet} from './App';
import {FlightPicker} from './FlightPicker';
import {StatusBar} from './StatusBar';
import {ShowreelMode} from './ShowreelMode';
import {ScreenLoader} from './ScreenLoader';
import {UnavailableFlight} from './UnavailableFlight';
import {outboundFlights,returnFlights,type ManualFlight,type ManualPair} from './manualFlights';
import './stale-search-demo.css';
const A=import.meta.env.BASE_URL+'assets/';
const noop=()=>{};
type View='results'|'stale'|'refreshing'|'updated'|'return'|'confirm';
export function StaleSearchDemo(){
 const root=useRef<HTMLElement>(null);
 const [auto,setAuto]=useState(!new URLSearchParams(location.search).has('thumbnail')),[visible,setVisible]=useState(false),[view,setView]=useState<View>('results'),[run,setRun]=useState(0);
 const [pointer,setPointer]=useState({left:270,top:380,tap:false});
 const pointerPosition=useRef({left:270,top:380});
 const [scrolling,setScrolling]=useState(false);
 const [outbound,setOutbound]=useState(outboundFlights[2]);
 const [failed,setFailed]=useState<string|null>(null),[unavailable,setUnavailable]=useState(false);
 const [pair,setPair]=useState<ManualPair|null>(null);
 const [reasons,setReasons]=useState<Record<string,string>>({});
 const [confirmed,setConfirmed]=useState(false);
 const [submitted,setSubmitted]=useState(false);
 const {active,activate}=useShowreelFocus('stale-search-demo',()=>reset(false));
 const reset=(play:boolean)=>{setAuto(play);setView('results');setScrolling(false);pointerPosition.current={left:270,top:380};setPointer({left:270,top:380,tap:false});setOutbound(outboundFlights[2]);setFailed(null);setUnavailable(false);setPair(null);setReasons({});setConfirmed(false);setSubmitted(false);setRun(n=>n+1);};
 const restart=(play:boolean)=>{activate();reset(play);};
 useReelProgress('stale-search-demo',active&&auto&&visible,submitted?8:confirmed?7:view==='confirm'?6:unavailable?4:view==='return'?3:view==='updated'?2:view==='refreshing'?1.5:view==='stale'?1:0,8,run,2100+900+[3000,1100,1100,3400,1600,1600].reduce((sum,wait)=>sum+wait+620+320+260,0)+1090);
 // Only the unavailable-ticket sheet needs emphasis; search and confirmation stay wide.
 const cameraSelector=unavailable?'.sheet':null;
 useAutoplayCamera('#stale-search-demo .recovery-device',active&&auto&&visible&&unavailable,String(unavailable),()=>cameraSelector?root.current?.querySelector<HTMLElement>(cameraSelector)??null:null,{scale:1.13,duration:1200,clearance:32,edge:'bottom'});
 const refresh=()=>setView('refreshing');
 const chooseReturn=(f:ManualFlight,reason?:string)=>{setUnavailable(false);setPair({outboundId:outbound.id,returnId:f.id,justifications:reason?{...reasons,[f.id]:reason}:reasons});setView('confirm');};
 const attemptReturn=(f:ManualFlight,reason?:string)=>{if(!failed){setFailed(f.id);setUnavailable(true);}else chooseReturn(f,reason);};
 useLayoutEffect(()=>{const shell=root.current?.querySelector<HTMLElement>('.stale-search-shell'),header=shell?.querySelector<HTMLElement>('.flight-search');if(!shell||!header)return;const fit=()=>{const s=shell.getBoundingClientRect(),h=header.getBoundingClientRect();shell.style.setProperty('--stale-content-top',((h.bottom-s.top)/(s.width/shell.offsetWidth)+12)+'px');};const observer=new ResizeObserver(fit);observer.observe(header);fit();return()=>observer.disconnect();},[run,view]);
 useEffect(()=>{const el=root.current;if(!el)return;const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.25});observer.observe(el);return()=>observer.disconnect();},[]);
 useEffect(()=>{
  if(!active||!visible)return;
  if(view==='results'){const timer=setTimeout(()=>setView('stale'),auto?2100:4000);return()=>clearTimeout(timer);}
  if(view==='refreshing'){const timer=setTimeout(()=>setView('updated'),900);return()=>clearTimeout(timer);}
 },[active,view,auto,visible,run]);
 useEffect(()=>{
  if(!active||!auto||!visible||view!=='results')return;
  const list=root.current?.querySelector<HTMLElement>('.flight-results');if(!list)return;
  let frame=0;const start=performance.now();
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  setScrolling(true);
  const animate=(now:number)=>{
   const t=Math.min(1,(now-start)/1600),travel=(1-Math.cos(2*Math.PI*t))/2;
   list.scrollTop=160*travel;
   const position={left:270,top:420-110*travel};
   pointerPosition.current=position;setPointer({...position,tap:false});
   if(t<1)frame=requestAnimationFrame(animate);else setScrolling(false);
  };
  frame=requestAnimationFrame(animate);return()=>{cancelAnimationFrame(frame);setScrolling(false);};
 },[active,auto,visible,view,run]);
 // One cancellable timeline synchronizes the finger, local scrolling and the tap.
 useEffect(()=>{
  if(!active||!auto||!visible)return;
  const selector=view==='stale'?'.stale-search-copy .primary':view==='updated'?'.flight-results-list .manual-flight-card':view==='return'?(unavailable?'.unavailable-carousel .manual-flight-card':'.flight-results-list .manual-flight-card:nth-of-type(5)'):view==='confirm'&&!submitted?(confirmed?'.scroll-screen .sticky-action .primary':'.ticket-details-screen .primary'):null;
  if(!selector)return;
  const shell=root.current?.querySelector<HTMLElement>('.recovery-shell');if(!shell)return;
  let cancelled=false,frame=0,started=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion=(duration:number,update:(t:number)=>void)=>new Promise<void>(resolve=>{
   const start=performance.now();
   const tick=(now:number)=>{if(cancelled)return;const t=Math.min(1,(now-start)/Math.max(1,duration));update(t);if(t<1)frame=requestAnimationFrame(tick);else resolve();};
   frame=requestAnimationFrame(tick);
  });
  const ease=(t:number)=>t*t*(3-2*t);
  const point=(left:number,top:number)=>{const position={left:Math.max(12,Math.min(shell.clientWidth-56,left)),top:Math.max(70,Math.min(shell.clientHeight-66,top))};pointerPosition.current=position;setPointer({...position,tap:false});};
  const center=(target:HTMLElement)=>{const a=shell.getBoundingClientRect(),b=target.getBoundingClientRect(),scale=a.width/shell.offsetWidth;return {left:(b.left+b.width/2-a.left)/scale-22,top:(b.top+b.height/2-a.top)/scale-22};};
  const glide=async(left:number,top:number,duration=620)=>{const from={...pointerPosition.current};await motion(reduced?1:duration,t=>point(from.left+(left-from.left)*ease(t),from.top+(top-from.top)*ease(t)));};
  const play=async(target:HTMLElement)=>{
   await motion(unavailable?3400:view==='stale'?3000:view==='confirm'?1600:1100,()=>{});
   if(cancelled)return;
   for(let p=target.parentElement;p&&p!==shell;p=p.parentElement){
    if(p.scrollHeight<=p.clientHeight||!/(auto|scroll)/.test(getComputedStyle(p).overflowY))continue;
    const a=p.getBoundingClientRect(),b=target.getBoundingClientRect(),scale=a.height/p.offsetHeight;
    const delta=b.bottom>a.bottom?(b.bottom-a.bottom+32)/scale:b.top<a.top?(b.top-a.top-24)/scale:0;
    const from=p.scrollTop,to=Math.max(0,Math.min(p.scrollHeight-p.clientHeight,from+delta));
    if(Math.abs(to-from)<1)continue;
    const sr=shell.getBoundingClientRect(),unit=sr.width/shell.offsetWidth;
    const fingerX=(a.left+a.width*.72-sr.left)/unit-22;
    const fingerY=(a.top+a.height*.7-sr.top)/unit-22;
    await glide(fingerX,fingerY,240);if(cancelled)return;
    setScrolling(true);
    const scrollElement=p;
    await motion(reduced?1:850,t=>{const q=ease(t);scrollElement.scrollTop=from+(to-from)*q;point(fingerX,fingerY-125*q*Math.sign(to-from));});
    if(cancelled)return;setScrolling(false);
   }
   const destination=center(target);await glide(destination.left,destination.top);if(cancelled)return;
   // Let the finger visibly settle on the control before pressing it.
   await motion(reduced?1:320,()=>{});if(cancelled)return;
   setPointer(p=>({...p,tap:true}));
   await motion(reduced?1:260,()=>{});if(cancelled)return;
   target.click();if(view==='confirm'){if(confirmed)setSubmitted(true);else setConfirmed(true);}
  };
  const schedule=()=>{const target=shell.querySelector<HTMLElement>(selector);if(!target||started)return;started=true;observer.disconnect();void play(target);};
  const observer=new MutationObserver(schedule);observer.observe(shell,{childList:true,subtree:true});schedule();
  return()=>{cancelled=true;cancelAnimationFrame(frame);observer.disconnect();setScrolling(false);};
 },[active,auto,visible,view,unavailable,confirmed,submitted,run]);
 return <section onPointerDownCapture={activate} onKeyDownCapture={activate} data-playback-active={active&&auto} ref={root} id="stale-search-demo" className="booking-recovery stale-search-demo" aria-label="Поиск устарел, а обратный билет недоступен">
 <div className="recovery-story"><div className="showreel-heading"><h2>Поиск устарел, а обратный билет недоступен</h2><ShowreelMode auto={auto} onChange={restart}/></div></div>
 <div className="recovery-device-area"><button className="showreel-play-area" aria-label="Запустить автопоказ сценария" onClick={()=>restart(true)}/><button className="showreel-reload" onClick={()=>restart(auto)} aria-label="Начать заново"><RestartProgress id="stale-search-demo" enabled={auto}/><RotateCcw size={18}/></button><div className="recovery-device"><div className={'recovery-shell stale-search-shell setup-demo-shell stale-search-'+view}>
 {view==='confirm'&&pair?<TripApp key={run} searchPair={pair} demo onExit={noop} onReplay={noop} onStart={noop}/>:<>
 <FlightPicker key={run+':'+(view==='return'?'return':view==='updated'?'updated':'initial')} isolatedSearch excludedFlightId={view==='return'?failed??undefined:undefined} demoFlights={view==='return'?returnFlights:view==='updated'?outboundFlights.slice(2):outboundFlights} tripTitle="Казань" direction={view==='return'?'return':'outbound'} outbound={outbound} chrome={<StatusBar/>} onBack={()=>{if(view==='return')setView('updated');else restart(auto);}} onChoose={(f,reason)=>{if(reason)setReasons(r=>({...r,[f.id]:reason}));if(view==='results'){setView('stale');return;}if(view==='return')attemptReturn(f,reason);else {setOutbound(f);setView('return');}}} renderSheet={(children,close)=><Sheet onClose={close}>{children}</Sheet>}/>
 {(view==='stale'||view==='refreshing')&&<div className="stale-search-panel"><div className="stale-search-art"><img src={A+'flight-search-stale.png'} alt=""/></div><div className="stale-search-copy"><h2>Результаты поиска могли устареть</h2><p>Обновите поиск авиабилетов, чтобы увидеть актуальные предложения</p><button className="primary" onClick={refresh}>Обновить поиск</button></div></div>}
 {view==='refreshing'&&<ScreenLoader label="Обновляем поиск"/>}
 {unavailable&&<Sheet label="Рейс недоступен" onClose={()=>setUnavailable(false)}><UnavailableFlight direction="return" flights={[returnFlights[2],returnFlights[0]].filter(f=>f.id!==failed)} onAll={()=>setUnavailable(false)} onLater={()=>{setUnavailable(false);setView('updated');}} onChoose={chooseReturn}/></Sheet>}
 </>}
 {auto&&<div className="setup-demo-shield"/>}{active&&auto&&visible&&view!=='refreshing'&&<span aria-hidden="true" className={'recovery-pointer stale-pointer'+(pointer.tap?' is-tapping':'')+(scrolling?' is-scrolling':'')} style={{left:pointer.left,top:pointer.top}}/>}
 </div><img className="recovery-bezel" src={A+'iphone-18-pro-silver.png'} alt=""/></div></div></section>;
}
