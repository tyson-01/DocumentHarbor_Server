import { useLayoutEffect, useState } from 'react';

// Tracks an element's inner size, measured before the first paint
export default function useElementSize(ref) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const element = ref.current;
    const measure = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}

// Largest width x height of the given aspect that fits in `box`
export function fitSize(box, aspect, maxWidth = Infinity) {
  const width = Math.max(Math.min(box.width, box.height * aspect, maxWidth), 0);
  return { width: Math.floor(width), height: Math.floor(width / aspect) };
}
