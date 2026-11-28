import React from 'react';
import '../styles/Button.css';

// Allows variants: brown, white, red, green.
// `live` marks a key that does something on the current screen.
function Button({ text, variant, live, pressed, onClick }) {
  return (
    <div className="button-te-cutout">
      <button
        className={`button-te ${variant || 'brown'} ${live ? 'live' : ''} ${pressed ? 'pressed' : ''}`}
        onClick={onClick}
        aria-disabled={!live}
      >
        <span className="button-te-text">{text}</span>
      </button>
    </div>
  );
}

export default Button;
