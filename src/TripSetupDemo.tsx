import {RotateCcw} from 'lucide-react';
import {RestartProgress} from './RestartProgress';
import {useReelProgress} from './useReelProgress';
import {useShowreelFocus} from './useShowreelFocus';
import {useEffect,useRef,useState} from 'react';
import {TripApp} from './App';
import {ShowreelMode} from './ShowreelMode';
import './trip-setup-demo.css';
const A=import.meta.env.BASE_URL+'assets/';
const steps=[
 {selector:'[data-setup="city"]',wait:0,camera:'field'},
 {selector:'.setup-search input',wait:500,camera:'wide'},
 ...['к','а','з','а','н','ь'].map((key,i)=>({selector:`[data-key="${key}"]`,wait:i===0?500:100,camera:'wide',typing:true})),
 {selector:'[data-setup="select-kazan"]',wait:600,camera:'wide'},
 {selector:'[data-setup="dates"]',wait:500,camera:'wide'},
 {selector:'[data-date="2026-12-15"]',wait:600,camera:'dates'},
 {selector:'[data-date="2026-12-17"]',wait:600,camera:'dates'},
 {selector:'[data-setup="apply-dates"]',wait:650,camera:'dates'},
 {selector:'[data-setup="time"]',wait:500,camera:'field'},
 {selector:'.setup-wheel[aria-label="Часы"]',wait:200,camera:'time',view:true,duration:1000},
 {selector:'.setup-wheel[aria-label="Минуты"]',wait:100,camera:'time',view:true,duration:3000},
 {selector:'[data-setup="apply-time"]',wait:350,camera:'time'},
] as {selector:string;wait:number;camera:string;typing?:boolean;view?:boolean;duration?:number}[];
const noop=()=>{};
export function TripSetupDemo(){
 const root=useRef<HTMLElement>(null);
 const [auto,setAuto]=useState(!new URLSearchParams(location.search).has('thumbnail')),[run,setRun]=useState(0),[step,setStep]=useState(0),[visible,setVisible]=useState(false);
 const [camera,setCamera]=useState('wide');
 const [hidePointer,setHidePointer]=useState(false);
 const [pointer,setPointer]=useState({left:200,top:450,tap:false});
 const {active,activate}=useShowreelFocus('trip-setup-demo',()=>reset(false));
 const reset=(play:boolean)=>{setHidePointer(false);setCamera('wide');setAuto(play);setRun(r=>r+1);setStep(0);setPointer({left:200,top:450,tap:false});};
 useReelProgress('trip-setup-demo',active&&auto&&visible,step,steps.length,run,steps.reduce((sum,s)=>sum+s.wait+(s.duration??(s.typing?90:s.camera==='field'?1900:s.camera==='dates'?1200:650))+(s.view?0:s.typing?60:220),0));
 const restart=(play:boolean)=>{activate();reset(play);};
 useEffect(()=>{const el=root.current;if(!el)return;const observer=new IntersectionObserver(([entry])=>{setVisible(entry.isIntersecting);el.dataset.visible=String(entry.isIntersecting);},{threshold:.3});observer.observe(el);return()=>observer.disconnect();},[]);
 useEffect(()=>{
  if(!active||!auto||!visible||step>=steps.length)return;
  let click=0,gesture=0,press=0,measureTimer=0;
  const timer=window.setTimeout(()=>{
   const shell=root.current?.querySelector<HTMLElement>('.recovery-shell');
   const target=shell?.querySelector<HTMLElement>(steps[step].selector);
   if(!shell||!target)return;
   setCamera(steps[step].camera);setHidePointer(false);
   const measure=()=>{
    const a=shell.getBoundingClientRect(),b=target.getBoundingClientRect(),scale=a.width/shell.offsetWidth;
    setPointer({left:Math.max(0,Math.min(shell.offsetWidth-44,(b.left+b.width/2-a.left)/scale-22)),top:Math.max(0,Math.min(shell.offsetHeight-44,(b.top+b.height/2-a.top)/scale-22)),tap:false});
   };
   measure();
   // The sheet is still entering on the first frame: measure again once it settles.
   if(steps[step].camera==='field')measureTimer=window.setTimeout(measure,650);
   const current=steps[step];
   if(current.view)gesture=window.setTimeout(()=>setPointer(p=>({...p,top:p.top-55,tap:false})),150);
   click=window.setTimeout(()=>{
    if(current.view){setStep(s=>s+1);return;}
    setPointer(p=>({...p,tap:true}));
    press=window.setTimeout(()=>{target.click();if(target instanceof HTMLInputElement)target.focus({preventScroll:true});if(current.selector.includes('data-date'))setHidePointer(true);if(current.selector.includes('data-setup'))setCamera('wide');setPointer(p=>({...p,tap:false}));setStep(s=>s+1);},current.typing?60:220);
   },current.duration??(current.typing?90:current.camera==='field'?1900:current.camera==='dates'?1200:650));
  },steps[step].wait);
  return()=>{clearTimeout(timer);clearTimeout(click);clearTimeout(gesture);clearTimeout(press);clearTimeout(measureTimer);};
 },[active,auto,visible,step,run]);
 return <section onPointerDownCapture={activate} onKeyDownCapture={activate} data-playback-active={active&&auto} ref={root} className="booking-recovery setup-demo" id="trip-setup-demo" data-camera={auto?camera:'wide'} aria-label="Настройка поездки">
 <div className="recovery-story"><div className="showreel-heading"><h2>Куда и когда едем</h2><ShowreelMode auto={auto} onChange={restart}/></div><p>Выберите город, даты поездки и время, к которому нужно быть в офисе.</p></div>
 <div className="recovery-device-area"><button className="showreel-play-area" aria-label="Запустить автопоказ сценария" onClick={()=>restart(true)}/><button className="showreel-reload" onClick={()=>restart(auto)} aria-label="Начать заново"><RestartProgress id="trip-setup-demo" enabled={auto}/><RotateCcw size={18}/></button><div className="recovery-device"><div className="recovery-shell setup-demo-shell"><TripApp key={run} setupOnly setupAutoplay={auto} demo onExit={noop} onReplay={noop} onStart={noop}/>{auto&&<div className="setup-demo-shield"/>}{active&&auto&&visible&&step<steps.length&&<span aria-hidden="true" className={'recovery-pointer'+(pointer.tap?' is-tapping':'')} style={{left:pointer.left,top:pointer.top,opacity:hidePointer?0:undefined}}/>}</div><img className="recovery-bezel" src={A+'iphone-18-pro-silver.png'} alt=""/></div></div>
 </section>;
}
