import './site-navigation.css';

export function SiteNavigation(){
 return <nav className="site-navigation" aria-label="Разделы сайта">
  <a href="#main-scenario">Основной сценарий</a>
  <a href="#what-if-section">Что, если?</a>
  <a href="#trip-details-scenarios">Дополнительно</a>
 </nav>;
}
