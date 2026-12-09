import './screen-loader.css';
/** Shared loading screen from the existing app-launch prototype. */
export function ScreenLoader({label='Загружаем экран'}:{label?:string}) {
 return <div className="screen-loader" role="status" aria-label={label}><svg className="recovery-loading-ring" width="48" height="48" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/></svg></div>;
}
