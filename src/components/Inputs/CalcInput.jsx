import { useId } from "react";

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
}) {
  const inputId = useId();

  const formatNumberWithCommas = (number) => {
    if (number === "") return "";
    const numberStr = number.toString(); // Ensure it's a string
    const parts = numberStr.split(".");
    parts[0] = Number(parts[0]).toLocaleString(); // Format integer part with commas
    return parts.length > 1 ? parts.join(".") : parts[0]; // Rejoin with decimal if present
  };

  const displayValue = formatNumberWithCommas(value);

  const handleInputChange = (e) => {
    if (isDisabled) return;
    const rawInput = e.target.value.replace(/,/g, "");
    if (/^\d*\.?\d*$/.test(rawInput)) {
      onChange(rawInput);
    }
  };

  const handleKeyDown = (e) => {
    if (isDisabled) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const char = e.key;
    const allowedKeys = [
      "Backspace",
      "ArrowLeft",
      "ArrowRight",
      "Tab",
      "Delete",
      "Home",
      "End",
      "Enter",
      "Escape",
    ];
    const isDigit = /^[0-9]$/.test(char);

    if (!isDigit && char !== "." && !allowedKeys.includes(char)) {
      e.preventDefault();
    }

    if (char === "." && displayValue.includes(".")) {
      e.preventDefault();
    }
  };

  return (
    <div className="flex flex-col relative m-5">
      <label htmlFor={inputId} className="mb-2 text-sm text-black">
        {labelName}{" "}
        {labelFaded && (
          <span className="ml-1 text-xs font-normal text-gray-500">
            {labelFaded}
          </span>
        )}
      </label>
      <div
        className={`flex items-center relative border-2 border-[#451e70] rounded-lg shadow-xs bg-white p-2 ${
          position === "left" ? "pr-4" : "pl-4"
        }`}
        style={{
          width: `calc(${inputWidth} + 20px)`,
          backgroundColor: isDisabled ? "#e0e0e0" : "white",
        }}
      >
        {position === "left" && (
          <span className="absolute left-2 text-lg text-gray-700">{icon}</span>
        )}
        <input
          type="text"
          id={inputId}
          aria-invalid={!!errorMessage}
          aria-describedby={errorMessage ? `${inputId}-error` : undefined}
          className={`flex-1 text-lg outline-hidden bg-transparent ${
            position === "left" ? "pl-3" : "pr-3"
          }`}
          style={{
            width: inputWidth,
            cursor: isDisabled ? "not-allowed" : "text",
          }}
          value={displayValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          inputMode="decimal"
          disabled={isDisabled}
        />
        {position === "right" && (
          <span className="absolute right-2 text-lg text-gray-700">{icon}</span>
        )}
      </div>
      {errorMessage && (
        <span id={`${inputId}-error`} className="absolute text-sm text-red-500 font-normal -bottom-6">
          {errorMessage}
        </span>
      )}
    </div>
  );
}

export default CalcInput;
