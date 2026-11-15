import type { Ref } from 'react';
import type { CompoundResult } from '../../types/calculations.ts';
interface CompoundInterestOutputsProps {
  compoundInterestYears: CompoundResult;
  calculateRef: Ref<HTMLDivElement>;
}
import { convertToStackedChartFormat } from '../../presentation/compoundInterest.ts';
import CalcStat from '../DataVisualisation/CalcStat.tsx';
import CalcStackedChart from '../DataVisualisation/CalcStackedChart.tsx';

function CompoundInterestOutputs({
  compoundInterestYears,
  calculateRef,
}: CompoundInterestOutputsProps) {
  const graphData = convertToStackedChartFormat(compoundInterestYears);
  const labels = graphData[0];
  const datasets = graphData[1];
  const colors = ['#451e70', '#008080', '#F5B041'];

  const total_amount = compoundInterestYears['yearlyData'].at(-1)?.totalAmount;
  const initial_investment = compoundInterestYears['yearlyData'].at(-1)?.initialInvestment;
  const total_deposits = compoundInterestYears['yearlyData'].at(-1)?.totalDeposits;
  const total_interest = compoundInterestYears['yearlyData'].at(-1)?.interestAccrued;

  return (
    <div className="flex flex-col c-mob-xs:w-full c-lg:w-[65%]">
      <div
        className="grid c-mob-xs:grid-cols-1 c-lg:grid-cols-2 justify-evenly gap-5 mb-5 items-stretch"
        ref={calculateRef}
      >
        <CalcStat label="Investment Value:" text={total_amount} />
        <CalcStat label="Accrued Interest:" text={total_interest} />
        <CalcStat label="Initial Investment:" text={initial_investment} />
        <CalcStat label="Total Deposits:" text={total_deposits} />
      </div>

      <CalcStackedChart
        labels={labels}
        datasets={datasets}
        colors={colors}
        x_title="Years"
        y_title="Investment Value"
        height="26rem"
        stacked_title=" Investment Value"
      />
    </div>
  );
}

export default CompoundInterestOutputs;
