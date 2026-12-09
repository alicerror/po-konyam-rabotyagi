export function ShowreelMode({auto,onChange}:{auto:boolean;onChange:(auto:boolean)=>void}) {
 return <div className="showreel-mode" data-auto={auto} role="group" aria-label="Режим просмотра"><span className="showreel-mode-slider" aria-hidden="true"/><button aria-pressed={auto} onClick={()=>onChange(true)}>Автопоказ</button><button aria-pressed={!auto} onClick={()=>onChange(false)}>Пройти самому</button></div>;
}
