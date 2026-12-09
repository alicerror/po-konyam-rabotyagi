import {playTypeUIFelt,playCameraMotion} from './typeuiTap';
import chatInUrl from './audio/chat-incoming.wav';
import chatOutUrl from './audio/chat-outgoing.wav';
import {createContext,useContext,useEffect,useRef,useState} from 'react';
import portalUrl from './audio/author-portal.wav';
import notificationUrl from './audio/incoming-notification.wav';
import paperUrl from './audio/paper-slide-soft.wav';
import tickUrl from './audio/author-tick.wav';
import keyAltUrl from './audio/screen-keyboard-alt.wav';
import keyUrl from './audio/screen-keyboard.wav';
export type SetupSound='camera'|'navigation'|'switch'|'tap'|'tick'|'key'|'keySpace'|'keyDelete'|'paper'|'sheet'|'notification'|'portal'|'chatIn'|'chatOut';
// Scenarios remain silent until the page loader has fully faded out.
export const ScenarioAudioReadyContext=createContext(true);
export const SetupSoundContext=createContext<(sound:SetupSound,duration?:number)=>void>(()=>{});
export const useSetupSound=()=>useContext(SetupSoundContext);

/** Reference-recording samples, synchronized to values rather than animation frames. */
// One portal sound per page load, even if the loader mounts again.
let loaderPortalPlayed=false;
export function useSetupSoundEngine(active:boolean,scenarioId='default'){
 const context=useRef<AudioContext|null>(null);
 const samples=useRef<Partial<Record<'switch'|'tap'|'tick'|'key'|'keyAlt'|'paper'|'sheet'|'notification'|'portal'|'chatIn'|'chatOut',AudioBuffer>>>({});
 const [unlocked,setUnlocked]=useState(false);
 const [portalReady,setPortalReady]=useState(false);
 const voices=useRef(new Set<AudioBufferSourceNode>());
 const lastKey=useRef(-Infinity);
 const lastCamera=useRef(-Infinity);
 const allowed=useRef(false),lastTick=useRef(-1);
 allowed.current=active;
 const prepare=()=>{
  if(context.current&&context.current.state!=='closed')return context.current;
  const ctx=new AudioContext();context.current=ctx;samples.current={};
  for(const [name,url] of [['tick',tickUrl],['key',keyUrl],['paper',paperUrl],['keyAlt',keyAltUrl],['notification',notificationUrl],['portal',portalUrl],['chatIn',chatInUrl],['chatOut',chatOutUrl]] as const){
   void fetch(url).then(r=>{if(!r.ok)throw new Error('Audio unavailable');return r.arrayBuffer();})
    .then(data=>ctx.decodeAudioData(data)).then(buffer=>{if(context.current===ctx){samples.current[name]=buffer;if(name==='portal')setPortalReady(true);}}).catch(()=>{if(name==='portal'&&context.current===ctx)setPortalReady(true);});
  }
  return ctx;
 };
 useEffect(()=>{
  if(new URLSearchParams(location.search).has('thumbnail'))return;
  try{prepare();}catch{setPortalReady(true);}
  return()=>{const ctx=context.current;context.current=null;void ctx?.close();};
 },[]);
 // Keep one unlocked engine while the selected scene changes; stop old samples.
 useEffect(()=>{
  for(const source of voices.current){try{source.stop();}catch{}}
  voices.current.clear();
 },[scenarioId]);
 // The selected scenario owns audio; previews and the scene beneath the loader are silent.
 useEffect(()=>{
  if(!active){void context.current?.suspend();return;}
  let alive=true;
  try{const ctx=prepare();void ctx.resume().then(()=>{if(alive)setUnlocked(ctx.state==='running');}).catch(()=>{});}catch{}
  return()=>{alive=false;};
 },[active]);
 const unlock=()=>{
  if(!active)return;
  try{const ctx=prepare();void ctx.resume().then(()=>setUnlocked(ctx.state==='running')).catch(()=>{});}catch{}
 };
 const emit=(sound:SetupSound)=>{
  const ctx=context.current;
  if(!allowed.current||document.hidden||!ctx||(ctx.state!=='running'&&scenarioId!=='loader'))return;
  if(sound==='switch'||sound==='navigation'){playTypeUIFelt(ctx);return;}
  const now=ctx.currentTime;
  if(sound==='camera'){if(now-lastCamera.current<.45)return;lastCamera.current=now;playCameraMotion(ctx);return;}
  if(sound==='tap')return;
  if(sound==='tick'&&now-lastTick.current<.045)return;
  if(sound==='tick')lastTick.current=now;
  const keyboard=sound==='key'||sound==='keySpace'||sound==='keyDelete';
  // Fast autoplay text updates must not stack 100ms samples every 55ms.
  if(keyboard){if(now-lastKey.current<.15)return;lastKey.current=now;}
  const sample=keyboard?(sound==='key'?samples.current.key:samples.current.keyAlt):(sound==='tick'||sound==='paper'||sound==='sheet'||sound==='notification'||sound==='portal'||sound==='chatIn'||sound==='chatOut'?samples.current[sound]:undefined);
  if(sample){
   if(scenarioId==='loader'){
    if(sound!=='portal'||loaderPortalPlayed)return;
    loaderPortalPlayed=true;
   }
   const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=sample;
   gain.gain.value=(sound==='chatIn'||sound==='chatOut')?.5:sound==='portal'?.55:sound==='notification'?.65:sound==='paper'?.5:sound==='sheet'?.38:keyboard?.18:sound==='tick'?.3:.55;
   source.playbackRate.value=1;
   source.connect(gain);gain.connect(ctx.destination);voices.current.add(source);source.start(now);
   source.onended=()=>{voices.current.delete(source);source.disconnect();gain.disconnect();};return;
  }
  // No synthetic replacement: a missing sample stays silent.
 };
 const play=(sound:SetupSound)=>{
  if(!allowed.current||document.hidden)return;
  if(scenarioId==='loader'&&sound!=='portal')return;
  if(sound==='tap'||sound==='sheet')return; // Buttons and sheet movement are intentionally silent.
  emit(sound);
 };
 // A first browser gesture can unlock audio even when it happens on the rail.
 useEffect(()=>{
  if(!active)return;
  const gesture=()=>unlock();
  document.addEventListener('pointerdown',gesture);
  document.addEventListener('keydown',gesture);
  return()=>{document.removeEventListener('pointerdown',gesture);document.removeEventListener('keydown',gesture);};
 },[active]);
 const pressTap=()=>{};
 return {play,pressTap,unlock,portalReady,audible:active&&unlocked};
}
