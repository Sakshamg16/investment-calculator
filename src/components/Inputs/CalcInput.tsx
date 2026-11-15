import type { ChangeEvent, ReactNode } from 'react';
export interface CalcInputProps {
  inputWidth: string;
  labelName: string;
  labelFaded?: string;
  position?: 'left' | 'right';
  icon?: ReactNode;
  value: string | number | undefined;
  onChange: (value: string) => void;
  errorMessage?: string;
  isDisabled?: boolean;
  allowNegative?: boolean;
}
import { useId, useRef, useLayoutEffect } from 'react';

function CalcInput({
  inputWidth,
  labelName,
  labelFaded,
  position,
  icon,
  value,
  onChange,
  errorMessage,
  isDisabled = false,
  allowNegative = false,
}: CalcInputProps) {
  const inputId = useId();

  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCaretRef = useRef<number | null>(null);
  const text = String(value ?? '');
  const [whole, fraction] = text.split('.');
  const displayValue =
    whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (fraction === undefined ? '' : '.' + fraction);

  useLayoutEffect(() => {
    if (pendingCaretRef.current === null || !inputRef.current) return;
    const position = pendingCaretRef.current;
    let digits = 0;
    let caret = 0;
    while (caret < displayValue.length && digits < position) {
      if (displayValue[caret] !== ',') digits++;
      caret++;
    }
    inputRef.current.setSelectionRange(caret, caret);
    pendingCaretRef.current = null;
  }, [displayValue]);

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (isDisabled) return;
    const rawInput = event.target.value.replace(/,/g, '');
    const pattern = allowNegative ? /^-?\d*\.?\d*$/ : /^\d*\.?\d*$/;
    if (pattern.test(rawInput)) {
      pendingCaretRef.current = event.target.value
        .slice(0, event.target.selectionStart ?? event.target.value.length)
        .replace(/,/g, '').length;
      onChange(rawInput);
    }
  };

  return (
    <div className="flex flex-col relative m-5">
      <label htmlFor={inputId} className="mb-2 text-sm text-black">
        {labelName}{' '}
        {labelFaded && <span className="ml-1 text-xs font-normal text-gray-500">{labelFaded}</span>}
      </label>
      <div
        className={`flex items-center relative border-2 border-[#451e70] rounded-lg shadow-xs bg-white p-2 ${
          position === 'left' ? 'pr-4' : 'pl-4'
        }`}
        style={{
          width: `calc(${inputWidth} + 20px)`,
          backgroundColor: isDisabled ? '#e0e0e0' : 'white',
        }}
      >
        {position === 'left' && (
          <span className="absolute left-2 text-lg text-gray-700">{icon}</span>
        )}
        <input
          type="text"
          ref={inputRef}
          id={inputId}
          aria-invalid={!!errorMessage}
          aria-describedby={errorMessage ? `${inputId}-error` : undefined}
          className={`flex-1 text-lg outline-hidden bg-transparent ${
            position === 'left' ? 'pl-3' : 'pr-3'
          }`}
          style={{
            width: inputWidth,
            cursor: isDisabled ? 'not-allowed' : 'text',
          }}
          value={displayValue}
          onChange={handleInputChange}
          inputMode="decimal"
          disabled={isDisabled}
        />
        {position === 'right' && (
          <span className="absolute right-2 text-lg text-gray-700">{icon}</span>
        )}
      </div>
      {errorMessage && (
        <span
          id={`${inputId}-error`}
          className="absolute text-sm text-red-500 font-normal -bottom-6"
        >
          {errorMessage}
        </span>
      )}
    </div>
  );
}

export default CalcInput;
