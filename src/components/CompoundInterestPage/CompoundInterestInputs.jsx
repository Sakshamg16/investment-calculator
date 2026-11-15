import { compoundDefaults } from "../../data/defaults.js";
import { useState, useEffect } from "react";
import CalcInput from "../Inputs/CalcInput";
import CalcDropDownMenu from "../Inputs/CalcDropDownMenu";
import InlineInputAndDropdown from "../Inputs/InlineInputAndDropdown";
import CalcButton from "../Inputs/CalcButton";
import { calculateCI } from "../../scripts/compoundInterest";

function CompoundInterestInputs({ setCompoundInterestYears, scrollToResults }) {
  const [initialInvestment, setInitialInvestment] = useState(compoundDefaults.initialInvestment);
  const [interestRate, setInterestRate] = useState(compoundDefaults.interestRate);
  const [interestRateFrequency, setInterestRateFrequency] = useState(compoundDefaults.interestRateFrequency);
  const [compoundFrequency, setCompoundFrequency] = useState(compoundDefaults.compoundFrequency);
  const [years, setYears] = useState(compoundDefaults.years);
  const [regularDeposits, setRegularDeposits] = useState(compoundDefaults.regularDeposits || "");
  const [regularDepositFrequency, setRegularDepositFrequency] = useState(compoundDefaults.regularDepositFrequency);
  const [annualDepositIncrease, setAnnualDepositIncrease] = useState(compoundDefaults.annualDepositIncrease || "");
  const [isMobileView, setIsMobileView] = useState(window.innerWidth < 480);

  const interest_rate_frequencies = [
    "Daily",
    "Weekly",
    "Fortnightly",
    "Monthly",
    "Yearly",
  ];
  const compound_frequencies = ["Daily", "Monthly", "Yearly"];
  var inputWidth = "200px";
  var dropdownWidth = "160px";

  var errorMessage = "";
  if (!Number.isInteger(Number(years)) || Number(years) <= 0) {
    errorMessage = "Please enter whole years greater than 0";
  }
  if (Number(years) > 100) {
    errorMessage = "Please enter a value up to 100";
  }

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 480);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const calculateCompoundInterest = () => {
    const data = {
      initialInvestment: Number(initialInvestment),
      interestRate: Number(interestRate),
      interestRateFrequency: interestRateFrequency,
      compoundFrequency: compoundFrequency,
      years: Number(years),
      regularDeposits: Number(regularDeposits),
      regularDepositFrequency: regularDepositFrequency,
      annualDepositIncrease: Number(annualDepositIncrease),
    };

    var compoundInterestYears = calculateCI(data);
    setCompoundInterestYears(compoundInterestYears);
    if (scrollToResults) {
      scrollToResults();
    }
  };
  return (
    <div className="flex flex-1 flex-col rounded-[2.5rem] max-w-[30rem] bg-[#f9fafb] c-mob-xs:w-[20rem] c-mob-s:w-[22rem] c-mob-lg:w-[27rem] c-sm:w-[30rem] c-lg:w-[30%]">
      <CalcInput
        inputWidth={inputWidth}
        labelName="Initial Investment:"
        icon="$"
        position="left"
        value={initialInvestment}
        onChange={setInitialInvestment}
        errorMessage={
          !initialInvestment && "Please input your initial investment"
        }
      />
      {isMobileView ? (
        <>
          <CalcInput
            inputWidth={inputWidth}
            labelName="Interest Rate:"
            icon="%"
            position="right"
            value={interestRate}
            onChange={setInterestRate}
            errorMessage={!interestRate && "Please input the interest rate"}
          />
          <CalcDropDownMenu
            dropdownWidth={dropdownWidth}
            items={interest_rate_frequencies}
            dropdownLabel="Interest Rate Frequency:"
            dropdownValue={interestRateFrequency}
            dropdownChange={(e) => setInterestRateFrequency(e.target.value)}
          />
        </>
      ) : (
        <InlineInputAndDropdown
          inputWidth={inputWidth}
          labelName="Interest Rate:"
          icon="%"
          position="right"
          dropdownWidth={dropdownWidth}
          items={interest_rate_frequencies}
          value={interestRate}
          onChange={setInterestRate}
          errorMessage={!interestRate && "Please input the interest rate"}
          dropdownValue={interestRateFrequency}
          dropdownChange={(e) => setInterestRateFrequency(e.target.value)}
        />
      )}
      <CalcDropDownMenu
        dropdownWidth={dropdownWidth}
        items={compound_frequencies}
        dropdownLabel="Compound Frequency:"
        dropdownValue={compoundFrequency}
        dropdownChange={(e) => setCompoundFrequency(e.target.value)}
      />
      <CalcInput
        inputWidth={inputWidth}
        labelName="Years:"
        value={years}
        onChange={setYears}
        labelFaded="(Up to 100 Years)"
        errorMessage={errorMessage}
      />
      {isMobileView ? (
        <>
          <CalcInput
            inputWidth={inputWidth}
            labelName="Regular Deposits:"
            labelFaded="(Optional)"
            position="left"
            icon="$"
            value={regularDeposits}
            onChange={setRegularDeposits}
          />
          <CalcDropDownMenu
            dropdownWidth={dropdownWidth}
            items={interest_rate_frequencies}
            dropdownLabel="Deposit Frequency: "
            dropdownValue={regularDepositFrequency}
            dropdownChange={(e) => setRegularDepositFrequency(e.target.value)}
          />
        </>
      ) : (
        <InlineInputAndDropdown
          inputWidth={inputWidth}
          labelName="Regular Deposits:"
          labelFaded="(Optional)"
          position="left"
          icon="$"
          dropdownWidth={dropdownWidth}
          items={interest_rate_frequencies}
          value={regularDeposits}
          onChange={setRegularDeposits}
          dropdownValue={regularDepositFrequency}
          dropdownChange={(e) => setRegularDepositFrequency(e.target.value)}
        />
      )}
      <CalcInput
        inputWidth={inputWidth}
        labelName="Annual Deposit % Increase:"
        labelFaded="(Optional)"
        icon="%"
        position="right"
        value={annualDepositIncrease}
        onChange={setAnnualDepositIncrease}
      />
      <CalcButton
        color="#461e70"
        width="120px"
        text="Calculate"
        onClick={calculateCompoundInterest}
        disabled={
          !Number.isInteger(Number(years)) ||
          Number(years) <= 0 ||
          Number(years) > 100 ||
          !initialInvestment ||
          !interestRate
        }
      />
    </div>
  );
}

export default CompoundInterestInputs;
