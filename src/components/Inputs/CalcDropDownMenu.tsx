import type { ChangeEventHandler } from 'react';
export interface CalcDropDownMenuProps {
  items: readonly string[];
  dropdownLabel?: string;
  dropdownValue: string | undefined;
  dropdownChange: ChangeEventHandler<HTMLSelectElement>;
  ariaLabel?: string;
}
import { useId } from 'react';
function CalcDropDownMenu({
  items,
  dropdownLabel,
  dropdownValue,
  dropdownChange,
  ariaLabel,
}: CalcDropDownMenuProps) {
  const dropdownId = useId();
  return (
    <div className="form-field">
      {dropdownLabel && (
        <label htmlFor={dropdownId} className="dropdown-label mb-2 text-sm text-black">
          {dropdownLabel}
        </label>
      )}
      <div className="field-control relative max-w-[12.5rem]">
        <select
          id={dropdownId}
          aria-label={ariaLabel}
          className="w-full px-3 py-2 text-base border-2 border-[#451e70] rounded-lg shadow-xs bg-white appearance-none h-[46px]"
          value={dropdownValue}
          onChange={dropdownChange}
        >
          {items.map((item) => (
            <option key={item} value={item}>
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
