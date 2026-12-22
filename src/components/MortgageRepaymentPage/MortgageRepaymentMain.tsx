import { useState, useRef, useEffect } from 'react';
import MortgageRepaymentInputs from './MortgageRepaymentInputs.tsx';
import CalcHeader from '../OtherLayout/CalcHeader.tsx';
import PageTitle from '../OtherLayout/PageTitle.tsx';
import {
  createInitialMortgageData,
  links,
  moneyGrowth,
  homeLoan,
  homeGrowth,
} from '../../data/initialData.ts';
import { convertToMortgageTable } from '../../presentation/property.ts';
import MortgageRepaymentOutputs from './MortgageRepaymentOutputs.tsx';
import TableDisplay from '../DataVisualisation/TableDisplay.tsx';
import FAQSection from '../FAQ/FAQSection.tsx';
import CalculatorGrid from '../Calculators/CalculatorGrid.tsx';
import mortgageFaq from '../../data/MortgageRepaymentFAQData.json';
import repaymentFaq from '../../data/repaymentFAQData.json';
import { assets } from '../../assets/assets.ts';
import { setFavicon } from '../../scripts/setFavicon.ts';
import CalcFooter from '../OtherLayout/CalcFooter.tsx';

const mortgageQuestions = [...repaymentFaq, ...mortgageFaq];

function MortgageRepaymentMain() {
  useEffect(() => {
    document.title = 'Mortgage Repayment Calculator';
    setFavicon(assets.homeLoan);
  }, []);
  const calculateRef = useRef<HTMLDivElement>(null);
  const [mortgageData, setMortgageData] = useState(createInitialMortgageData);
  const mortgageDetails = mortgageData['mortgageDetails'];
  const [repayment, setRepayment] = useState(mortgageDetails.minimumRepayment);

  const calculators = [moneyGrowth, homeGrowth, homeLoan];

  const scrollToResults = () => {
    if (calculateRef.current) {
      calculateRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div>
      <CalcHeader links={links} />
      <div className="page-container flex flex-col justify-center gap-24">
        <PageTitle
          title="Mortgage Repayment Calculator"
          subtitle="See how your homeownership journey can be accelerated with extra repayments."
        />
        <div className="calculator-layout calculator-layout-mortgage">
          <MortgageRepaymentInputs
            setMortgageData={setMortgageData}
            scrollToResults={scrollToResults}
            setRepayment={setRepayment}
          />
          <MortgageRepaymentOutputs
            mortgageData={mortgageData}
            setMortgageData={setMortgageData}
            calculateRef={calculateRef}
            setRepayment={setRepayment}
            repayment={repayment}
          />
        </div>
        <TableDisplay
          data={mortgageDetails}
          convertingFunction={convertToMortgageTable}
          title="Yearly Repayment Breakdown"
          fileName="mortgage_repayment_breakdown.csv"
        />
        <FAQSection data={mortgageQuestions} />
        <CalculatorGrid calculators={calculators} title="Calculators that might interest you" />
      </div>
      <CalcFooter />
    </div>
  );
}

export default MortgageRepaymentMain;
