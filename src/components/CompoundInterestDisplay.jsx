import React, { useState, useRef, useEffect } from "react";
import CompoundInterestInputs from "./CompoundInterestInputs";
import CompoundInterestOutputs from "./CompoundInterestOutputs";
import CalcHeader from "./CalcHeader";
import TableDisplay from "./TableDisplay";
import FAQSection from "./FAQSection";
import PageTitle from "./PageTitle";
import { convertToTableFormat } from "../scripts/compoundInterest";
import CIFAQData from "../data/CIFAQData.json";
import CalculatorGrid from "./CalculatorGrid";
import {
  defaultCompoundInterestYears,
  links,
  moneyGrowth,
  homeLoan,
  homeGrowth,
} from "../data/initialData";
import { assets } from "../assets/assets";
import { setFavicon } from "../scripts/setFavicon";

function CompoundInterestDisplay() {
  useEffect(() => {
    document.title = "Compound Interest Calculator";
    setFavicon(assets.moneyGrowth);
  }, []);

  const calculateRef = useRef(null);
  const [compoundInterestYears, setCompoundInterestYears] = useState(
    defaultCompoundInterestYears
  );

  const scrollToResults = () => {
    if (calculateRef.current) {
      calculateRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  const calculators = [homeGrowth, homeLoan, moneyGrowth];

  return (
    <div>
      <CalcHeader links={links} />
      <div className="compound-interest-main">
        <PageTitle
          title="Compound Interest Calculator"
          subtitle="Small steps today, big returns tomorrow. Discover the potential of
        compounding made simple."
        />
        <div className="compound-interest-display">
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
        <CalculatorGrid
          calculators={calculators}
          title="Calculators that might interest you"
        />
      </div>
    </div>
  );
}

export default CompoundInterestDisplay;
