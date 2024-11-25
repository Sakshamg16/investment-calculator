import React, { useState } from "react";
import {
  convertToTableFormat,
  convertToStackedChartFormat,
} from "../scripts/compoundInterest";
import CalcStat from "./CalcStat";
import CalcTable from "./CalcTable";
import CalcToggle from "./CalcToggle";
import CalcStackedChart from "./CalcStackedChart";

function CompoundInterestOutputs({ compoundInterestYears }) {
  const graphData = convertToStackedChartFormat(compoundInterestYears);
  const labels = graphData[0];
  const datasets = graphData[1];
  const colors = ["#451e70", "#008080", "#F5B041"];

  const total_amount =
    "$" + compoundInterestYears["totalAmount"].toLocaleString();
  const initial_investment =
    "$" +
    compoundInterestYears["yearlyData"]
      .at(-1)
      ["initialInvestment"].toLocaleString();
  const total_deposits =
    "$" +
    compoundInterestYears["yearlyData"]
      .at(-1)
      ["totalDeposits"].toLocaleString();
  const total_interest =
    "$" +
    compoundInterestYears["yearlyData"]
      .at(-1)
      ["interestAccrued"].toLocaleString();

  var calc_stat_color = "#451e70";

  return (
    <div className="results-container">
      <div className="metrics-container">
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
        height="20rem"
      />
    </div>
  );
}

export default CompoundInterestOutputs;
