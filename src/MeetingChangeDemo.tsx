import {RotateCcw} from 'lucide-react';
import {RestartProgress} from './RestartProgress';
import {useReelProgress} from './useReelProgress';
import {useShowreelFocus} from './useShowreelFocus';
import {useEffect,useRef,useState} from 'react';
import {TripApp} from './App';
import {ShowreelMode} from './ShowreelMode';
const A=import.meta.env.BASE_URL+'assets/';
const noop=()=>{};
const steps=[
 {selector:'.sent-screen .travel-agent',wait:700,camera:'manager'},
 {selector:'.chat-replacement .primary',wait:1200,camera:'replace'},
 {selector:'.flight-results-list .manual-flight-card',wait:1400,camera:'wide'},
 {selector:'.change-review .sticky-action .primary',wait:1400,camera:'wide'},
];

export function MeetingChangeDemo(){
 const root=useRef<HTMLElement>(null);
 const [auto,setAuto]=useState(!new URLSearchParams(location.search).has('thumbnail')),[run,setRun]=useState(0),[step,setStep]=useState(0),[visible,setVisible]=useState(false);
 const [camera,setCamera]=useState('wide');
 const [pointer,setPointer]=useState({left:180,top:380,tap:false});
 const {active,activate}=useShowreelFocus('meeting-change-demo',()=>reset(false));
 const reset=(play:boolean)=>{setCamera('wide');setAuto(play);setRun(r=>r+1);setStep(0);setPointer({left:180,top:380,tap:false});};
 useReelProgress('meeting-change-demo',active&&auto&&visible,step,steps.length,run,steps.reduce((sum,s)=>sum+s.wait+(s.camera==='wide'?700:1800)+180,0)+5*850+650);
 const restart=(play:boolean)=>{activate();reset(play);};
 useEffect(()=>{const el=root.current;if(!el)return;const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.3});observer.observe(el);return()=>observer.disconnect();},[]);
 useEffect(()=>{
  if(!active||!auto||!visible||step>=steps.length)return;
  let move=0,click=0,timer=0,press=0;
  const shell=root.current?.querySelector<HTMLElement>('.recovery-shell');
  if(!shell)return;
  const perform=()=>{
   const shell=root.current?.querySelector<HTMLElement>('.recovery-shell');
   const target=shell?.querySelector<HTMLElement>(steps[step].selector);
   if(!shell||!target)return;
   for(let parent=target.parentElement;parent&&parent!==shell;parent=parent.parentElement){
    if(parent.scrollHeight>parent.clientHeight&&/(auto|scroll)/.test(getComputedStyle(parent).overflowY)){
     const p=parent.getBoundingClientRect(),c=target.getBoundingClientRect(),scale=p.height/parent.offsetHeight;
     if(c.bottom>p.bottom)parent.scrollBy({top:(c.bottom-p.bottom+16)/scale,behavior:'smooth'});
     else if(c.top<p.top)parent.scrollBy({top:(c.top-p.top-16)/scale,behavior:'smooth'});
    }
   }
   const measure=()=>{const a=shell.getBoundingClientRect(),b=target.getBoundingClientRect(),scale=a.width/shell.offsetWidth;setPointer({left:Math.max(22,Math.min(358,(b.left+b.width/2-a.left)/scale))-22,top:Math.max(90,Math.min(800,(b.top+b.height/2-a.top)/scale))-22,tap:false});};
   setCamera(steps[step].camera);
   measure();move=window.setTimeout(measure,300);
   click=window.setTimeout(()=>{setPointer(p=>({...p,tap:true}));press=window.setTimeout(()=>{setCamera('wide');target.click();setStep(s=>s+1);},180);},steps[step].camera==='wide'?700:1800);
  };
  // Wait for the message/card itself, then give the reviewer time to read it.
  const schedule=()=>{if(!shell.querySelector(steps[step].selector))return;observer.disconnect();timer=window.setTimeout(perform,steps[step].wait);};
  const observer=new MutationObserver(schedule);
  observer.observe(shell,{childList:true,subtree:true});
  schedule();
  return()=>{observer.disconnect();clearTimeout(timer);clearTimeout(move);clearTimeout(click);clearTimeout(press);};
 },[active,auto,visible,step,run]);
 return <section onPointerDownCapture={activate} onKeyDownCapture={activate} data-playback-active={active&&auto} ref={root} className="booking-recovery setup-demo meeting-change-demo" id="meeting-change-demo" data-camera={auto?camera:'wide'} aria-label="Заявка отправлена, но вас ждут в другое время">
 <div className="recovery-story"><div className="showreel-heading"><h2>Заявка отправлена, но вас ждут в другое время</h2><ShowreelMode auto={auto} onChange={restart}/></div></div>
 <div className="recovery-device-area"><button className="showreel-play-area" aria-label="Запустить автопоказ сценария" onClick={()=>restart(true)}/><button className="showreel-reload" onClick={()=>restart(auto)} aria-label="Начать заново"><RestartProgress id="meeting-change-demo" enabled={auto}/><RotateCcw size={18}/></button><div className="recovery-device"><div className="recovery-shell setup-demo-shell"><TripApp key={run} changeScenario changeAutoplay={auto} demo onExit={noop} onReplay={noop} onStart={noop}/>{auto&&<div className="setup-demo-shield"/>}{active&&auto&&visible&&step<steps.length&&<span aria-hidden="true" className={'recovery-pointer'+(pointer.tap?' is-tapping':'')} style={{left:pointer.left,top:pointer.top}}/>}</div><img className="recovery-bezel" src={A+'iphone-18-pro-silver.png'} alt=""/></div></div>
 </section>;
}
