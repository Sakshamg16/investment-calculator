import type { CalcInputProps } from './CalcInput.tsx';
import type { CalcDropDownMenuProps } from './CalcDropDownMenu.tsx';
type InlineInputAndDropdownProps = CalcInputProps &
  Omit<CalcDropDownMenuProps, 'dropdownLabel' | 'ariaLabel'>;
import CalcInput from './CalcInput.tsx';
import CalcDropDownMenu from './CalcDropDownMenu.tsx';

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
}: InlineInputAndDropdownProps) {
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
