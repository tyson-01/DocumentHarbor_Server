import React from 'react';
import '../styles/ScreenBay.css';

/**
 * Area of the body the screens' parts are mounted in.
 * Between screens the parts sink into their holes and the holes close over.
 */
function ScreenBay({ phase, children }) {
  return (
    <div className="screen-bay" data-phase={phase}>
      <div className="screen-content">{children}</div>
    </div>
  );
}

export default ScreenBay;
