import { useEffect, type RefObject } from 'react';

/** Mouse drags complement native wheel/trackpad and touch scrolling. */
export function useMouseScroll(root: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const host = root.current;
    if (!host) return;
    let drag: { x: number; y: number; targets: HTMLElement[]; active?: HTMLElement; axis?: 'x' | 'y'; left: number; top: number } | null = null;
    let suppressClick = false;
    const down = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      const target = event.target as HTMLElement;
      if (target.closest('input,textarea,select,[contenteditable=true]')) return;
      const targets: HTMLElement[] = [];
      for (let node: HTMLElement | null = target; node && node !== host; node = node.parentElement) {
        const style = getComputedStyle(node);
        if ((/auto|scroll/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1) ||
            (/auto|scroll/.test(style.overflowX) && node.scrollWidth > node.clientWidth + 1)) targets.push(node);
      }
      suppressClick = false;
      drag = targets.length ? { x: event.clientX, y: event.clientY, targets, left: 0, top: 0 } : null;
    };
    const move = (event: PointerEvent) => {
      if (!drag) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.active) {
        if (Math.hypot(dx, dy) < 6) return;
        const axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        const active = drag.targets.find(node => {
          const style = getComputedStyle(node);
          return axis === 'x' ? /auto|scroll/.test(style.overflowX) && node.scrollWidth > node.clientWidth + 1
            : /auto|scroll/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1;
        });
        if (!active) return;
        drag.active = active; drag.axis = axis; drag.left = active.scrollLeft; drag.top = active.scrollTop;
        suppressClick = true;
      }
      event.preventDefault();
      const scale = drag.active.getBoundingClientRect().width / drag.active.offsetWidth || 1;
      if (drag.axis === 'x') drag.active.scrollLeft = drag.left - dx / scale;
      else drag.active.scrollTop = drag.top - dy / scale;
    };
    const up = () => { drag = null; };
    const click = (event: MouseEvent) => {
      if (!suppressClick) return;
      suppressClick = false; event.preventDefault(); event.stopPropagation();
    };
    const nativeDrag = (event: DragEvent) => { if (drag) event.preventDefault(); };
    host.addEventListener('pointerdown', down);
    host.addEventListener('click', click, true);
    host.addEventListener('dragstart', nativeDrag);
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      host.removeEventListener('pointerdown', down);
      host.removeEventListener('click', click, true);
      host.removeEventListener('dragstart', nativeDrag);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [root]);
}
