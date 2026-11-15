import type { ReactNode } from 'react';
interface CalcStatProps {
  label: string;
  text?: number;
  altText?: ReactNode;
}
import { formatCurrency } from '../../presentation/currency.ts';
function CalcStat({ label, text, altText }: CalcStatProps) {
  const formattedText = formatCurrency(text);

  return (
    <div className="min-w-0 bg-gray-50 rounded-lg shadow-md px-4 pt-14 pb-6 flex items-center justify-center text-center mt-0 relative min-h-40">
      <p className="absolute top-2 left-3 right-3 text-left text-sm compact:text-base font-bold text-black m-0">
        {label}
      </p>
      <h3 className="min-w-0 max-w-full font-bold font-mono wrap-anywhere text-[#451e70] text-[1.75rem] compact:text-[2.5rem] md:text-[3rem] wide:text-[50px] ">
        {altText != null ? altText : formattedText}
      </h3>
    </div>
  );
}

export default CalcStat;
