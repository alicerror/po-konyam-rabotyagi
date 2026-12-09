import {ScenarioAudioReadyContext,useSetupSoundEngine} from './setupSound';
import {Colleague,Portal} from './PixelParade';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import './site-loader.css';

const base=import.meta.env.BASE_URL;
const wait=(ms:number)=>new Promise(resolve=>setTimeout(resolve,ms));
const decodeImage=(url:string)=>new Promise<void>(resolve=>{
 const image=new Image();image.onload=()=>{image.decode().catch(()=>{}).then(()=>resolve());};image.onerror=()=>resolve();image.src=url;
});

/** Wait for the actual first view, including the six same-origin previews. */
async function prepareView(root:Document,alive:()=>boolean){
 const seen=new Set<string>();
 let stable=0;
 while(alive()&&stable<3){
  const documents=[root];let framesReady=true;
  for(const frame of root.querySelectorAll('iframe')){
   const doc=frame.contentDocument;
   if(!doc||doc.readyState!=='complete'||!doc.querySelector('.filmstrip'))framesReady=false;
   if(doc)documents.push(doc);
  }
  const urls=new Set<string>();
  for(const doc of documents){
   for(const img of doc.images)if(img.currentSrc||img.src)urls.add(img.currentSrc||img.src);
   for(const element of doc.querySelectorAll('*')){
    const background=doc.defaultView?.getComputedStyle(element).backgroundImage||'';
    for(const match of background.matchAll(/url\(["']?([^"')]+)["']?\)/g))urls.add(match[1]);
   }
  }
  const fresh=[...urls].filter(url=>!seen.has(url));fresh.forEach(url=>seen.add(url));
  await Promise.all([...fresh.map(decodeImage),...documents.map(doc=>doc.fonts.ready)]);
  stable=framesReady&&fresh.length===0?stable+1:0;
  await wait(120);
 }
}

export function SiteLoader({children}:{children:ReactNode}){
 const [ready,setReady]=useState(false),[gone,setGone]=useState(false),[slow,setSlow]=useState(false),[artReady,setArtReady]=useState(false);
 const sound=useSetupSoundEngine(!gone,'loader');
 useEffect(()=>{
  if(gone)return;
  const unlock=()=>soundRef.current.unlock();
  document.addEventListener('pointerdown',unlock);
  document.addEventListener('keydown',unlock);
  return()=>{document.removeEventListener('pointerdown',unlock);document.removeEventListener('keydown',unlock);};
 },[gone]);
 const journeyReady=artReady&&sound.portalReady;
 const portalAttempted=useRef(false);
 const soundRef=useRef(sound);soundRef.current=sound;
 useEffect(()=>{
  if(!journeyReady)return;
  soundRef.current.unlock();
  const timer=setTimeout(()=>{
   if(portalAttempted.current)return;
   portalAttempted.current=true;
   soundRef.current.play('portal');
  },1380);
  return()=>clearTimeout(timer);
 },[journeyReady]);
 useEffect(()=>{
  let active=true;const alive=()=>active;
  const slowTimer=setTimeout(()=>{if(active)setSlow(true);},12000);
  const art=Promise.all(['rider-05.png','person-05.png'].map(file=>decodeImage(`${base}assets/stage/team/${file}`))).then(()=>{if(active)setArtReady(true);});
  Promise.all([prepareView(document,alive),art,...Array.from({length:7},(_,i)=>decodeImage(`${base}assets/stage/team/person-${String(i+1).padStart(2,'0')}.png`))]).then(()=>{if(active)setReady(true);});
  return()=>{active=false;clearTimeout(slowTimer);};
 },[]);
 const [journeyDone,setJourneyDone]=useState(false);
 useEffect(()=>{if(!journeyReady)return;const timer=setTimeout(()=>setJourneyDone(true),3200);return()=>clearTimeout(timer);},[journeyReady]);
 const reveal=ready&&journeyDone;
 useEffect(()=>{if(!reveal)return;const timer=setTimeout(()=>setGone(true),600);return()=>clearTimeout(timer);},[reveal]);
 useEffect(()=>{if(gone)window.dispatchEvent(new Event('site-ready'));},[gone]);
 return <>
  <div className={'site-content'+(reveal?' is-ready':'')} inert={!reveal} aria-hidden={!reveal}><ScenarioAudioReadyContext.Provider value={gone}>{children}</ScenarioAudioReadyContext.Provider></div>
  {!gone&&<div className={'site-loader'+(reveal?' is-leaving':'')} role="status" aria-label="Загружаем поездку" aria-live="polite">
   <div className={'loader-journey'+(journeyReady?' is-animated':'')} aria-hidden="true">
    <span className="loader-rider" style={{backgroundImage:`url("${base}assets/stage/team/rider-05.png")`}}/>
    <div className="loader-portal"><Portal side="entry" uid="site-loader"/></div>
    <span className="loader-colleague"><Colleague index={4}/></span>
   </div>
   {slow&&<button className="loader-continue" onClick={()=>{setReady(true);setJourneyDone(true);}}>Продолжить просмотр</button>}
  </div>}
 </>;
}
