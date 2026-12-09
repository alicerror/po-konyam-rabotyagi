type BankIconName='travel-bag'|'magnifier'|'clock'|'ticket'|'map'|'arrow-round-back'|'arrow-up'|'arrow-down'|'sun'|'night-sun'|'info-circle';
/** Original fancy/medium assets from Figma section 16:9207, native size 24px. */
export function BankIcon({name,className='',label}:{name:BankIconName;className?:string;label?:string}){return <img className={'bank-icon '+className} src={import.meta.env.BASE_URL+'bank-icons/'+name+'.svg'} width={24} height={24} alt={label??''} aria-hidden={label?undefined:true}/>;}
