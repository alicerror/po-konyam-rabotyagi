import {useContext,type ReactNode} from 'react';
import {Volume2,VolumeX} from 'lucide-react';
import {ScenarioAudioReadyContext,SetupSoundContext,useSetupSoundEngine} from './setupSound';

const ordinaryButton=(target:EventTarget|null)=>{
 const el=(target as Element|null)?.closest<HTMLButtonElement>('button');
 if(!el||el.disabled||el.getAttribute('aria-disabled')==='true'||!el.closest('.app-shell,.recovery-shell'))return null;
 if(el.matches('[role="switch"],[data-key],[data-date],[data-sound="paper"],[data-setup="city"],[data-setup="dates"],[data-setup="time"],[aria-label="Пробел"],[aria-label="Удалить символ"]')||el.closest('.setup-wheel'))return null;
 return el;
};

/** One sound boundary for real clicks and the show's synthetic clicks alike. */
export function ScenarioSound({enabled,children,scenarioId}:{enabled:boolean;children:ReactNode;scenarioId:string}){
 const pageReady=useContext(ScenarioAudioReadyContext);
 const sound=useSetupSoundEngine(enabled&&pageReady,scenarioId);
 return <SetupSoundContext.Provider value={sound.play}><div style={{display:'contents'}}
 onPointerDownCapture={event=>{if(!(event.target as HTMLElement).closest('.scenario-sound-toggle')){sound.unlock();if(event.button===0){const button=ordinaryButton(event.target);if(button?.closest('.bottom-nav'))sound.play('navigation');else if(button)sound.pressTap();}}}}
 onKeyDownCapture={()=>sound.unlock()}
 onTransitionRun={event=>{
  // Listen to existing camera transitions, never to sheets, cards or pointers.
  const target=event.target as HTMLElement;
  if(event.propertyName==='transform'&&target.matches('.recovery-device,.autoplay-camera'))sound.play('camera');
 }}
 onInputCapture={event=>{
  const el=event.target as HTMLElement;
  if(el.closest('.trip-setup')||!el.matches('input:not([type=checkbox]):not([type=radio]),textarea'))return;
  const input=event.nativeEvent as InputEvent;
  if(input.isComposing)return;
  sound.play(input.inputType?.startsWith('delete')?'keyDelete':input.data===' '?'keySpace':'key');
 }}
 onClickCapture={event=>{
  const target=(event.target as HTMLElement).closest<HTMLButtonElement | HTMLInputElement>('button,input[type=checkbox],input[type=radio]');
  if(!target||target.disabled||target.getAttribute('aria-disabled')==='true')return;
  if(!target.closest('.app-shell,.recovery-shell')||target.closest('.setup-wheel')||target.hasAttribute('data-date'))return;
  if(target.closest('.setup-keyboard'))return; // Keyboard owns its cue in manual and autoplay modes.
  if(target.dataset.sound==='paper')return; // The paper plays when its image begins unfolding.
  if(target.matches('[role="switch"]'))return; // Shared Switch plays felt only after its value changes.
  else if(target.hasAttribute('data-key'))sound.play('key');
  else if(target.getAttribute('aria-label')==='Удалить символ')sound.play('keyDelete');
  else if(target.getAttribute('aria-label')==='Пробел')sound.play('keySpace');
  else if(target.matches('[data-setup="city"],[data-setup="dates"],[data-setup="time"]'))sound.play('sheet');
  else if(!event.nativeEvent.isTrusted&&ordinaryButton(target))sound.play(target.closest('.bottom-nav')?'navigation':'tap'); // Autoplay has no pointer-down. Real clicks already sounded on press.
 }}>
 {children}
 {enabled&&<button className="scenario-sound-toggle" onClick={sound.toggle} aria-label={sound.audible?'Выключить звук':'Включить звук'} aria-pressed={sound.audible}>{sound.audible?<Volume2 size={20}/>:<VolumeX size={20}/>}</button>}
 </div></SetupSoundContext.Provider>;
}
