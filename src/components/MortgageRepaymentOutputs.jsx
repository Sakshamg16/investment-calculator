import React, { useState } from "react";
import CalcStat from "./CalcStat";
import CalcStackedChart from "./CalcStackedChart";
import CalcSlider from "./CalcSlider";
import { calculateMortgageDetails } from "../scripts/propertyCalculations";
import PropertyInputs from "./PropertyInputs";

function MortgageRepaymentOutputs({
  minimumRepayment,
  loanTermTaken,
  mortgageInputs,
  setMortgageData,
  labels,
  datasets,
  colors,
  calculateRef,
}) {
  var calc_stat_color = "#451e70";
  let maxRepayment = Math.round((minimumRepayment * 5) / 1000) * 1000;

  const handleRepaymentChange = (value) => {
    const mortgageDetails = calculateMortgageDetails(
      mortgageInputs["borrowedAmount"],
      mortgageInputs["interestRate"],
      mortgageInputs["loanTerm"],
      mortgageInputs["repaymentFrequency"],
      mortgageInputs["repaymentType"],
      value
    );
    const mortgageData = {
      mortgageInputs: mortgageInputs,
      mortgageDetails: mortgageDetails,
    };

    setMortgageData(mortgageData);
  };

  return (
    <div className="mortgage-results-container">
      <div className="mortgage-metrics-container" ref={calculateRef}>
        <CalcStat
          label="Net Monthly Minimum Mortgage Repayment:"
          text={minimumRepayment}
          size="50px"
          color={calc_stat_color}
        />
        <CalcStat
          label="Years left till Loan Paid off:"
          altText={loanTermTaken}
          size="50px"
          color={calc_stat_color}
        />
      </div>

      <CalcSlider
        startRange={Number(minimumRepayment)}
        endRange={Number(maxRepayment)}
        sliderColor="#451e70"
        title="Monthly Mortgage Repayment (starting at min)"
        onChangeFunction={handleRepaymentChange}
      />

      <CalcStackedChart
        labels={labels}
        datasets={datasets}
        colors={colors}
        x_title="Years"
        height="20rem"
        title="Principal vs Interest paid over the Years"
      />
    </div>
  );
}

export default MortgageRepaymentOutputs;
