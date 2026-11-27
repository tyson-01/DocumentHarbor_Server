import React from "react";
import HeaderLogo from "./HeaderLogo";
import Console from "./Console";
import '../styles/Header.css';

function Header() {
  return (
    <div className="header">
      <HeaderLogo />
      <Console />
    </div>
  );
}

export default Header;