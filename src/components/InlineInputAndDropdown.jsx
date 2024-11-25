import React from "react";
import CalcInput from "./CalcInput";
import CalcDropDownMenu from "./CalcDropDownMenu";

function InlineInputAndDropdown({
  inputWidth,
  labelName,
  labelFaded,
  errorMessage,
  icon,
  position,
  dropdownWidth,
  items,
  value,
  onChange,
  dropdownValue,
  dropdownChange,
}) {
  return (
    <div className="input-and-dropdown-container">
      <CalcInput
        inputWidth={inputWidth}
        labelName={labelName}
        labelFaded={labelFaded}
        icon={icon}
        position={position}
        value={value}
        onChange={onChange}
        errorMessage={errorMessage}
      />
      <CalcDropDownMenu
        dropdownWidth={dropdownWidth}
        items={items}
        dropdownValue={dropdownValue}
        dropdownChange={dropdownChange}
      />
    </div>
  );
}

export default InlineInputAndDropdown;
