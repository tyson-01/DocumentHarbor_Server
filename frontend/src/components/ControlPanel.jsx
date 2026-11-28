import React from 'react';
import '../styles/ControlPanel.css';
import Key from './Key';

const KEYS = [
  { id: 'start', cap: 'Start', variant: 'brown' },
  { id: 'edit', cap: 'Edit', variant: 'white' },
  { id: 'stop', cap: 'Stop', variant: 'red' },
  { id: 'prev', cap: 'Prev', variant: 'green' },
  { id: 'next', cap: 'Next', variant: 'green' },
];

function ControlPanel({ bindings, pressedKey }) {
  return (
    <div className="control-panel">
      {KEYS.map((key) => (
        <Key
          key={key.id}
          cap={key.cap}
          variant={key.variant}
          binding={bindings[key.id]}
          pressed={pressedKey === key.id}
        />
      ))}
    </div>
  );
}

export default ControlPanel;
