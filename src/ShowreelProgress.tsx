import {useEffect,useRef} from 'react';
import './showreel-progress.css';
/** One linear clock per playback; scene changes never restart the fill. */
export function ShowreelProgress({auto,active,duration,done=false}:{auto:boolean;active:boolean;duration:number;done?:boolean}) {
 const fill=useRef<HTMLSpanElement>(null),animation=useRef<Animation|null>(null);
 useEffect(()=>{
  if(!auto||!fill.current)return;
  const motion=fill.current.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration,easing:'linear',fill:'forwards'});
  motion.pause();animation.current=motion;
  return()=>{motion.cancel();animation.current=null;};
 },[auto,duration]);
 useEffect(()=>{const motion=animation.current;if(!motion)return;if(done)motion.finish();else if(active)motion.play();else motion.pause();},[active,done,auto,duration]);
 if(!auto)return null;
 return <div className="showreel-progress" aria-hidden="true"><span ref={fill}/></div>;
}
