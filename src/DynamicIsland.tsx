import {useLayoutEffect,useRef} from 'react';

/** Decorative companion walking along the top edge of the island. */
export function DynamicIsland() {
  const island=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    // Every screen joins the same document timeline, rather than restarting
    // the stroll, turn and sprite cycle when its status bar mounts.
    for(const animation of island.current?.getAnimations({subtree:true})??[]) {
      if(animation instanceof CSSAnimation && animation.animationName.startsWith('island-')) {
        animation.startTime=0;
      }
    }
  },[]);
  return (
    <div ref={island} className="dynamic-island" aria-hidden="true">
      <span className="island-rider-track">
        <span className="island-rider-facing">
          <span className="island-rider-sprite" />
        </span>
      </span>
    </div>
  );
}
