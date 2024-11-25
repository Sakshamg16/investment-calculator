import React, { useState } from "react";

function CalcToggle({ onToggle }) {
  const [isGraph, setIsGraph] = useState(true);

  const handleToggle = () => {
    setIsGraph(!isGraph);
    if (onToggle) {
      onToggle(isGraph ? "Table" : "Graph");
    }
  };
  return (
    <div className="toggle-switch" onClick={handleToggle}>
      <div className={`toggle-button ${isGraph ? "left" : "right"}`} />
      <span className={`toggle-label ${isGraph ? "active" : ""}`}>Graph</span>
      <span className={`toggle-label ${!isGraph ? "active" : ""}`}>Table</span>
    </div>
  );
}

export default CalcToggle;
