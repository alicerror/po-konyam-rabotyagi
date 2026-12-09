const fs=require('fs'),vm=require('vm'),strip=require('node:module').stripTypeScriptTypes;
const assert=require('node:assert/strict');
const states=[],refs=[],deps=[];let cursor=0,events=[],effects=[];
const react={createContext:()=>({}),useContext:()=>{},useState:init=>{let i=cursor++;if(!(i in states))states[i]=typeof init==='function'?init():init;return [states[i],v=>states[i]=v]},useRef:init=>{let i=cursor++;return refs[i]??=( {current:init})},useEffect:(fn,d)=>{let i=cursor++;if(!deps[i]||d.some((v,k)=>v!==deps[i][k])){deps[i]=d;effects.push(fn)}}};
let audioNow=1;
class Audio{get currentTime(){return audioNow} constructor(){this.state='suspended';this.destination={}} resume(){this.state='running';return Promise.resolve()} suspend(){this.state='suspended';return Promise.resolve()} close(){this.state='closed';return Promise.resolve()} decodeAudioData(){return Promise.resolve({})}createBufferSource(){return {connect(){},disconnect(){},playbackRate:{},stop(){},start:()=>events.push('sample')}}createGain(){return {gain:{},connect(){},disconnect(){}}}}
const sandbox={recordTap:()=>events.push('sample'),exports:{},require:n=>n==='react'?react:n,AudioContext:Audio,document:{hidden:false,addEventListener(){},removeEventListener(){}},location:{search:''},URLSearchParams,fetch:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}),setTimeout,clearTimeout,performance};
vm.runInNewContext(strip(fs.readFileSync('src/setupSound.tsx','utf8')).replace(/^import \{playTypeUIFelt,playCameraMotion\} from '.\/typeuiTap';/m, 'const playTypeUIFelt=()=>recordTap(),playCameraMotion=()=>recordTap();').replace(/^import \{([^}]+)\} from 'react';/m, 'const {$1}=require("react");').replace(/^import (\w+) from '[^']+';/gm,'const $1="sample";').replace(/export /g,'')+'\nexports.useSetupSoundEngine=useSetupSoundEngine;',sandbox);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function render(active=true,id='test'){cursor=0;let e=sandbox.exports.useSetupSoundEngine(active,id);effects.splice(0).forEach(fn=>fn());return e}
(async()=>{let e=render();await wait(10);e=render();assert.equal(e.audible,true,'selected scenario enables audio');e.play('notification');assert.equal(events.length,1,'selected notification plays');events=[];
e.play('camera');e.play('camera');assert.equal(events.length,1,'camera cannot stack');events=[];
e.play('switch');assert.equal(events.length,1,'one switch cue');events=[];
e.play('navigation');assert.equal(events.length,1,'one navigation cue');events=[];
e.pressTap();e.play('tap');e.play('sheet');assert.equal(events.length,0,'ordinary buttons and sheets stay silent');
e=render(true,'next-scenario');e.play('notification');assert.equal(events.length,1,'next scenario inherits unlocked engine');events=[];
e.play('key');audioNow+=.055;e.play('key');assert.equal(events.length,1,'typing does not stack');events=[];
e=render(false);e.unlock();e.play('notification');e.play('key');assert.equal(events.length,0,'inactive scenario silent');assert.equal(e.audible,false);
e=render(true);await wait(10);e=render();e.play('notification');assert.equal(events.length,1,'selected again resumes audio');
// Fullscreen/restart creates a fresh boundary, automatically active.
states.length=0;refs.length=0;deps.length=0;events=[];e=render();await wait(10);e=render();e.play('paper');assert.equal(events.length,1,'remount remains audible');
states.length=0;refs.length=0;deps.length=0;events=[];e=render(false,'hidden-scenario');await wait(10);e.unlock();e.play('notification');assert.equal(events.length,0,'thumbnail/loader-covered scenario silent');
states.length=0;refs.length=0;deps.length=0;events=[];e=render(true,'loader');await wait(10);e.unlock();await wait(5);e=render(true,'loader');e.play('notification');e.play('paper');e.play('tap');await wait(80);assert.equal(events.length,0,'loader rejects all non-portal sounds');e.play('portal');assert.equal(events.length,1,'loader plays portal');e.play('portal');audioNow+=2;e.play('portal');assert.equal(events.length,1,'portal cannot repeat after delay');states.length=0;refs.length=0;deps.length=0;e=render(true,'loader');await wait(10);e.unlock();await wait(5);e=render(true,'loader');e.play('portal');assert.equal(events.length,1,'remounted loader cannot replay portal');
console.log('PASS: selected scenario audio, inactive silence, remount audio, silent button taps, keyboard throttling, portal-only loader');})().catch(e=>{console.error(e);process.exitCode=1});
