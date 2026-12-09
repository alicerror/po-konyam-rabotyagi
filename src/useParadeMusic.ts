import {useEffect,useRef,useState} from 'react';
import musicUrl from './audio/komandirovka-recording-163543.m4a';

/** Explicit play/pause, with a single persistent track and soft fades. */
export function useParadeMusic(enabled:boolean,quiet=false){
 const audio=useRef<HTMLAudioElement|null>(null);
 const requested=useRef(false);
 const [playing,setPlaying]=useState(false);
 const allowed=useRef(enabled);allowed.current=enabled;
 const targetVolume=useRef(.16);targetVolume.current=quiet?.065:.16;
 const frame=useRef(0);
 const generation=useRef(0);
 const fade=(volume:number)=>{
  cancelAnimationFrame(frame.current);
  const player=audio.current;if(!player)return;
  const from=player.volume,start=performance.now(),duration=volume?650:900;
  const animate=(now:number)=>{
   const t=Math.min(1,(now-start)/duration),ease=t*t*(3-2*t);
   player.volume=from+(volume-from)*ease;
   if(t<1)frame.current=requestAnimationFrame(animate);
   else if(!volume)player.pause();
  };
  frame.current=requestAnimationFrame(animate);
 };
 const start=()=>{
  if(!allowed.current||document.hidden)return;
  requested.current=true;setPlaying(true);
  const attempt=++generation.current;
  if(!audio.current){const player=new Audio(musicUrl);player.loop=true;player.volume=0;player.preload='metadata';audio.current=player;}
  cancelAnimationFrame(frame.current);
  void audio.current.play().then(()=>{
   if(attempt===generation.current&&requested.current&&allowed.current)fade(targetVolume.current);
  }).catch(()=>{if(attempt===generation.current){requested.current=false;setPlaying(false);}});
 };
 const pause=()=>{requested.current=false;setPlaying(false);++generation.current;fade(0);};
 const actions=useRef({start,pause});actions.current={start,pause};
 useEffect(()=>{
  const hide=()=>{if(document.hidden){actions.current.pause();cancelAnimationFrame(frame.current);audio.current?.pause();if(audio.current)audio.current.volume=0;}};
  document.addEventListener('visibilitychange',hide);
  return()=>{document.removeEventListener('visibilitychange',hide);++generation.current;cancelAnimationFrame(frame.current);audio.current?.pause();};
 },[]);
 useEffect(()=>{if(!enabled)actions.current.pause();},[enabled]);
 useEffect(()=>{if(requested.current&&audio.current&&!audio.current.paused)fade(targetVolume.current);},[quiet]);
 return {playing,toggle:()=>requested.current?pause():start()};
}
