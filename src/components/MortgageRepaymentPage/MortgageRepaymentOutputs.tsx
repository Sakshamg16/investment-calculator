import type { Ref } from 'react';
import type { MortgageInputs, MortgageResult, MortgageScenario } from '../../types/calculations.ts';
import type { ChartSeries } from '../../types/presentation.ts';
interface MortgageRepaymentOutputsProps {
  minimumRepayment: number;
  loanTermTaken: number;
  interestSaved: number;
  timeSaved: MortgageResult['timeSaved'];
  mortgageInputs: MortgageInputs;
  setMortgageData: (data: MortgageScenario) => void;
  labels: string[];
  datasets: ChartSeries[];
  colors: string[];
  calculateRef: Ref<HTMLDivElement>;
  setRepayment: (repayment: number) => void;
  repayment: number;
}
import CalcStat from '../DataVisualisation/CalcStat.tsx';
import CalcStackedChart from '../DataVisualisation/CalcStackedChart.tsx';
import CalcSlider from '../Inputs/CalcSlider.tsx';
import { calculateMortgageDetails } from '../../scripts/propertyCalculations.ts';

function MortgageRepaymentOutputs({
  minimumRepayment,
  loanTermTaken,
  interestSaved,
  timeSaved,
  mortgageInputs,
  setMortgageData,
  labels,
  datasets,
  colors,
  calculateRef,
  setRepayment,
  repayment,
}: MortgageRepaymentOutputsProps) {
  const maxRepayment = Math.max(minimumRepayment, Math.ceil((minimumRepayment * 5) / 1000) * 1000);

  const handleRepaymentChange = (value: number) => {
    const mortgageDetails = calculateMortgageDetails({
      ...mortgageInputs,
      customMortgageRepayment: value,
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
          label={`Net ${mortgageInputs['repaymentFrequency']}  Minimum Mortgage Repayment:`}
          text={minimumRepayment}
        />
        <CalcStat label="Years left till Loan Paid off:" altText={loanTermTaken} />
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

      <CalcStackedChart
        labels={labels}
        datasets={datasets}
        colors={colors}
        x_title="Years"
        height="35rem"
        title="Principal vs Interest paid over the Years"
        stacked_title=" Total Paid"
      />
    </div>
  );
}

export default MortgageRepaymentOutputs;
