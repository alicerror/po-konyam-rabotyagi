import { useEffect, useLayoutEffect, useRef, useState } from 'react';

export function Toast({ message, dismiss }: { message: string; dismiss: () => void }) {
  useEffect(() => { const timer = window.setTimeout(dismiss, 3200); return () => window.clearTimeout(timer); }, [message, dismiss]);
  return <div className="toast" role="status" aria-live="polite"><span>{message}</span></div>;
}

export function ScrollEffects({ screen, children, leaving = false }: { screen: string; children: React.ReactNode; leaving?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const positions = useRef(new Map<string, [number, number]>());
  const [edge, setEdge] = useState({ top: 0, strength: 0 });
  const cursor = useRef<HTMLDivElement>(null);
  const [tap, setTap] = useState(0);
  useLayoutEffect(() => {
    setEdge({ top: 0, strength: 0 });
    root.current?.querySelectorAll<HTMLElement>('[data-scroll], .screen-content, .review-screen main, .sent-screen main, .justify-screen main, .home-scroll, .hotel-detail, .sheet, .room-scroll, .other-rooms, .home-trip-cards, .filters').forEach((element, index) => {
      const key = `${screen}:${element.dataset.scroll || element.className || element.tagName}:${index}`;
      element.dataset.scrollKey = key;
      const position = positions.current.get(key);
      if (position) { element.scrollLeft = position[0]; element.scrollTop = position[1]; }
    });
  }, [screen]);
  return <div ref={root} className="app-shell" data-screen={screen} data-leaving={leaving || undefined} onPointerMove={event => {
    if (cursor.current && root.current) {
      const bounds = root.current.getBoundingClientRect();
      cursor.current.style.left = `${event.clientX - bounds.left}px`;
      cursor.current.style.top = `${event.clientY - bounds.top}px`;
      cursor.current.style.visibility = 'visible';
    }
  }} onPointerLeave={() => { if (cursor.current) cursor.current.style.visibility = 'hidden'; }} onPointerDown={() => setTap(value => value + 1)} onScrollCapture={event => {
    const element = event.target as HTMLElement;
    if (element.dataset.scrollKey) positions.current.set(element.dataset.scrollKey, [element.scrollLeft, element.scrollTop]);
    if (element.scrollHeight > element.clientHeight + 1 && root.current) {
      setEdge({ top: Math.max(0, element.getBoundingClientRect().top - root.current.getBoundingClientRect().top), strength: Math.min(1, element.scrollTop / 56) });
    }
  }}>{children}<div className={`scroll-edge ${edge.strength > 0 ? 'visible' : ''}`} style={{ top: edge.top, opacity: edge.strength * .6 }} aria-hidden="true" /><div ref={cursor} className="tap-cursor" aria-hidden="true"><span key={tap} className={tap ? 'tap-bounce' : ''} /></div></div>;
}
