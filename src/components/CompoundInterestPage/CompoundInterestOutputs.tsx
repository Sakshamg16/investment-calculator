import type { Ref } from 'react';
import type { CompoundInputs, CompoundScenario } from '../../types/calculations.ts';
interface CompoundInterestOutputsProps {
  scenario: CompoundScenario;
  calculateRef: Ref<HTMLDivElement>;
}
import { convertToStackedChartFormat } from '../../presentation/compoundInterest.ts';
import CalcStat from '../DataVisualisation/CalcStat.tsx';
import { useSavedBaseline } from '../../hooks/useSavedBaseline.ts';
import { calculateCI } from '../../scripts/compoundInterest.ts';
import { parseCompoundInputs, validated } from '../../validation/calculators.ts';
import ScenarioComparison from '../Calculators/ScenarioComparison.tsx';
import CalcStackedChart from '../DataVisualisation/CalcStackedChart.tsx';

function CompoundInterestOutputs({ scenario, calculateRef }: CompoundInterestOutputsProps) {
  const { inputs, result: compoundInterestYears } = scenario;
  const saved = useSavedBaseline<CompoundInputs, CompoundScenario>('compound', (raw) => {
    const inputs = validated(parseCompoundInputs(raw));
    return { inputs, result: calculateCI(inputs) };
  });
  const baseline = saved.baseline;
  const year = Math.min(inputs.years, baseline?.inputs.years ?? inputs.years);
  const prior = baseline?.result.yearlyData[year - 1];
  const current = compoundInterestYears.yearlyData[year - 1];
  const comparison = prior &&
    baseline && {
      description: `Both scenarios at the end of year ${year}. Baseline term ${baseline.inputs.years} yr · Current term ${inputs.years} yr.`,
      rows: [
        { label: 'Investment value', baseline: prior.totalAmount, current: current.totalAmount },
        {
          label: 'Interest earned',
          baseline: prior.interestAccrued,
          current: current.interestAccrued,
        },
      ],
    };

  const graphData = convertToStackedChartFormat(compoundInterestYears);
  const labels = graphData[0];
  const datasets = graphData[1];
  const colors = ['#451e70', '#008080', '#F5B041'];

  const total_amount = compoundInterestYears['yearlyData'].at(-1)?.totalAmount;
  const initial_investment = compoundInterestYears['yearlyData'].at(-1)?.initialInvestment;
  const total_deposits = compoundInterestYears['yearlyData'].at(-1)?.totalDeposits;
  const total_interest = compoundInterestYears['yearlyData'].at(-1)?.interestAccrued;

  return (
    <div className="flex min-w-0 w-full flex-col">
      <div
        className="grid grid-cols-1 wide:grid-cols-2 justify-evenly gap-5 mb-5 items-stretch"
        ref={calculateRef}
      >
        <CalcStat label="Investment Value:" text={total_amount} />
        <CalcStat label="Accrued Interest:" text={total_interest} />
        <CalcStat label="Initial Investment:" text={initial_investment} />
        <CalcStat label="Total Deposits:" text={total_deposits} />
      </div>

      <p className="mb-4 text-sm text-gray-700">
        Projected after {inputs.years} {inputs.years === 1 ? 'year' : 'years'} at a constant rate,
        before tax and fees. Values are in future dollars.
      </p>
      <div className="mb-5">
        <ScenarioComparison
          comparison={comparison}
          onSave={() => saved.save(inputs, scenario)}
          onDelete={saved.remove}
          status={saved.message}
        />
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
