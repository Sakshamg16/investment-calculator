import type { PropertyInputsProps } from './PropertyInputs.tsx';
interface PropertyInputAndResultProps extends Omit<PropertyInputsProps, 'scrollToResults'> {
  netProfit: number;
  equityInProperty: number;
  totalInterestPaid: number;
  propertyPrice: number;
}
import { useRef } from 'react';
import PropertyInputs from './PropertyInputs.tsx';
import CalcStat from '../DataVisualisation/CalcStat.tsx';

function PropertyInputAndResult({
  setPropertyData,
  timeframe,
  netProfit,
  equityInProperty,
  totalInterestPaid,
  propertyPrice,
  setTimeframe,
}: PropertyInputAndResultProps) {
  const calculateRef = useRef<HTMLDivElement>(null);
  const scrollToResults = () => {
    if (calculateRef.current) {
      calculateRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };
  return (
    <div className="flex c-mob-xs:flex-col c-lg:flex-row c-mob-xs:items-center c-lg:items-start gap-4 m-6 mb-0">
      <PropertyInputs
        setPropertyData={setPropertyData}
        scrollToResults={scrollToResults}
        timeframe={timeframe}
        setTimeframe={setTimeframe}
      />
      <div className="flex flex-col gap-5 c-mob-xs:w-full c-lg:w-[30%]" ref={calculateRef}>
        <h3 className="ml-4 text-[#451e70;] font-bold text-left text-2xl ">
          Projection of {timeframe} Years
        </h3>
        <CalcStat label="Net Profit:" text={netProfit} />
        <CalcStat label="Equity in Property:" text={equityInProperty} />
        <CalcStat label="Total Interest Paid:" text={totalInterestPaid} />
        <CalcStat label="Property Price:" text={propertyPrice} />
      </div>
    </div>
  );
}

export default PropertyInputAndResult;
