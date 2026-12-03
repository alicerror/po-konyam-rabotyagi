export type FieldObstacle = { left:number; right:number; top:number; bottom:number };
export type FieldActor = { x:number; y:number; vx:number; vy:number; tx:number; ty:number; radius:number; speed:number; nextTarget:number; facing:number; minX?:number; maxX?:number };
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
export function createFieldActors(sizes:number[], width:number,height:number,random= Math.random,phone?:{left:number;right:number}):FieldActor[] {
  const actors:FieldActor[]=[];
  for(const [i,size] of sizes.entries()) {
    const radius=size*.48+5;
    // The phone occupies almost the entire height: keep routes in the two visible fields.
    const minX=phone&&i%2===1?phone.right+radius+12:radius;
    const maxX=phone&&i%2===0?phone.left-radius-12:width-radius;
    let x=0,y=0;
    for(let attempt=0;attempt<500;attempt++) {
      x=minX+random()*Math.max(0,maxX-minX);
      y=radius+random()*Math.max(0,height-radius*2);
      if(actors.every(a=>Math.hypot(a.x-x,a.y-y)>a.radius+radius+12)) break;
    }
    actors.push({x,y,vx:0,vy:0,minX,maxX,tx:minX+random()*Math.max(0,maxX-minX),ty:radius+random()*(height-radius*2),radius,speed:i<7?24+random()*10:12+random()*9,nextTarget:10+random()*18,facing:1});
  }
  return actors;
}
export function stepField(actors:FieldActor[],width:number,height:number,dt:number,random=Math.random,obstacles:FieldObstacle[]=[]) {
  const next=actors.map((a,i)=>{
    a.nextTarget-=dt;
    if(a.nextTarget<=0 || Math.hypot(a.tx-a.x,a.ty-a.y)<24){const min=a.minX??a.radius,max=a.maxX??width-a.radius;a.tx=min+random()*Math.max(0,max-min);a.ty=a.radius+random()*(height-a.radius*2);a.nextTarget=18+random()*18;
      // Give the outer strips real destinations, rather than clustering targets centrally.
      if(random()<.45){if(random()<.5)a.tx=random()<.5?min+3:max-3;else a.ty=random()<.5?a.radius+3:height-a.radius-3;}
      for(let attempt=0;attempt<80&&obstacles.some(o=>a.tx>o.left-a.radius&&a.tx<o.right+a.radius&&a.ty>o.top-a.radius&&a.ty<o.bottom+a.radius);attempt++){a.tx=min+random()*Math.max(0,max-min);a.ty=a.radius+random()*(height-a.radius*2);}
}
    const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy)||1;
    let vx=dx/d*a.speed,vy=dy/d*a.speed;
    for(let j=0;j<actors.length;j++) if(i!==j){
      const b=actors[j],sx=a.x-b.x,sy=a.y-b.y,dist=Math.hypot(sx,sy)||.01;
      const safe=a.radius+b.radius+42;
      if(dist<safe){
        const force=(1-dist/safe)*a.speed*3;
        vx+=sx/dist*force;vy+=sy/dist*force;
        // A consistent passing side avoids head-on deadlocks.
        vx+=-sy/dist*force*.45;vy+=sx/dist*force*.45;
      }
    }
    for(const o of obstacles){
      const px=clamp(a.x,o.left,o.right),py=clamp(a.y,o.top,o.bottom);
      const sx=a.x-px,sy=a.y-py,dist=Math.hypot(sx,sy)||1,safe=a.radius+36;
      if(dist<safe){const force=(1-dist/safe)*a.speed*4;vx+=sx/dist*force;vy+=sy/dist*force;vx+=-sy/dist*force*.55;vy+=sx/dist*force*.55;}
    }
    const speed=Math.hypot(vx,vy)||1,limit=Math.min(1,a.speed/speed);
    const ease=1-Math.exp(-dt*4);
    a.vx+=(vx*limit-a.vx)*ease;a.vy+=(vy*limit-a.vy)*ease;
    return {x:a.x+a.vx*dt,y:a.y+a.vy*dt};
  });
  // Resolve the remaining contact without allowing sprites to cross through each other.
  for(let pass=0;pass<32;pass++) {
    for(let i=0;i<actors.length;i++) for(let j=i+1;j<actors.length;j++) {
      const a=next[i],b=next[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.001,min=actors[i].radius+actors[j].radius;
      if(d<min){const nx=d===.001?1:dx/d,ny=d===.001?0:dy/d,push=(min-d)/2+.01;a.x-=nx*push;a.y-=ny*push;b.x+=nx*push;b.y+=ny*push;}
    }
    next.forEach((p,i)=>{
      const a=actors[i],minX=a.minX??a.radius,maxX=a.maxX??width-a.radius;
      for(const o of obstacles){
        const left=o.left-a.radius,right=o.right+a.radius,top=o.top-a.radius,bottom=o.bottom+a.radius;
        if(p.x>left&&p.x<right&&p.y>top&&p.y<bottom){
          const exits=[{x:left,y:p.y},{x:right,y:p.y},{x:p.x,y:top},{x:p.x,y:bottom}].filter(q=>q.x>=minX&&q.x<=maxX&&q.y>=a.radius&&q.y<=height-a.radius);
          exits.sort((u,v)=>Math.hypot(u.x-p.x,u.y-p.y)-Math.hypot(v.x-p.x,v.y-p.y));
          if(exits[0]){p.x=exits[0].x;p.y=exits[0].y;a.nextTarget=0;}
        }
      }
      p.x=clamp(p.x,actors[i].minX??actors[i].radius,actors[i].maxX??width-actors[i].radius);p.y=clamp(p.y,actors[i].radius,height-actors[i].radius);});
  }
  actors.forEach((a,i)=>{a.x=next[i].x;a.y=next[i].y;if(Math.abs(a.vx)>3)a.facing=a.vx>0?1:-1;});
}
