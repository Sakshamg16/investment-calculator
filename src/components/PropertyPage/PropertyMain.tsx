import type { PropertyInputs, PropertyScenario } from '../../types/calculations.ts';
import { parsePropertyInputs, validated } from '../../validation/calculators.ts';
import { useSavedBaseline } from '../../hooks/useSavedBaseline.ts';
import { averageMonthlyCashflow } from '../../presentation/scenarios.ts';
import ScenarioComparison from '../Calculators/ScenarioComparison.tsx';
import PropertyProjection from './PropertyProjection.tsx';
import { useEffect, useState } from 'react';
import PropertyInputAndResult from './PropertyInputAndResult.tsx';
import { setFavicon } from '../../scripts/setFavicon.ts';
import { calculatePropertyGrowth } from '../../scripts/propertyCalculations.ts';
import {
  createInitialPropertyData,
  links,
  homeGrowth,
  homeLoan,
  moneyGrowth,
} from '../../data/initialData.ts';
import CalcSlider from '../Inputs/CalcSlider.tsx';
import PageTitle from '../OtherLayout/PageTitle.tsx';
import PropertyGrowthFAQData from '../../data/PropertyGrowthFAQData.json';
import repaymentFaq from '../../data/repaymentFAQData.json';
import FAQSection from '../FAQ/FAQSection.tsx';
import CalculatorGrid from '../Calculators/CalculatorGrid.tsx';
import CalcHeader from '../OtherLayout/CalcHeader.tsx';
import { assets } from '../../assets/assets.ts';
import CalcFooter from '../OtherLayout/CalcFooter.tsx';

const propertyFaq = [...PropertyGrowthFAQData, ...repaymentFaq];

function PropertyMain() {
  useEffect(() => {
    document.title = 'Property Growth Calculator';
    setFavicon(assets.homeGrowth);
  }, []);

  const [propertyData, setPropertyData] = useState(createInitialPropertyData);

  const saved = useSavedBaseline<PropertyInputs, PropertyScenario>('property', (raw) => {
    const inputs = validated(parsePropertyInputs(raw));
    return {
      propertyInputData: inputs,
      propertyGrowthData: calculatePropertyGrowth(inputs),
    };
  });
  const propertyInputData = propertyData.propertyInputData;
  const propertyGrowthData = propertyData.propertyGrowthData;

  const minRepayment = propertyGrowthData[0]['minimumRepayment'];
  const maxRepayment = Math.max(minRepayment, Math.ceil((minRepayment * 4) / 1000) * 1000);

  const [timeframe, setTimeframe] = useState(10);
  const [newRepayment, setNewRepayment] = useState(minRepayment);

  const loanTermTaken = propertyGrowthData.length;

  const { netProfit, equityInProperty, totalInterestPaid, appreciatedPropertyPrice, cashflow } =
    propertyGrowthData[timeframe - 1];
  const baseline = saved.baseline;
  const sameDollarBasis = baseline?.propertyInputData.inflation === propertyInputData.inflation;
  const year = Math.min(timeframe, baseline?.propertyGrowthData.length ?? timeframe);
  const prior = baseline?.propertyGrowthData[year - 1];
  const current = propertyGrowthData[year - 1];

  const handleTimeframeChange = (value: number) => {
    setTimeframe(value);
  };
  const handleRepaymentChange = (value: number) => {
    setNewRepayment(value);
    const newPropertyGrowthData = calculatePropertyGrowth(
      propertyInputData,
      value === minRepayment ? null : value
    );
    const newPropertyData = {
      propertyInputData: propertyInputData,
      propertyGrowthData: newPropertyGrowthData,
    };
    setPropertyData(newPropertyData);
    const newTimeframe = newPropertyGrowthData.length;
    if (newTimeframe <= timeframe) {
      setTimeframe(newTimeframe);
    }
  };

  const calculators = [moneyGrowth, homeLoan, homeGrowth];

  return (
    <div>
      <CalcHeader links={links} />
      <div className="page-container page-container-wide flex flex-col justify-center">
        <PageTitle
          title="Property Growth Calculator"
          subtitle="Plan smarter, invest better – understand how your property’s value can grow over time."
        />
        <PropertyInputAndResult
          setPropertyData={(data) => {
            setPropertyData(data);
            setNewRepayment(data.propertyGrowthData[0].minimumRepayment);
          }}
          timeframe={timeframe}
          netProfit={netProfit}
          equityInProperty={equityInProperty}
          totalInterestPaid={totalInterestPaid}
          propertyPrice={appreciatedPropertyPrice}
          monthlyCashflow={averageMonthlyCashflow(cashflow)}
          adjustedForInflation={propertyInputData.inflation === 'Yes'}
          setTimeframe={setTimeframe}
        />
        <div className="grid min-w-0 grid-cols-1 gap-12 wide:grid-cols-2">
          <CalcSlider
            startRange={1}
            endRange={Number(loanTermTaken)}
            sliderColor="#451e70"
            title="Investment Timeframe (Years)"
            onChangeFunction={handleTimeframeChange}
            startValue={timeframe}
          />
          <CalcSlider
            startRange={Number(minRepayment)}
            endRange={Number(maxRepayment)}
            sliderColor="#451e70"
            title={
              propertyInputData['repaymentFrequency'] + ' Mortgage Repayment (starting at min)'
            }
            onChangeFunction={handleRepaymentChange}
            startValue={Math.max(minRepayment, newRepayment)}
          />
        </div>
        <ScenarioComparison
          comparison={
            prior
              ? {
                  description: sameDollarBasis
                    ? `Both scenarios at year ${year}${year < timeframe ? ' (the last year in the saved baseline)' : ''}. Profit excludes tax and selling costs.`
                    : 'The scenarios use different dollar bases. Use the same inflation setting to compare.',
                  rows: sameDollarBasis
                    ? [
                        {
                          label: 'Monthly cashflow',
                          baseline: averageMonthlyCashflow(prior.cashflow),
                          current: averageMonthlyCashflow(current.cashflow),
                        },
                        {
                          label: 'Equity',
                          baseline: prior.equityInProperty,
                          current: current.equityInProperty,
                        },
                        {
                          label: 'Profit before tax and selling costs',
                          baseline: prior.netProfit,
                          current: current.netProfit,
                        },
                      ]
                    : [],
                }
              : undefined
          }
          onSave={() =>
            saved.save(
              {
                ...propertyInputData,
                customMortgageRepayment: newRepayment === minRepayment ? null : newRepayment,
              },
              propertyData
            )
          }
          onDelete={saved.remove}
          status={saved.message}
        />
        <PropertyProjection propertyData={propertyData} />
        <div className="w-full mt-20">
          <FAQSection data={propertyFaq} />
        </div>
        <div className="w-full mt-20">
          <CalculatorGrid calculators={calculators} title="Calculators that might interest you" />
        </div>
      </div>
      <CalcFooter />
    </div>
  );
}

export default PropertyMain;
