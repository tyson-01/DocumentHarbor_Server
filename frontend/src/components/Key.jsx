import React from 'react';
import '../styles/Key.css';
import Button from './Button';
import Led from './Led';
import InkText from './InkText';

// A device key with its LED and the label printed above it.
// `binding` is { legend, onPress } when the key does something on this screen.
function Key({ cap, variant, binding, pressed }) {
  const live = Boolean(binding);

  return (
    <div className="key">
      <div className="key-legend">
        <Led on={live} />
        <InkText text={binding?.legend ?? ''} className="key-legend-text" />
      </div>
      <Button text={cap} variant={variant} live={live} pressed={pressed} onClick={binding?.onPress} />
    </div>
  );
}

export default Key;
