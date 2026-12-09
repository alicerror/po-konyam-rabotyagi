import {useEffect,useRef} from 'react';
import {useSetupSound} from './setupSound';
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  const playSound=useSetupSound();
  const previous=useRef(checked),requested=useRef(false);
  useEffect(()=>{
    if(previous.current!==checked&&requested.current)playSound('switch');
    previous.current=checked;requested.current=false;
  },[checked,playSound]);
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`switch ${checked ? 'on' : ''}`} onClick={() => {requested.current=true;onChange(!checked);}}><i className="switch-track" aria-hidden="true"><i className="switch-thumb" /></i></button>;
}

