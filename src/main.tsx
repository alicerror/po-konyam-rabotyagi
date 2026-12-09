import {SiteLoader} from './SiteLoader';
import {SiteCursor} from './SiteCursor';
import { NotificationPreview } from './Notification';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { Showcase } from './Showcase';
import './styles.css';
import './components.css';
import './tokens.css';
import './interactions.css';
import './headings.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SiteCursor />
    {new URLSearchParams(window.location.search).has('notifications') ? <NotificationPreview /> : new URLSearchParams(window.location.search).has('thumbnail') ? <Showcase /> : <SiteLoader><Showcase /></SiteLoader>}
  </React.StrictMode>,
);
