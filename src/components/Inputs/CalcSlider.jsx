import React, { useState } from "react";

function CalcSlider({
  startRange,
  endRange,
  sliderColor,
  onChangeFunction,
  title,
  startValue,
}) {
  const [sliderValue, setSliderValue] = useState(startValue);

  if (sliderValue > endRange) {
    setSliderValue(endRange);
  }
  if (sliderValue < startRange) {
    setSliderValue(startRange);
  }

  const handleChange = (e) => {
    const value = Number(e.target.value);
    setSliderValue(value);
    onChangeFunction(value);
  };

  return (
    <div className="flex flex-col items-center relative my-6 mx-auto c-mob-xs:w-[250px] c-mob-lg:w-[400px] c-sm:w-[500px] c-md:w-[650px]">
      <p className="c-mob-xs:text-base c-mob-lg:text-lg font-bold text-gray-800 mb-10">
        {title}
      </p>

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
      <div className="flex justify-between items-center w-full relative">
        <span className="text-sm text-gray-600">{startRange}</span>
        <input
          type="range"
          min={startRange}
          max={endRange}
          value={sliderValue}
          onChange={handleChange}
          style={{ background: sliderColor }}
          className="appearance-none w-full h-2 rounded bg-gray-300 outline-none mx-4 cursor-pointer relative"
        />

        <span className="text-sm text-gray-600">{endRange}</span>
      </div>
    </div>
  );
}

export default CalcSlider;
