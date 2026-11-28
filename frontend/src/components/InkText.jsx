import React, { useEffect, useState } from 'react';
import '../styles/InkText.css';
import { INK_MS } from '../mechanics';

/**
 * Text printed into the plastic. When it changes, the old ink diffuses back
 * into the surface and the new text gathers out of it.
 */
function InkText({ text, className = '' }) {
  const [shown, setShown] = useState(text);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (text === shown) return;
    if (!shown) {
      setShown(text);
      return;
    }
    setFading(true);
    const timer = setTimeout(() => {
      setShown(text);
      setFading(false);
    }, INK_MS);
    return () => clearTimeout(timer);
  }, [text, shown]);

  return (
    <span key={shown} className={`ink ${fading ? 'fading' : ''} ${className}`}>
      {shown}
    </span>
  );
}

export default InkText;
