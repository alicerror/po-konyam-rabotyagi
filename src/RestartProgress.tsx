import {useSyncExternalStore} from 'react';
import {reelProgressStore} from './useReelProgress';
export function RestartProgress({id,enabled=true}:{id:string;enabled?:boolean}){
 const state=useSyncExternalStore(reelProgressStore.subscribe,()=>reelProgressStore.get(id));
 const value=state?.value??0;
 return <svg className={'restart-progress'+(enabled&&state?.playing?' is-playing':'')+(value>=1?' is-complete':'')} viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20.5" pathLength="100" strokeDasharray="100" strokeDashoffset={100-value*100}/></svg>;
}
