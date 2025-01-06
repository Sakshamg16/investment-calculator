import React, { useState } from "react";
import {
  convertToTableFormat,
  convertToStackedChartFormat,
} from "../scripts/compoundInterest";
import CalcStat from "./CalcStat";
import CalcStackedChart from "./CalcStackedChart";
import { setFavicon } from "../scripts/setFavicon";

function CompoundInterestOutputs({ compoundInterestYears, calculateRef }) {
  const graphData = convertToStackedChartFormat(compoundInterestYears);
  const labels = graphData[0];
  const datasets = graphData[1];
  const colors = ["#451e70", "#008080", "#F5B041"];

  const total_amount =
    compoundInterestYears["yearlyData"].at(-1)["totalAmount"];
  const initial_investment =
    compoundInterestYears["yearlyData"].at(-1)["initialInvestment"];
  const total_deposits =
    compoundInterestYears["yearlyData"].at(-1)["totalDeposits"];
  const total_interest =
    compoundInterestYears["yearlyData"].at(-1)["interestAccrued"];

  var calc_stat_color = "#451e70";

  return (
    <div className="results-container">
      <div className="metrics-container" ref={calculateRef}>
        <CalcStat
          label="Investment Value:"
          text={total_amount}
          size="50px"
          color={calc_stat_color}
        />
        <CalcStat
          label="Accrued Interest:"
          text={total_interest}
          size="50px"
          color={calc_stat_color}
        />
        <CalcStat
          label="Initial Investment:"
          text={initial_investment}
          size="50px"
          color={calc_stat_color}
        />
        <CalcStat
          label="Total Deposits:"
          text={total_deposits}
          size="50px"
          color={calc_stat_color}
        />
      </div>

      <CalcStackedChart
        labels={labels}
        datasets={datasets}
        colors={colors}
        x_title="Years"
        y_title="Investment Value"
        height="21rem"
      />
    </div>
  );
}

export default CompoundInterestOutputs;
