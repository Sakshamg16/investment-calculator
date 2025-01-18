import React, { useRef } from "react";
import PropertyInputs from "./PropertyInputs";
import CalcStat from "../DataVisualisation/CalcStat";

function PropertyInputAndResult({
  setPropertyData,
  timeframe,
  netProfit,
  equityInProperty,
  totalInterestPaid,
  propertyPrice,
  currentRepayment,
  setTimeframe,
}) {
  const calculateRef = useRef(null);
  const scrollToResults = () => {
    console.log("yes scrolling");
    console.log(calculateRef.current);
    if (calculateRef.current) {
      calculateRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };
  return (
    <div className="flex c-mob-xs:flex-col c-lg:flex-row c-mob-xs:items-center c-lg:items-start gap-4 m-6 mb-0">
      <PropertyInputs
        setPropertyData={setPropertyData}
        scrollToResults={scrollToResults}
        currentRepayment={currentRepayment}
        timeframe={timeframe}
        setTimeframe={setTimeframe}
      />
      <div
        className="flex flex-col gap-5 c-mob-xs:w-full c-lg:w-[30%]"
        ref={calculateRef}
      >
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
