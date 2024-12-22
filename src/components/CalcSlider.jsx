import React, { useState } from "react";
import "../index.css"; // Assuming you have global styles

function CalcSlider({
  startRange,
  endRange,
  sliderLength,
  sliderColor,
  onChangeFunction,
  title,
}) {
  const [sliderValue, setSliderValue] = useState(startRange);

  // Handle slider change
  const handleChange = (e) => {
    const value = Number(e.target.value);
    setSliderValue(value);
    onChangeFunction(value); // Call the parent function with updated value
  };

  return (
    <div className="slider-container" style={{ width: sliderLength }}>
      {/* Slider Title */}
      <p className="slider-title">{title}</p>

      {/* Slider Value Display */}
      <div
        className="slider-value"
        style={{
          left: `${
            ((sliderValue - startRange) / (endRange - startRange)) * 100
          }%`,
        }}
      >
        {sliderValue}
      </div>

      {/* Range Start */}
      <div className="slider-range-labels">
        <span>{startRange}</span>

        {/* Slider */}
        <input
          type="range"
          min={startRange}
          max={endRange}
          value={sliderValue}
          onChange={handleChange}
          style={{ background: sliderColor }}
          className="slider-input"
        />

        {/* Range End */}
        <span>{endRange}</span>
      </div>
    </div>
  );
}

export default CalcSlider;
