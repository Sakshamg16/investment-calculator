import type { CSSProperties, ReactNode } from 'react';
interface CalcStatProps {
  label: string;
  text?: number;
  altText?: ReactNode;
  cardWidth?: CSSProperties['width'];
  cardHeight?: CSSProperties['height'];
}
import { formatCurrency } from '../../presentation/currency.ts';
function CalcStat({ label, text, altText, cardWidth, cardHeight }: CalcStatProps) {
  const formattedText = formatCurrency(text);

  return (
    <div
      className={`bg-gray-50 rounded-lg shadow-md p-8 pt-20 pb-20 flex items-center justify-center text-center mt-0 relative`}
      style={{ width: cardWidth, height: cardHeight, maxHeight: '7.8125rem' }}
    >
      <p className="absolute top-2 left-3 c-mob-xs:text-sm c-mob-lg:text-base font-bold text-black m-0">
        {label}
      </p>
      <h3 className="font-bold font-mono whitespace-nowrap break-words text-[#451e70] c-mob-xs:text-[1.75rem] c-mob-lg:text-[2.5rem] c-sm:text-[3rem] c-lg:text-[50px] ">
        {altText != null ? altText : formattedText}
      </h3>
    </div>
  );
}

export default CalcStat;
