import React from 'react';
import '../styles/Well.css';
import Hatch from './Hatch';

const PADDING = 6;

/**
 * A hole sized around a `width` x `height` part that rises out of it.
 * While `sealed` the hatch stays shut with `caption` printed on it.
 * With `reshaping` it eases to a new size instead of snapping.
 */
function Well({ width, height, sealed, caption, reshaping, children }) {
  return (
    <div
      className={`well ${reshaping ? 'reshaping' : ''}`}
      style={{ '--i': 0, width: width + PADDING * 2, height: height + PADDING * 2, padding: PADDING }}
    >
      {children}
      <Hatch sealed={sealed}>{caption}</Hatch>
    </div>
  );
}

// Space a well's part can take up inside `box`
Well.inner = (box) => ({
  width: Math.max(box.width - PADDING * 2, 0),
  height: Math.max(box.height - PADDING * 2, 0),
});

export default Well;
