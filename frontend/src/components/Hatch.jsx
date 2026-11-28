import React from 'react';
import '../styles/Hatch.css';

/**
 * Two leaves inside a cutout that close over the hole while the screen changes.
 * A `sealed` hatch stays shut, for holes with nothing in them.
 */
function Hatch({ sealed, children }) {
  return (
    <span className={`hatch ${sealed ? 'sealed' : ''}`}>
      <span className="hatch-leaf left" />
      <span className="hatch-leaf right" />
      {sealed && children && <span className="hatch-print print">{children}</span>}
    </span>
  );
}

export default Hatch;
