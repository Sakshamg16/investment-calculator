import React from "react";
import "../index.css";

function CalcDropDownMenu({
  dropdownWidth,
  items,
  dropdownLabel,
  dropdownValue,
  dropdownChange,
}) {
  return (
    <div className="dropdown-container" style={{ width: dropdownWidth }}>
      {dropdownLabel && (
        <label htmlFor="dropdown" className="input-label">
          {dropdownLabel}
        </label>
      )}
      <div className="dropdown-wrapper">
        <select
          className="dropdown"
          value={dropdownValue}
          onChange={dropdownChange}
        >
          {items.map((item, index) => (
            <option key={index} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default CalcDropDownMenu;
