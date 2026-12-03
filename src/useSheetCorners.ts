import { useLayoutEffect, type RefObject } from 'react';
import { getSvgPath } from 'figma-squircle';

const selector = '.sheet, .justify-panel, .hotel-list, .hotel-detail main, .documents-panel, .hotel-top-panel, .screen:not(.hotels-screen) > .trip-search, .sticky-action';

/** Figma radius 24 / smoothing 60%, shared by static and modal sheets. */
export function useSheetCorners(root: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const container = root.current;
    if (!container) return;
    const observed = new Set<HTMLElement>();
    const update = (element: HTMLElement) => {
      const width = element.offsetWidth, height = element.offsetHeight;
      if (!width || !height) return;
      const bottom = element.classList.contains('hotel-top-panel') || element.classList.contains('trip-search');
      const path = getSvgPath({ width, height, cornerSmoothing: .6, preserveSmoothing: true,
        topLeftCornerRadius: bottom ? 0 : 24, topRightCornerRadius: bottom ? 0 : 24,
        bottomLeftCornerRadius: bottom ? 24 : 0, bottomRightCornerRadius: bottom ? 24 : 0 });
      element.style.clipPath = `path('${path}')`;
    };
    const resize = new ResizeObserver(entries => entries.forEach(entry => update(entry.target as HTMLElement)));
    const sync = () => {
      observed.forEach(element => { if (!container.contains(element)) { resize.unobserve(element); observed.delete(element); } });
      container.querySelectorAll<HTMLElement>(selector).forEach(element => {
        if (!observed.has(element)) { observed.add(element); update(element); resize.observe(element); }
      });
    };
    sync();
    const mutations = new MutationObserver(sync);
    mutations.observe(container, { childList: true, subtree: true });
    return () => { mutations.disconnect(); resize.disconnect(); observed.forEach(element => element.style.removeProperty('clip-path')); };
  }, [root]);
}
