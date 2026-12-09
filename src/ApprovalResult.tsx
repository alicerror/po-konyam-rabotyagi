import {ApprovalTimeline} from './ApprovalTimeline';
import {TravelAgent} from './TravelAgent';
import {Switch} from './Switch';
import './approval-result.css';
export function ApprovalResult({title,changes=false,previousApproved=true,viaChat=false,tickets=true,housing=true,onManager,notify,setNotify,className=''}:{title:string;changes?:boolean;previousApproved?:boolean;viaChat?:boolean;tickets?:boolean;housing?:boolean;onManager?:()=>void;notify:boolean;setNotify:(value:boolean)=>void;className?:string}){
 return <main className={'approval-result '+className}>
  <h1>{title}</h1><span className="status-chip">На согласовании</span>
  <p>Руководителю уже пришло уведомление,<br/>следите за статусом заявки в приложении</p>
  <TravelAgent onClick={onManager}/>
  <section className="card stages"><ApprovalTimeline tickets={tickets} housing={housing} changes={changes} previousApproved={previousApproved} viaChat={viaChat}/></section>
  <label className="notify"><span>Уведомлять о статусе заявки<small>Хочу получать push-уведомления</small></span><Switch label="Уведомлять о статусе заявки" checked={notify} onChange={setNotify}/></label>
 </main>;
}
