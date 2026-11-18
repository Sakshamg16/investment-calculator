import type { Ref } from 'react';
import type {
  MortgageOptions,
  MortgageResult,
  MortgageScenario,
} from '../../types/calculations.ts';
import CalcStat from '../DataVisualisation/CalcStat.tsx';
import CalcStackedChart from '../DataVisualisation/CalcStackedChart.tsx';
import CalcSlider from '../Inputs/CalcSlider.tsx';
import { calculateMortgageDetails } from '../../scripts/mortgage.ts';
import { parseMortgageInputs, validated } from '../../validation/calculators.ts';
import { useSavedBaseline } from '../../hooks/useSavedBaseline.ts';
import { convertToPIData } from '../../presentation/property.ts';
import { formatCurrency } from '../../presentation/currency.ts';
import { formatPayoffChange, formatPayoffTime } from '../../presentation/scenarios.ts';
import ScenarioComparison from '../Calculators/ScenarioComparison.tsx';

interface MortgageRepaymentOutputsProps {
  mortgageData: MortgageScenario;
  setMortgageData: (data: MortgageScenario) => void;
  calculateRef: Ref<HTMLDivElement>;
  setRepayment: (repayment: number) => void;
  repayment: number;
}

function payoffMonths({ loanTermTaken }: MortgageResult) {
  return loanTermTaken.years * 12 + loanTermTaken.months;
}

function MortgageRepaymentOutputs({
  mortgageData,
  setMortgageData,
  calculateRef,
  setRepayment,
  repayment,
}: MortgageRepaymentOutputsProps) {
  const { mortgageInputs, mortgageDetails } = mortgageData;
  const { minimumRepayment, interestSaved, interestSavedVsMinimum, totalInterestPaid, timeSaved } =
    mortgageDetails;
  const [labels, datasets] = convertToPIData(mortgageDetails);
  const saved = useSavedBaseline<MortgageOptions, MortgageResult>('mortgage', (raw) =>
    calculateMortgageDetails(validated(parseMortgageInputs(raw)))
  );
  const baseline = saved.baseline;
  const maxRepayment = Math.max(minimumRepayment, Math.ceil((minimumRepayment * 5) / 1000) * 1000);

  const handleRepaymentChange = (value: number) => {
    const mortgageDetails = calculateMortgageDetails({
      ...mortgageInputs,
      customMortgageRepayment: value === minimumRepayment ? null : value,
    });
    const mortgageData = {
      mortgageInputs: mortgageInputs,
      mortgageDetails: mortgageDetails,
    };

    setMortgageData(mortgageData);
    setRepayment(value);
  };
  return (
    <div className="flex min-w-0 w-full flex-col">
      <div
        className="grid grid-cols-1 lg:grid-cols-2 justify-evenly gap-5 mb-5 items-stretch"
        ref={calculateRef}
      >
        <CalcStat
          label={`Minimum ${mortgageInputs.repaymentFrequency.toLowerCase()} repayment:`}
          text={minimumRepayment}
        />
        <CalcStat
          label="Time to pay off:"
          altText={formatPayoffTime(payoffMonths(mortgageDetails))}
        />
        <CalcStat label="Interest saved using Offset Account:" text={interestSaved} />
        <CalcStat
          label="Time Saved using Offset Account:"
          altText={
            <span>
              <span style={{ fontSize: 'inherit', marginRight: '4px' }}>{timeSaved.years}</span>
              <span style={{ fontSize: '14px', marginRight: '12px' }}>Years</span>
              <span style={{ fontSize: 'inherit', marginRight: '4px' }}>{timeSaved.months}</span>
              <span style={{ fontSize: '14px' }}>Months</span>
            </span>
          }
        />
      </div>

      <CalcSlider
        startRange={Number(minimumRepayment)}
        endRange={Number(maxRepayment)}
        sliderColor="#451e70"
        title={`${mortgageInputs['repaymentFrequency']} Mortgage Repayment (starting at min)`}
        onChangeFunction={handleRepaymentChange}
        startValue={Math.max(minimumRepayment, repayment)}
      />

      <div className="mb-5 space-y-4">
        <div className="rounded-xl bg-[#f9fafb] p-4 text-sm text-gray-700">
          <dl className="flex flex-wrap gap-x-8 gap-y-3">
            <div>
              <dt>Total interest paid</dt>
              <dd className="font-bold text-[#451e70]">{formatCurrency(totalInterestPaid)}</dd>
            </div>
            <div>
              <dt>Interest saved vs minimum repayments</dt>
              <dd className="font-bold text-[#451e70]">{formatCurrency(interestSavedVsMinimum)}</dd>
            </div>
          </dl>
          <p className="mt-2">
            Extra repayment savings use the same offset settings in both scenarios. Offset savings
            above compare the same repayment with and without the offset.
          </p>
          <p className="mt-1">
            Assumes a constant rate and excludes lender fees. With an interest-only period, the
            minimum shown applies after that period.
          </p>
        </div>
        <ScenarioComparison
          comparison={
            baseline
              ? {
                  description:
                    'Each scenario includes interest over its full payoff period. Payoff times are rounded to the nearest month.',
                  rows: [
                    {
                      label: 'Total interest',
                      baseline: baseline.totalInterestPaid,
                      current: totalInterestPaid,
                    },
                    {
                      label: 'Time to pay off',
                      baseline: payoffMonths(baseline),
                      current: payoffMonths(mortgageDetails),
                      format: formatPayoffTime,
                      formatChange: formatPayoffChange,
                    },
                  ],
                }
              : undefined
          }
          onSave={() =>
            saved.save(
              {
                ...mortgageInputs,
                customMortgageRepayment: repayment === minimumRepayment ? null : repayment,
              },
              mortgageDetails
            )
          }
          onDelete={saved.remove}
          status={saved.message}
        />
      </div>
      <CalcStackedChart
        labels={labels}
        datasets={datasets}
        colors={['#451e70', '#f50707']}
        x_title="Years"
        height="35rem"
        title="Principal vs Interest paid over the Years"
        stacked_title=" Total Paid"
      />
    </div>
  );
}

export default MortgageRepaymentOutputs;
