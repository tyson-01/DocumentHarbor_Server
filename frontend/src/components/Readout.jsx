import React from 'react';
import '../styles/Readout.css';

// Printed into the glass, one lights for the current mode
const ICONS = {
  projects: 'M3 3h5v6H3zM10 3h5v6h-5zM3 11h5v6H3zM10 11h5v6h-5z',
  images: 'M4 2h7l4 4v12H4zM11 2v4h4',
  crop: 'M2 6V2h4M12 2h4v4M16 12v4h-4M6 16H2v-4',
  working: 'M4 2h10M4 16h10M5 2l8 7-8 7M13 2L5 9l8 7',
};

// Segment style digits, with unlit "8"s behind them like a real display
function Segments({ value, lit }) {
  const ghost = value.replace(/[0-9]/g, '8');
  return (
    <span className="segments">
      <span className="segments-ghost">{ghost}</span>
      {lit && <span key={value} className="segments-value vfd">{value}</span>}
    </span>
  );
}

// Runs a segment test while the mechanism moves, then lights the new screen's values
function Readout({ mode, title, counter, phase }) {
  const lit = phase === 'open';

  return (
    <div className="readout" data-phase={phase}>
      <span className="readout-screw top" />
      <span className="readout-screw bottom" />
      <span className="readout-icons">
        {Object.entries(ICONS).map(([name, path]) => (
          <svg key={name} className={`readout-icon ${lit && name === mode ? 'on' : ''}`} viewBox="0 0 18 18">
            <path d={path} />
          </svg>
        ))}
      </span>
      {lit ? (
        <span key={mode} className="readout-mode vfd">{mode}</span>
      ) : (
        <span className="readout-mode readout-chaser">
          <i /><i /><i /><i /><i /><i />
        </span>
      )}
      <span className="readout-title">
        {lit && <span key={title} className="vfd">{title}</span>}
      </span>
      {counter && <Segments value={counter} lit={lit} />}
    </div>
  );
}

export default Readout;
