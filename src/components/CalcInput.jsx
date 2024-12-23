import React, { useState, useEffect } from "react";
import "../index.css";

function CalcInput({
  inputWidth,
  labelName,
  labelFaded,
  position,
  icon,
  value,
  onChange,
  errorMessage,
  isDisabled = false,
}) {
  const [displayValue, setDisplayValue] = useState("");

  const formatNumberWithCommas = (number) => {
    if (number === "") return "";
    const numberStr = number.toString(); // Ensure it's a string
    const parts = numberStr.split(".");
    parts[0] = Number(parts[0]).toLocaleString(); // Format integer part with commas
    return parts.length > 1 ? parts.join(".") : parts[0]; // Rejoin with decimal if present
  };

  useEffect(() => {
    setDisplayValue(formatNumberWithCommas(value));
  }, [value]);

  const handleInputChange = (e) => {
    if (isDisabled) return;
    const rawInput = e.target.value.replace(/,/g, "");
    if (/^\d*\.?\d*$/.test(rawInput)) {
      setDisplayValue(formatNumberWithCommas(rawInput));
      onChange(rawInput);
    }
  };

  const handleKeyDown = (e) => {
    if (isDisabled) return;

    const char = e.key;
    const allowedKeys = [
      "Backspace",
      "ArrowLeft",
      "ArrowRight",
      "Tab",
      "Delete",
    ];
    const isDigit = /^[0-9]$/.test(char);

    if (!isDigit && char !== "." && !allowedKeys.includes(char)) {
      e.preventDefault();
    }

    if (char === "." && displayValue.includes(".")) {
      e.preventDefault();
    }
  };

  return (
    <div className="input-container">
      <label htmlFor="inputField" className="input-label">
        {labelName}{" "}
        {labelFaded && <span className="input-label-faded">{labelFaded}</span>}
      </label>
      <div
        className={`inputField-container ${position}`}
        style={{ width: `calc(${inputWidth} + 20px)` }}
      >
        {position === "left" && <span className="input-icon">{icon}</span>}
        <input
          type="text"
          id="inputField"
          className={`input-element ${isDisabled ? "input-disabled" : ""}`}
          style={{
            width: inputWidth,
            backgroundColor: isDisabled ? "#e0e0e0" : "white",
            cursor: isDisabled ? "not-allowed" : "text",
          }}
          value={displayValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          inputMode="decimal"
          disabled={isDisabled}
        />
        {position === "right" && <span className="input-icon">{icon}</span>}
      </div>
      {errorMessage && <span className="error-message">{errorMessage}</span>}
    </div>
  );
}

export default CalcInput;
