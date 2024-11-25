import React from "react";
import "../index.css";

function CalcButton({ color, onClick, width, height, text, disabled }) {
  return (
    <button
      className="button"
      style={{
        backgroundColor: disabled ? "#ccc" : color,
        cursor: disabled ? "not-allowed" : "pointer",
        width: width,
        height: height,
      }}
      onClick={!disabled ? onClick : undefined}
      disabled={disabled}
    >
      {text}
    </button>
  );
}

export default CalcButton;
