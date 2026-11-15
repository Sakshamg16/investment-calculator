import type { CSSProperties, MouseEventHandler } from 'react';
interface CalcButtonProps {
  color: string;
  onClick: MouseEventHandler<HTMLButtonElement>;
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
  text: string;
  disabled?: boolean;
}
function CalcButton({ color, onClick, width, height, text, disabled }: CalcButtonProps) {
  return (
    <button
      className={`rounded-md text-base text-white transition-opacity duration-300 ease-in-out
        ${disabled ? 'bg-gray-300 cursor-not-allowed opacity-70' : 'hover:opacity-50'}
        m-5 mr-[1.875rem] p-2.5 self-end`}
      style={{
        backgroundColor: disabled ? '#ccc' : color,
        width: width,
        height: height,
      }}
      onClick={!disabled ? onClick : undefined}
      disabled={disabled}
    >
      {text}
    </button>
  );
}

export default CalcButton;
