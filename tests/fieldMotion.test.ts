import test from 'node:test';
import assert from 'node:assert/strict';
import { createFieldActors, stepField } from '../src/field-motion.ts';

test('all seventeen workers remain outside the phone including their full sprite width',()=>{
  let seed=43;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(const [width,height,size,left,right] of [[1049,900,86,335,714],[800,730,68,240,560]]){
    const actors=createFieldActors(Array.from({length:17},(_,i)=>i===8||i===10?size*1.15:size),width,height,random,{left,right});
    for(let frame=0;frame<9000;frame++){
      stepField(actors,width,height,1/30,random);
      actors.forEach((a,i)=>{
        assert.ok(a.x+a.radius<=left-11.9 || a.x-a.radius>=right+11.9);
        for(let j=i+1;j<actors.length;j++)assert.ok(Math.hypot(a.x-actors[j].x,a.y-actors[j].y)>=a.radius+actors[j].radius-.2);
      });
    }
  }
});

test('workers stay separated and within the field over five simulated minutes',()=>{
  let seed=73;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(const [width,height,size] of [[1600,830,104],[800,730,68]]){
    const actors=createFieldActors(Array.from({length:17},(_,i)=>i===8||i===10?size*1.15:size),width,height,random);
    const origins=actors.map(a=>({x:a.x,y:a.y}));let maxTravel=0;
    for(let frame=0;frame<9000;frame++){
      stepField(actors,width,height,1/30,random);
      actors.forEach((a,i)=>{
        assert.ok(Number.isFinite(a.x)&&Number.isFinite(a.y));
        assert.ok(a.x>=a.radius-.1&&a.x<=width-a.radius+.1);
        assert.ok(a.y>=a.radius-.1&&a.y<=height-a.radius+.1);
        for(let j=i+1;j<actors.length;j++)assert.ok(Math.hypot(a.x-actors[j].x,a.y-actors[j].y)>=a.radius+actors[j].radius-.1);
        maxTravel=Math.max(maxTravel,Math.hypot(a.x-origins[i].x,a.y-origins[i].y));
      });
    }
    assert.ok(maxTravel>width*.4,'routes should cover substantial distances');
  }
});

test('workers avoid narrator and controls and visit the edges',()=>{
  let seed=17;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const width=1330,height=940;
  const actors=createFieldActors(Array(17).fill(104),width,height,random,{left:480,right:860});
  const obstacles=[{left:4,right:330,top:470,bottom:940},{left:1100,right:1330,top:0,bottom:150}];
  let edgeVisits=0;
  for(let frame=0;frame<6000;frame++){
    stepField(actors,width,height,1/30,random,obstacles);
    for(const a of actors){
      for(const o of obstacles)assert.ok(a.x+a.radius<=o.left+.01||a.x-a.radius>=o.right-.01||a.y+a.radius<=o.top+.01||a.y-a.radius>=o.bottom-.01,'sprite must remain outside protected region');
      if(a.x<90||a.x>width-90||a.y<90||a.y>height-90)edgeVisits++;
      assert.ok(a.x>=a.radius-.1&&a.x<=width-a.radius+.1&&a.y>=a.radius-.1&&a.y<=height-a.radius+.1);
    }
  }
  assert.ok(edgeVisits>1000,'outer field must be used');
});
