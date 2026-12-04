import { useFlowPreload } from './useFlowPreload';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSheetCorners } from './useSheetCorners';
import { useMouseScroll } from './useMouseScroll';

export function Toast({ message, dismiss }: { message: string; dismiss: () => void }) {
  const toast = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = toast.current, shell = element?.closest('.app-shell');
    if (!element || !shell) return;
    const footers = Array.from(shell.querySelectorAll<HTMLElement>('.sticky-action, .bottom-nav'));
    const place = () => {
      const bounds = shell.getBoundingClientRect();
      const scale = bounds.width / (shell as HTMLElement).offsetWidth;
      const bottom = bounds.bottom;
      const clearance = footers.filter(footer => !footer.closest('[inert]') && footer.getBoundingClientRect().height > 0)
        .map(footer => (bottom - footer.getBoundingClientRect().top) / scale + 12);
      element.style.bottom = `${Math.max(32, ...clearance)}px`;
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(shell);
    footers.forEach(footer => observer.observe(footer));
    return () => observer.disconnect();
  }, []);
  useEffect(() => { const timer = window.setTimeout(dismiss, 3200); return () => window.clearTimeout(timer); }, [message, dismiss]);
  return <div ref={toast} className="toast" role="status" aria-live="polite"><span>{message}</span></div>;
}

export function ScrollEffects({ screen, children, leaving = false }: { screen: string; children: React.ReactNode; leaving?: boolean }) {
  useFlowPreload(screen);
  const root = useRef<HTMLDivElement>(null);
  useSheetCorners(root);
  useMouseScroll(root);
  const positions = useRef(new Map<string, [number, number]>());
  const edge = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const [tap, setTap] = useState(0);
  const previousScreen = useRef(screen);
  useLayoutEffect(() => {
    const changed = previousScreen.current !== screen;
    previousScreen.current = screen;
    if (!changed || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Modal sheets retain their own slide animation; animate only full pages.
    if (['newTrip','ticketsOnly','housingReminder','overLimit','justify'].includes(screen)) return;
    const page = root.current?.querySelector<HTMLElement>(':scope > .screen');
    const animation = page?.animate([{ opacity: .25 }, { opacity: 1 }], {
      duration: 280, easing: 'cubic-bezier(.2,.65,.3,1)',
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
  return <div ref={root} className="app-shell" data-screen={screen} data-leaving={leaving || undefined} onPointerMove={event => {
    if (cursor.current && root.current && event.pointerType === 'mouse') {
      const bounds = root.current.getBoundingClientRect();
      const scale = bounds.width / root.current.offsetWidth;
      cursor.current.style.left = `${(event.clientX - bounds.left) / scale}px`;
      cursor.current.style.top = `${(event.clientY - bounds.top) / scale}px`;
      cursor.current.style.visibility = 'visible';
    }
  }} onPointerLeave={() => { if (cursor.current) cursor.current.style.visibility = 'hidden'; }} onPointerDown={() => setTap(value => value + 1)} onScrollCapture={event => {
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
  }}>{children}<div ref={edge} className="scroll-edge" style={{ top: 0, opacity: 0 }} aria-hidden="true" /><div ref={cursor} className="tap-cursor" aria-hidden="true"><span key={tap} className={tap ? 'tap-bounce' : ''} /></div></div>;
}
