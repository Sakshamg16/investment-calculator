import React from "react";

function CalcDropDownMenu({
  dropdownWidth,
  items,
  dropdownLabel,
  dropdownValue,
  dropdownChange,
}) {
  return (
    <div
      className={`flex flex-col relative m-5`}
      style={{ width: dropdownWidth }}
    >
      {dropdownLabel && (
        <label htmlFor="dropdown" className="mb-2 text-sm text-black">
          {dropdownLabel}
        </label>
      )}
      <div className="relative">
        <select
          id="dropdown"
          className="w-full px-3 py-2 text-base border-2 border-[#451e70] rounded-lg shadow-sm bg-white appearance-none h-[46px]"
          value={dropdownValue}
          onChange={dropdownChange}
        >
          {items.map((item, index) => (
            <option key={index} value={item}>
              {item}
            </option>
          ))}
        </select>
        <span className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none text-xs">
          ▼
        </span>
      </div>
    </div>
  );
}

export default CalcDropDownMenu;
