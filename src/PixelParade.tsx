import {useEffect,useRef,useId} from 'react';

/** Shared clock keeps entry and exit portal pulses aligned with the riders. */
export function PixelParade({walking=false}:{walking?:boolean}){
 const uid=useId();
 const field=useRef<HTMLDivElement>(null);
 const count=7;
 useEffect(()=>{
  const host=field.current!;const riders=Array.from(host.querySelectorAll<HTMLElement>('.pixel-traveller'));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');let frame=0;

  const draw=(now:number)=>{
   const width=host.clientWidth;const mobile=width<380;const size=mobile?54:64;
   const entry=host.querySelector<HTMLElement>('.portal-entry')!;
   const exit=host.querySelector<HTMLElement>('.portal-exit')!;
   const startX=walking?entry.offsetLeft+entry.offsetWidth/2:-size/2;
   const endX=walking?width+size/2:exit.offsetLeft+exit.offsetWidth/2;
   const distance=Math.max(20,endX-startX);const duration=18;
   let pulse=0;
   riders.forEach((rider,i)=>{
    const phase=(now/1000+i*duration*2/count)%(duration*2);
    const visible=walking?phase>=duration:phase<duration;
    const age=phase%duration;
    const remaining=duration-age;
    // Begin the transfer before the rider reaches the portal rim.
    const hopDuration=walking?.5:Math.max(.9,Math.min(1.8,24/(distance/duration)));
    const entering=Math.min(1,age/hopDuration);
    const exiting=Math.max(0,1-remaining/hopDuration);
    const transfer=walking?entering:exiting;
    const hop=reduced.matches?0:-12*Math.sin(Math.PI*transfer);
    const scale=reduced.matches?1:walking?(.2+.8*Math.sin(entering*Math.PI/2)):(1-.8*exiting*exiting);
    const opacity=!visible?0:reduced.matches?1:Math.min(1,walking?age/.22:remaining/.22);
    const x=startX-size/2+(age/duration)*distance;
    rider.style.width=rider.style.height=size+'px';
    // Match the cadence to travel speed instead of sliding a fixed two-frame pose.
    rider.style.setProperty('--walk-cycle',String(Math.max(.65,Math.min(1.4,size*.34/(distance/duration))))+'s');
    rider.style.transformOrigin="50% 75%";
    rider.style.transform=`translate(${x}px,${hop}px) scale(${scale})`;
    rider.style.clipPath='none';
    rider.style.opacity=String(opacity);
    if(visible)pulse=Math.max(pulse,Math.sin(transfer*Math.PI));
   });
   host.style.setProperty('--transfer-pulse',String(reduced.matches?0:pulse));
   host.style.setProperty('--exit-glow',String(.25+pulse*.35));
   host.style.setProperty('--birth-glow',String(.25+pulse*.35));
   if(!reduced.matches)frame=requestAnimationFrame(draw);
  };
  frame=requestAnimationFrame(draw);const restart=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);};
  reduced.addEventListener('change',restart);
  return()=>{cancelAnimationFrame(frame);reduced.removeEventListener('change',restart);};
 },[count,walking]);
 return <div className={"pixel-parade-scene "+(walking?"on-foot":"on-horse")} ref={field} aria-hidden="true">
  <Portal side="entry" uid={uid}/>
  {Array.from({length:count},(_,i)=><span className="pixel-traveller" key={i}>{walking?<Colleague index={i}/>:<span className="film-parade-rider" style={{backgroundImage:`url("${import.meta.env.BASE_URL}assets/stage/team/rider-${String(i+1).padStart(2,'0')}.png")`,animationDelay:`-${i*.137}s`}}/>}</span>)}
  <Portal side="exit" uid={uid}/>
 </div>;
}

export function Portal({side,uid}:{side:'entry'|'exit';uid:string}){
 return <div className={'magic-portal portal-'+side}>
  <span className="portal-shadow"/>
  <svg viewBox="0 0 40 68" shapeRendering="crispEdges">
   <defs>
    <linearGradient id={'portal-fire-'+uid+side} x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stopColor="#8bd4ff"/><stop offset=".4" stopColor="#62beff"/><stop offset=".75" stopColor="#428bf9"/><stop offset="1" stopColor="#3476e0"/></linearGradient>
    <radialGradient id={'portal-depth-'+uid+side}><stop offset="0" stopColor="#0c142a"/><stop offset=".55" stopColor="#122442"/><stop offset=".82" stopColor="#2469b3"/><stop offset="1" stopColor="#50a5ff"/></radialGradient>
   </defs>
   <path className="portal-aura" fill="currentColor" opacity=".08" d="M12 0h16v4h8v8h4v44h-4v8h-8v4H12v-4H4v-8H0V12h4V4h8z"/>
   <path className="portal-interior" fill={'url(#portal-depth-'+uid+side+')'} d="M14 5h12v4h6v8h3v34h-3v8h-6v4H14v-4H8v-8H5V17h3V9h6z"/>
   <defs><clipPath id={'portal-window-'+uid+side}><ellipse cx="20" cy="34" rx="14" ry="28"/></clipPath></defs>
   <g clipPath={'url(#portal-window-'+uid+side+')'} shapeRendering="geometricPrecision">
    <g className="portal-swirl" fill="none" stroke="currentColor" strokeWidth="1.2">
     <path d="M20 34c-4-5 5-9 8-3s-2 16-10 11S8 20 21 17s18 21 9 32S4 45 5 26 29 2 35 22"/>
     <path opacity=".45" strokeWidth="3" d="M20 34c5 6-6 11-10 2S18 12 28 25s-5 34-17 21"/>
    </g>
   </g>
   <path className="portal-rim" fill="none" stroke={'url(#portal-fire-'+uid+side+')'} strokeWidth="1.4" d="M14 5h12v4h6v8h3v34h-3v8h-6v4H14v-4H8v-8H5V17h3V9h6z"/>
   <path className="portal-ping" fill="none" stroke="#dcecff" strokeWidth="1" d="M14 5h12v4h6v8h3v34h-3v8h-6v4H14v-4H8v-8H5V17h3V9h6z"/>
  </svg>
  <i className="portal-spark spark-one"/><i className="portal-spark spark-two"/><i className="portal-spark spark-three"/>
 </div>;
}

export function Colleague({index}:{index:number}){
 const style={backgroundImage:`url("${import.meta.env.BASE_URL}assets/stage/team/person-${String(index+1).padStart(2,'0')}.png")`};
 return <span className={'pixel-colleague individual-colleague'+(index===5?' color-restored':'')} style={{animationDelay:`-${index*.13}s`}}>
  <span className="colleague-standing" style={style}/>
  <svg className="colleague-original-face" viewBox={[
   '154 0 150 144','140 0 160 155','158 0 132 153','154 0 156 157',
   '179 0 136 151','174 0 135 138','176 0 125 140'
  ][index]}><image href={`${import.meta.env.BASE_URL}assets/stage/team/rider-${String(index+1).padStart(2,'0')}.png`} width="1000" height="1000"/></svg>
  {[1,4,6].includes(index)&&<svg className="colleague-suitcase" viewBox="0 0 14 25" shapeRendering="crispEdges"><path d="M5 0h6v10H9V2H7v8H5z" fill="#9eabb4"/><path d="M2 9h11v14H2z" fill="#615347"/><path d="M3 10h8v11H3z" fill="#9b8264"/><path d="M5 11h1v9H5zm3 0h1v9H8z" fill="#74604c"/><path d="M3 23h3v2H3zm7 0h3v2h-3z" fill="#252a31"/></svg>}
  {index===5&&<span className="colleague-leather-bag" style={style}/>}
 </span>;
}
