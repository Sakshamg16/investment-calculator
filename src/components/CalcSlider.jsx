import React, { useState } from "react";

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
    <div className="flex flex-col items-center relative my-6 mx-auto c-mob:w-[400px] c-sm:w-[500px] c-md:w-[650px]">
      {/* Slider Title */}
      <p className="text-lg font-bold text-gray-800 mb-10">{title}</p>

      {/* Slider Value Display */}
      <div
        className="absolute bottom-8 transform -translate-x-1/2 px-2 py-1 bg-[#451e70] text-white rounded text-sm font-bold text-center pointer-events-none"
        style={{
          left: `${
            ((sliderValue - startRange) / (endRange - startRange)) * 100
          }%`,
        }}
      >
        {sliderValue}
      </div>

      {/* Range Start */}
      <div className="flex justify-between items-center w-full relative">
        <span className="text-sm text-gray-600">{startRange}</span>

        {/* Slider */}
        <input
          type="range"
          min={startRange}
          max={endRange}
          value={sliderValue}
          onChange={handleChange}
          style={{ background: sliderColor }}
          className="appearance-none w-full h-2 rounded bg-gray-300 outline-none mx-4 cursor-pointer relative"
        />

        {/* Range End */}
        <span className="text-sm text-gray-600">{endRange}</span>
      </div>
    </div>
  );
}

export default CalcSlider;
