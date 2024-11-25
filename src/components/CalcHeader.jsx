import React from "react";

function CalcHeader({ link1, link2, link3 }) {
  return (
    <div className="calc-header">
      <div className="calc-product-name">Investulator</div>
      <div className="calc-nav-links">
        <a href="#home" className="calc-nav-link">
          {link1}
        </a>
        <a href="#faq" className="calc-nav-link">
          {link2}
        </a>
        {link3 && (
          <a href="#another-section" className="calc-nav-link">
            {link3}
          </a>
        )}
      </div>
    </div>
  );
}

export default CalcHeader;
