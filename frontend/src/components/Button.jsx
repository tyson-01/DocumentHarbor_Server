import React from 'react';
import '../styles/Button.css';

// Allows variants: brown, white, red, green.
// Size isn't implemented yet, we might need smaller ones later
function Button({ text, variant, onClick }) {
  return (
    <div className="button-te-cutout">
      <button 
        className={`button-te ${variant || 'brown'}`}
        onClick={onClick}
      >
        <span className="button-te-text">{text}</span>
      </button>
    </div>
  );
}

export default Button;