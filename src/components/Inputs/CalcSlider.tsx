import type { ChangeEvent } from 'react';
interface CalcSliderProps {
  startRange: number;
  step?: number;
  endRange: number;
  sliderColor: string;
  onChangeFunction: (value: number) => void;
  title: string;
  startValue: number;
}
function CalcSlider({
  startRange,
  step = 1,
  endRange,
  sliderColor,
  onChangeFunction,
  title,
  startValue,
}: CalcSliderProps) {
  const sliderValue = Math.min(endRange, Math.max(startRange, startValue));

  const progress =
    endRange > startRange ? ((sliderValue - startRange) / (endRange - startRange)) * 100 : 0;

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    onChangeFunction(value);
  };

  return (
    <div className="flex min-w-0 w-full max-w-[40.625rem] flex-col items-center relative my-6 mx-auto">
      <p className="text-base compact:text-lg font-bold text-gray-800 text-center mb-10">{title}</p>

      <div
        className="absolute bottom-8 max-w-full px-2 py-1 bg-[#451e70] text-white rounded-sm text-sm font-bold text-center pointer-events-none"
        style={{
          left: `${progress}%`,
          transform: `translateX(-${progress}%)`,
        }}
      >
        {sliderValue}
      </div>
      <div className="flex justify-between items-center w-full relative">
        <span className="shrink-0 text-sm text-gray-600">{startRange}</span>
        <input
          type="range"
          aria-label={title}
          min={startRange}
          step={step}
          max={endRange}
          disabled={endRange <= startRange}
          value={sliderValue}
          onChange={handleChange}
          style={{ background: sliderColor }}
          className="appearance-none min-w-0 flex-1 h-2 rounded-sm bg-gray-300 outline-hidden mx-4 cursor-pointer relative"
        />

        <span className="shrink-0 text-sm text-gray-600">{endRange}</span>
      </div>
    </div>
  );
}

export default CalcSlider;
