import type { PropertyInputsProps } from './PropertyInputs.tsx';
interface PropertyInputAndResultProps extends Omit<PropertyInputsProps, 'scrollToResults'> {
  netProfit: number;
  equityInProperty: number;
  totalInterestPaid: number;
  propertyPrice: number;
  monthlyCashflow: number;
  adjustedForInflation: boolean;
}
import { useRef } from 'react';
import PropertyInputs from './PropertyInputs.tsx';
import { formatCurrency } from '../../presentation/currency.ts';
import CalcStat from '../DataVisualisation/CalcStat.tsx';

function PropertyInputAndResult({
  setPropertyData,
  timeframe,
  netProfit,
  equityInProperty,
  totalInterestPaid,
  propertyPrice,
  monthlyCashflow,
  adjustedForInflation,
  setTimeframe,
}: PropertyInputAndResultProps) {
  const calculateRef = useRef<HTMLDivElement>(null);
  const scrollToResults = () => {
    if (calculateRef.current) {
      calculateRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };
  return (
    <div className="property-layout my-6 wide:mx-6 mb-0">
      <PropertyInputs
        setPropertyData={setPropertyData}
        scrollToResults={scrollToResults}
        timeframe={timeframe}
        setTimeframe={setTimeframe}
      />
      <div className="flex min-w-0 w-full flex-col gap-5" ref={calculateRef}>
        <h3 className="ml-4 text-[#451e70] font-bold text-left text-2xl ">
          Projection of {timeframe} Years
        </h3>
        <div className="rounded-xl bg-[#f9fafb] p-4 text-sm text-gray-700">
          <p className="font-bold text-[#451e70]">
            Average monthly{' '}
            {monthlyCashflow === 0 ? 'cashflow' : monthlyCashflow < 0 ? 'shortfall' : 'surplus'} ·{' '}
            {formatCurrency(Math.abs(monthlyCashflow))}
          </p>
          <p className="mt-1">
            Year {timeframe} cashflow divided by 12, after loan repayments and entered costs. Year 1
            includes upfront costs.
          </p>
          <p className="mt-1">
            Assumes constant rates, rent and recurring costs.{' '}
            {adjustedForInflation
              ? 'Values are in today’s dollars (3% inflation).'
              : 'Values are in future dollars.'}
          </p>
        </div>
        <CalcStat label="Net profit before tax and selling costs" text={netProfit} />
        <CalcStat label="Equity in Property:" text={equityInProperty} />
        <CalcStat label="Total Interest Paid:" text={totalInterestPaid} />
        <CalcStat label="Property Price:" text={propertyPrice} />
      </div>
    </div>
  );
}

export default PropertyInputAndResult;
