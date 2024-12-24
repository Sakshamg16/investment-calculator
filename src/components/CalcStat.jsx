import React from "react";

function CalcStat({
  label,
  text,
  altText,
  size,
  color,
  cardWidth,
  cardHeight,
}) {
  var formattedText =
    "$" + Number(text).toLocaleString("en-US", { minimumFractionDigits: 2 });
  return (
    <div className="calc-stat" style={{ width: cardWidth, height: cardHeight }}>
      <p className="calc-stat-label">{label}</p>
      <h3 className="calc-stat-text" style={{ fontSize: size, color: color }}>
        {altText ? altText : formattedText}
      </h3>
    </div>
  );
}

export default CalcStat;
