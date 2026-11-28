import { useEffect, useRef, useState } from 'react';

// Long enough for the next part to mount shut before it opens
const HOLD_MS = 40;

/**
 * Runs a mechanical change of `value`:
 * 'open' -> 'closing' -> swap while 'closed' -> 'opening' -> 'open'.
 * Stays 'closed' until `ready` so the next part can load while shut.
 * With `bootMs` it starts shut and opens after that long.
 */
export default function useMechanism(value, { closeMs, openMs, bootMs, ready = true }) {
  const [shown, setShown] = useState(value);
  const [phase, setPhase] = useState(bootMs === undefined ? 'open' : 'closed');
  const booted = useRef(bootMs === undefined);

  useEffect(() => {
    if (value === shown) return;
    if (phase === 'open' || phase === 'opening') setPhase('closing');
    else if (phase === 'closed') setShown(value);
  }, [value, shown, phase]);

  useEffect(() => {
    let timer;
    if (phase === 'closing') timer = setTimeout(() => setPhase('closed'), closeMs);
    if (phase === 'opening') timer = setTimeout(() => setPhase('open'), openMs);
    return () => clearTimeout(timer);
  }, [phase, closeMs, openMs]);

  useEffect(() => {
    if (phase !== 'closed' || value !== shown || !ready) return;
    const timer = setTimeout(() => {
      booted.current = true;
      setPhase('opening');
    }, booted.current ? HOLD_MS : bootMs);
    return () => clearTimeout(timer);
  }, [phase, value, shown, ready, bootMs]);

  return { shown, phase, settled: phase === 'open' && value === shown };
}
