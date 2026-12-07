import type { Ref } from 'react';
import { useCallback, useEffect, useState } from 'react';

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (!ref) return;
  if (typeof ref === 'function') {
    ref(value);
  } else {
    (ref as { current: T | null }).current = value;
  }
}

/**
 * Tracks whether a section is currently visible in the viewport using IntersectionObserver,
 * while seamlessly forwarding the DOM node to an optional external ref.
 */
export function useInViewVisible<T extends HTMLElement = HTMLElement>(
  externalRef?: Ref<T>,
  threshold = 0.2,
  initialVisible = false
) {
  const [node, setNode] = useState<T | null>(null);
  const [isVisible, setIsVisible] = useState(initialVisible);

  const mergedRef = useCallback(
    (el: T | null) => {
      setNode(el);
      assignRef(externalRef, el);
    },
    [externalRef]
  );

  useEffect(() => {
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsVisible(entry.isIntersecting && entry.intersectionRatio >= threshold * 0.5);
      },
      { threshold: [0, threshold] }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [node, threshold]);

  return { ref: mergedRef, isVisible };
}
