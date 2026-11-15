import { useState, useRef, useEffect } from 'react';
import CompoundInterestInputs from './CompoundInterestInputs.tsx';
import CompoundInterestOutputs from './CompoundInterestOutputs.tsx';
import CalcHeader from '../OtherLayout/CalcHeader.tsx';
import TableDisplay from '../DataVisualisation/TableDisplay.tsx';
import FAQSection from '../FAQ/FAQSection.tsx';
import PageTitle from '../OtherLayout/PageTitle.tsx';
import { convertToTableFormat } from '../../presentation/compoundInterest.ts';
import CIFAQData from '../../data/CIFAQData.json';
import CalculatorGrid from '../Calculators/CalculatorGrid.tsx';
import {
  createInitialCompoundData,
  links,
  moneyGrowth,
  homeLoan,
  homeGrowth,
} from '../../data/initialData.ts';
import { assets } from '../../assets/assets.ts';
import { setFavicon } from '../../scripts/setFavicon.ts';
import CalcFooter from '../OtherLayout/CalcFooter.tsx';

function CompoundInterestDisplay() {
  useEffect(() => {
    document.title = 'Compound Interest Calculator';
    setFavicon(assets.moneyGrowth);
  }, []);

  const calculateRef = useRef<HTMLDivElement>(null);
  const [compoundInterestYears, setCompoundInterestYears] = useState(createInitialCompoundData);

  const scrollToResults = () => {
    if (calculateRef.current) {
      calculateRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const calculators = [homeGrowth, homeLoan, moneyGrowth];

  return (
    <div>
      <CalcHeader links={links} />
      <div className="page-container flex flex-col justify-center gap-24">
        <PageTitle
          title="Compound Interest Calculator"
          subtitle="Small steps today, big returns tomorrow. Discover the potential of
        compounding made simple."
        />
        <div className="calculator-layout">
          <CompoundInterestInputs
            setCompoundInterestYears={setCompoundInterestYears}
            scrollToResults={scrollToResults}
          />

          <CompoundInterestOutputs
            compoundInterestYears={compoundInterestYears}
            calculateRef={calculateRef}
          />
        </div>

        <TableDisplay
          data={compoundInterestYears}
          convertingFunction={convertToTableFormat}
          title="Yearly Investment Breakdown"
          fileName="compound_interest_breakdown.csv"
        />

        <FAQSection data={CIFAQData} />
        <CalculatorGrid calculators={calculators} title="Calculators that might interest you" />
      </div>
      <CalcFooter />
    </div>
  );
}

export default CompoundInterestDisplay;
