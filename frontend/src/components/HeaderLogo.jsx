import React from 'react';
import '../styles/HeaderLogo.css';

const HeaderLogo = () => {
  return (
    <div className="header-logo">
      <span className="screw top-left" />
      <span className="screw top-right" />
      <span className="screw bottom-left" />
      <span className="screw bottom-right" />
      <p>Ver: 1.2.2 - 2025</p>
      <h3>DocumentHarbor</h3>
    </div>
  );
};

export default HeaderLogo;
