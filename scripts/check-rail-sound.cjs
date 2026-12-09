const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
let count=0,created=0;const cleanups=[];
class Audio{constructor(){created++;this.state='suspended'}resume(){this.state='running';return Promise.resolve()}close(){return Promise.resolve()}}
const sandbox={exports:{},AudioContext:Audio,document:{hidden:false,addEventListener(){},removeEventListener(){}},performance,useRef:value=>({current:value}),useEffect:fn=>cleanups.push(fn()),playTypeUITick:()=>count++};
const code=stripTypeScriptTypes(fs.readFileSync('src/useRailSound.ts','utf8')).replace(/^import .*;$/gm,'').replace('export function','function');
vm.runInNewContext(code+'\nexports.useRailSound=useRailSound;',sandbox);
const blocked=sandbox.exports.useRailSound(false);blocked.arm();blocked.cross(0,1);assert.equal(created,0);
const rail=sandbox.exports.useRailSound(true);rail.cross(0,1);assert.equal(count,0);assert.equal(created,0);
rail.arm();rail.cross(0,1);assert.equal(count,1);rail.cross(1,1);assert.equal(count,1,'no repeat within same card');rail.cross(1,5);assert.equal(count,5,'fast scroll ticks every crossed card');rail.cross(5,3);assert.equal(count,7,'reverse scroll ticks too');sandbox.document.hidden=true;rail.cross(0,1);assert.equal(count,7);
cleanups.forEach(fn=>fn());sandbox.document.hidden=false;rail.cross(0,1);assert.equal(count,7);
console.log('PASS: rail silent before interaction/during loading, ticks on every crossed card including fast/reverse scroll, silent when hidden/unmounted');

(async()=>{
 let release;
 Audio.prototype.resume=function(){return new Promise(resolve=>{release=()=>{this.state='running';resolve()}})};
 const delayed=sandbox.exports.useRailSound(true);
 const before=count;delayed.arm();delayed.cross(0,1);
 assert.equal(count,before,'wait for asynchronous browser unlock');
 release();await Promise.resolve();
 assert.equal(count,before+1,'first crossing survives pending resume');
 console.log('PASS: asynchronous audio resume preserves first scenario tick');
})().catch(error=>{console.error(error);process.exitCode=1});
