import {useEffect, useRef, useSyncExternalStore} from 'react';

// The gallery has one owner of playback and manual interaction at a time.
let selected = 'stale-search-demo';
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
const snapshot = () => selected;

export function useShowreelFocus(id: string, onLeave: () => void) {
  const active = useSyncExternalStore(subscribe, snapshot, snapshot) === id;
  const previous = useRef(active);
  const leave = useRef(onLeave);
  leave.current = onLeave;
  useEffect(() => {
    if (previous.current && !active) leave.current();
    previous.current = active;
  }, [active]);
  const activate = () => {
    if (selected === id) return;
    selected = id;
    listeners.forEach(listener => listener());
  };
  return {active, activate};
}

export function selectShowreel(id:string){if(selected===id)return;selected=id;listeners.forEach(listener=>listener());}
