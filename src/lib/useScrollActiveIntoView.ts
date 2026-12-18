import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * For a horizontally scrolling pill/tab row (phone widths):
 * - keeps the active item (the descendant marked data-active="true") visible whenever
 *   `activeKey` changes. Only the row's own scrollLeft changes; the page never scrolls.
 * - reports whether more items are hidden past either edge, so the row can show edge fades /
 *   a "more" hint only while they apply.
 */
export function useScrollActiveIntoView<T extends HTMLElement>(activeKey: unknown) {
  const ref = useRef<T>(null);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);

  useLayoutEffect(() => {
    const row = ref.current;
    if (!row || row.scrollWidth <= row.clientWidth) return;
    const active = row.querySelector<HTMLElement>('[data-active="true"]');
    if (!active) return;
    const rowRect = row.getBoundingClientRect();
    const itemRect = active.getBoundingClientRect();
    const fade = 48; // keep clear of the right-edge fade and "more" hint
    if (itemRect.left < rowRect.left) {
      row.scrollLeft += itemRect.left - rowRect.left - 8;
    } else if (itemRect.right > rowRect.right - fade) {
      row.scrollLeft += itemRect.right - (rowRect.right - fade);
    }
  }, [activeKey]);

  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    const update = () => {
      setCanScrollRight(row.scrollLeft + row.clientWidth < row.scrollWidth - 2);
      setCanScrollLeft(row.scrollLeft > 2);
    };
    update();
    row.addEventListener('scroll', update, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    ro?.observe(row);
    return () => {
      row.removeEventListener('scroll', update);
      ro?.disconnect();
    };
  }, []);

  return { ref, canScrollRight, canScrollLeft };
}
