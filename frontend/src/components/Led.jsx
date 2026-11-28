import React from 'react';
import '../styles/Led.css';

function Led({ on }) {
  return <span className={`led ${on ? 'on' : ''}`} />;
}

export default Led;
