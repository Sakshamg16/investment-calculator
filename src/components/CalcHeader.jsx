import React from "react";
import { Link } from "react-router-dom";
import { assets } from "../assets/assets";

function CalcHeader({ links }) {
  return (
    <div className="calc-header">
      <div className="calc-header-left">
        <img
          src={assets.growth} // Use the growth logo from assets
          alt="Investulator Logo"
          className="calc-header-logo"
        />
        <div className="calc-product-name">Investulator</div>
      </div>
      <div className="calc-nav-links">
        {links.map((link, index) =>
          link.type === "external" ? ( // Check if the link is for an external route
            <Link key={index} to={link.href} className="calc-nav-link">
              {link.name}
            </Link>
          ) : (
            // Otherwise, use a regular anchor link
            <a key={index} href={link.href} className="calc-nav-link">
              {link.name}
            </a>
          )
        )}
      </div>
    </div>
  );
}

export default CalcHeader;
