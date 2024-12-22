import React from "react";

function CalcStat({ label, text, size, color, cardWidth, cardHeight }) {
  return (
    <div className="calc-stat" style={{ width: cardWidth, height: cardHeight }}>
      <p className="calc-stat-label">{label}</p>
      <h3 className="calc-stat-text" style={{ fontSize: size, color: color }}>
        {"$" +
          Number(text).toLocaleString("en-US", { minimumFractionDigits: 2 })}
      </h3>
    </div>
  );
}

export default CalcStat;
