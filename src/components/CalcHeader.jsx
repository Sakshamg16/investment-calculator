import React from "react";

function CalcHeader({ links }) {
  return (
    <div className="calc-header">
      <div className="calc-product-name">Investulator</div>
      <div className="calc-nav-links">
        {links.map((link, index) => (
          <a key={index} href={link.href} className="calc-nav-link">
            {link.name}
          </a>
        ))}
      </div>
    </div>
  );
}

export default CalcHeader;
