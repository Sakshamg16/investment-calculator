import React, { useRef } from "react";
import PropertyInputs from "./PropertyInputs";
import CalcStat from "./CalcStat";

function PropertyInputAndResult({
  setPropertyData,
  timeframe,
  netProfit,
  equityInProperty,
  totalInterestPaid,
  propertyPrice,
}) {
  const calculateRef = useRef(null);
  const scrollToResults = () => {
    console.log("yes scrolling");
    console.log(calculateRef.current);
    if (calculateRef.current) {
      calculateRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };
  var calc_stat_color = "#451e70";
  var calc_stat_height = "110px";
  return (
    <div className="property-results">
      <PropertyInputs
        setPropertyData={setPropertyData}
        scrollToResults={scrollToResults}
      />
      <div className="property-metrics" ref={calculateRef}>
        <h3 className="property-input-title">
          Projection of {timeframe} Years
        </h3>
        <CalcStat
          label="Net Profit:"
          text={netProfit}
          size="50px"
          color={calc_stat_color}
          cardHeight={calc_stat_height}
        />
        <CalcStat
          label="Equity in Property:"
          text={equityInProperty}
          size="50px"
          color={calc_stat_color}
          cardHeight={calc_stat_height}
        />
        <CalcStat
          label="Total Interest Paid:"
          text={totalInterestPaid}
          size="50px"
          color={calc_stat_color}
          cardHeight={calc_stat_height}
        />
        <CalcStat
          label="Property Price:"
          text={propertyPrice}
          size="50px"
          color={calc_stat_color}
          cardHeight={calc_stat_height}
        />
      </div>
    </div>
  );
}

export default PropertyInputAndResult;
