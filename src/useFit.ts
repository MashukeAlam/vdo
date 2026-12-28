import { RefObject, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';

/**
 * Scale (max 1) at which `content` fits inside `container` along one axis.
 * Observes size changes because web fonts can resize content after layout.
 */
export const useFit = (
  container: RefObject<HTMLElement | null>,
  content: RefObject<HTMLElement | null>,
  axis: 'offsetWidth' | 'offsetHeight'
) => {
  const [fit, setFit] = useState(1);

  useLayoutEffect(() => {
    const outer = container.current;
    const inner = content.current;
    if (!outer || !inner) return;

    const measure = () => Math.min(1, outer[axis] / Math.max(inner[axis], 1));
    setFit(measure());

    // flushSync so a still captured right after the resize has the new scale
    const observer = new ResizeObserver(() => flushSync(() => setFit(measure())));
    observer.observe(outer);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [container, content, axis]);

  return fit;
};
