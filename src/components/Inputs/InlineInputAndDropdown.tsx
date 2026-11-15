import type { CalcInputProps } from './CalcInput.tsx';
import type { CalcDropDownMenuProps } from './CalcDropDownMenu.tsx';
type InlineInputAndDropdownProps = CalcInputProps & Omit<CalcDropDownMenuProps, 'ariaLabel'>;
import CalcInput from './CalcInput.tsx';
import CalcDropDownMenu from './CalcDropDownMenu.tsx';

function InlineInputAndDropdown({
  labelName,
  labelFaded,
  errorMessage,
  icon,
  position,
  items,
  value,
  onChange,
  dropdownLabel,
  dropdownValue,
  dropdownChange,
}: InlineInputAndDropdownProps) {
  return (
    <div className="input-frequency-pair">
      <CalcInput
        labelName={labelName}
        labelFaded={labelFaded}
        icon={icon}
        position={position}
        value={value}
        onChange={onChange}
        errorMessage={errorMessage}
      />
      <CalcDropDownMenu
        ariaLabel={dropdownLabel ?? `${labelName.replace(/:$/, '')} frequency`}
        dropdownLabel={dropdownLabel}
        items={items}
        dropdownValue={dropdownValue}
        dropdownChange={dropdownChange}
      />
    </div>
  );
}

export default InlineInputAndDropdown;
