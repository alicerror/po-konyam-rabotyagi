import { Notification } from './Notification';
import { useFlowPreload } from './useFlowPreload';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { useSheetCorners } from './useSheetCorners';
import { useMouseScroll } from './useMouseScroll';

export function Toast({ message, dismiss }: { message: string; dismiss: () => void }) {
  useEffect(() => { const timer = window.setTimeout(dismiss, 3200); return () => window.clearTimeout(timer); }, [message, dismiss]);
  return <Notification className="toast"><span>{message}</span></Notification>;
}

export function ScrollEffects({ screen, children, leaving = false }: { screen: string; children: React.ReactNode; leaving?: boolean }) {
  useFlowPreload(screen);
  const root = useRef<HTMLDivElement>(null);
  useSheetCorners(root);
  useMouseScroll(root);
  const positions = useRef(new Map<string, [number, number]>());
  const edge = useRef<HTMLDivElement>(null);
  const previousScreen = useRef(screen);
  const pageHistory = useRef([screen]);
  useLayoutEffect(() => {
    const previous = previousScreen.current;
    previousScreen.current = screen;
    if (previous === screen) return;
    const sheets = ['newTrip','ticketsOnly','housingReminder','overLimit','justify','ticketsUnavailable','flightDocuments'];
    // Sheets animate themselves. Their underlying page must stay still.
    if (sheets.includes(screen)) return;
    const restored = (previous === 'hotel' && screen === 'hotels')
      || (['overLimit','justify'].includes(previous) && screen === 'hotel')
      || (previous === 'ticketsUnavailable' && screen === 'ticketDetails')
      || (previous === 'newTrip' && screen === 'home')
      || (previous === 'housingReminder' && ['trip','withoutHotel'].includes(screen))
      || previous === 'flightDocuments';
    const history = pageHistory.current;
    const backIndex = history.lastIndexOf(screen);
    const backwards = backIndex >= 0;
    if (backwards) history.splice(backIndex + 1);
    else history.push(screen);
    if (restored || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const page = root.current?.querySelector<HTMLElement>(':scope > .screen');
    const softDemo = !!root.current?.closest('.primary-demo');
    const distance = softDemo ? '22%' : '100%';
    const from = softDemo ? 'translate(0,0)' : screen === 'hotel' ? 'translateY(100%)'
      : backwards ? `translateX(-${distance})` : `translateX(${distance})`;
    const animation = page?.animate([{ transform: from, opacity: softDemo ? .65 : 1 }, { transform: 'translate(0,0)', opacity: 1 }], {
      duration: softDemo ? 600 : 420, easing: softDemo ? 'cubic-bezier(.4,0,.2,1)' : 'cubic-bezier(.22,.61,.36,1)',
    });
    return () => animation?.cancel();
  }, [screen]);

  useLayoutEffect(() => {
    if (edge.current) { edge.current.style.top = '0px'; edge.current.style.opacity = '0'; }
    root.current?.querySelectorAll<HTMLElement>('[data-scroll], .screen-content, .review-screen main, .sent-screen main, .justify-screen main, .home-scroll, .hotel-detail, .sheet, .room-scroll, .other-rooms, .home-trip-cards, .filters').forEach((element, index) => {
      const key = `${screen}:${element.dataset.scroll || element.className || element.tagName}:${index}`;
      element.dataset.scrollKey = key;
      const position = positions.current.get(key);
      if (position) { element.scrollLeft = position[0]; element.scrollTop = position[1]; }
    });
  }, [screen]);
  return <div ref={root} className="app-shell" data-screen={screen} data-leaving={leaving || undefined} onScrollCapture={event => {
    const element = event.target as HTMLElement;
    if (element.dataset.scrollKey) positions.current.set(element.dataset.scrollKey, [element.scrollLeft, element.scrollTop]);
    if (element.dataset.localEdge) return;
    if (element.scrollHeight > element.clientHeight + 1 && root.current) {
      const bounds = root.current.getBoundingClientRect();
      if (edge.current) {
        edge.current.style.top = `${Math.max(0, (element.getBoundingClientRect().top - bounds.top) / (bounds.width / root.current.offsetWidth))}px`;
        edge.current.style.opacity = String(Math.min(1, element.scrollTop / 56) * .6);
      }
    }
  }}>{children}<div ref={edge} className="scroll-edge" style={{ top: 0, opacity: 0 }} aria-hidden="true" /></div>;
}
