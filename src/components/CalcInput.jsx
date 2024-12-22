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

  // Format number with commas
  const formatNumberWithCommas = (number) => {
    if (!number) return ""; // Return empty string for empty input
    return Number(number).toLocaleString(); // Format with commas
  };

  // Synchronize displayValue with the value prop
  useEffect(() => {
    setDisplayValue(formatNumberWithCommas(value));
  }, [value]);

  const handleInputChange = (e) => {
    if (isDisabled) return; // Prevent input changes if disabled
    const rawInput = e.target.value.replace(/,/g, ""); // Remove commas
    if (/^\d*\.?\d*$/.test(rawInput)) {
      setDisplayValue(formatNumberWithCommas(rawInput)); // Update displayValue with commas
      onChange(rawInput); // Pass raw value without commas to parent
    }
  };

  const handleKeyDown = (e) => {
    if (isDisabled) return; // Prevent all key inputs if disabled

    const char = e.key;
    if (
      !/^\d$/.test(char) && // Allow digits (0-9)
      char !== "." && // Allow a decimal point
      char !== "Backspace" && // Allow backspace for deleting
      char !== "ArrowLeft" && // Allow left arrow for navigation
      char !== "ArrowRight" // Allow right arrow for navigation
    ) {
      e.preventDefault();
    }

    // Prevent multiple decimal points
    if (char === "." && value.includes(".")) {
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
            backgroundColor: isDisabled ? "#e0e0e0" : "white", // Grey if disabled
            cursor: isDisabled ? "not-allowed" : "text",
          }}
          value={displayValue} // Display the formatted value with commas
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          inputMode="decimal" // Show number keyboard on mobile devices
          disabled={isDisabled}
        />
        {position === "right" && <span className="input-icon">{icon}</span>}
      </div>
      {errorMessage && <span className="error-message">{errorMessage}</span>}
    </div>
  );
}

export default CalcInput;
