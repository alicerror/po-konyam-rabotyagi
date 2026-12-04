import { useEffect } from 'react';

const loaded = new Set<string>();
const upcoming: Record<string, string[]> = {
  home: ['d4240.png','b8038.png','dd547.png','e624b.png'],
  tickets: ['d4240.png','b8038.png','dd547.png','e624b.png'],
  hotels: ['375d5.png','31a8d.png','b273c.png','b6855.png','8e4c1.png','d0505.png'],
  hotel: ['documents/aeroflot-demo.png','documents/b35de.png'],
  reviewLux: ['documents/aeroflot-demo.png','documents/b35de.png'],
};
// Limit background requests so upcoming images do not starve the current screen.
export function useFlowPreload(screen: string) {
  useEffect(() => {
    let cancelled = false;
    const queue = [...(upcoming[screen] ?? [])];
    const work = async () => {
      while (!cancelled && queue.length) {
        const file = queue.shift()!;
        if (loaded.has(file)) continue;
        loaded.add(file);
        const image = new Image();
        image.fetchPriority = 'low';
        image.src = import.meta.env.BASE_URL + 'assets/' + file;
        try { await image.decode(); } catch { loaded.delete(file); }
      }
    };
    const timer = window.setTimeout(() => { void work(); void work(); }, 800);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [screen]);
}
