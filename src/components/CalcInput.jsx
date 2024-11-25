import React from "react";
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
}) {
  // Handle key down to prevent invalid characters from being typed
  const handleKeyDown = (e) => {
    // Allow only numbers and a single decimal point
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

  // Validate input on change and pass valid values to the parent component
  const handleInputChange = (e) => {
    const inputValue = e.target.value;

    // Validate to ensure it's a positive number or a decimal
    if (/^\d*\.?\d*$/.test(inputValue)) {
      onChange(inputValue); // Directly pass inputValue instead of e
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
          className="input-element"
          style={{ width: inputWidth }}
          value={value}
          onChange={handleInputChange} // Uses local handler to validate
          onKeyDown={handleKeyDown} // Restrict typing to positive numbers
          inputMode="decimal" // Show number keyboard on mobile devices
        />
        {position === "right" && <span className="input-icon">{icon}</span>}
      </div>
      {errorMessage && <span className="error-message">{errorMessage}</span>}
    </div>
  );
}

export default CalcInput;
