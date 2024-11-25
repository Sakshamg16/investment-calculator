import React, { useState } from "react";
import CompoundInterestInputs from "./CompoundInterestInputs";
import CompoundInterestOutputs from "./CompoundInterestOutputs";
import CalcHeader from "./CalcHeader";
import CompoundInterestTableDisplay from "./CompoundInterestTableDisplay";
import FAQSection from "./FAQSection";
import PageTitle from "./PageTitle";

function CompoundInterestDisplay() {
  const defaultCompoundInterestYears = {
    totalAmount: 14176.25,
    yearlyData: [
      {
        year: 1,
        totalAmount: 10722.9,
        initialInvestment: 10000,
        interestAccrued: 722.9,
        totalDeposits: 0,
      },
      {
        year: 2,
        totalAmount: 11498.06,
        initialInvestment: 10000,
        interestAccrued: 1498.06,
        totalDeposits: 0,
      },
      {
        year: 3,
        totalAmount: 12329.26,
        initialInvestment: 10000,
        interestAccrued: 2329.26,
        totalDeposits: 0,
      },
      {
        year: 4,
        totalAmount: 13220.54,
        initialInvestment: 10000,
        interestAccrued: 3220.54,
        totalDeposits: 0,
      },
      {
        year: 5,
        totalAmount: 14176.25,
        initialInvestment: 10000,
        interestAccrued: 4176.25,
        totalDeposits: 0,
      },
    ],
  };
  const [compoundInterestYears, setCompoundInterestYears] = useState(
    defaultCompoundInterestYears
  );

  return (
    <div className="compound-interest-main">
      <PageTitle />
      <div className="compound-interest-display">
        <CompoundInterestInputs
          setCompoundInterestYears={setCompoundInterestYears}
        />
        <CompoundInterestOutputs
          compoundInterestYears={compoundInterestYears}
        />
      </div>
      <CompoundInterestTableDisplay
        compoundInterestYears={compoundInterestYears}
      />
      <FAQSection />
    </div>
  );
}

export default CompoundInterestDisplay;
