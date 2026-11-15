import CalcInput from './CalcInput';
import CalcDropDownMenu from './CalcDropDownMenu';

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
    <div className="flex items-end">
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
        ariaLabel={`${labelName.replace(/:$/, '')} frequency`}
        dropdownWidth={dropdownWidth}
        items={items}
        dropdownValue={dropdownValue}
        dropdownChange={dropdownChange}
      />
    </div>
  );
}

export default InlineInputAndDropdown;
