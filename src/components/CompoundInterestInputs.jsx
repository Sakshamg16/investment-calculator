import React, { useState } from "react";
import CalcInput from "./CalcInput";
import CalcDropDownMenu from "./CalcDropDownMenu";
import InlineInputAndDropdown from "./InlineInputAndDropdown";
import CalcButton from "./CalcButton";
import { calculateCI, convertToTableFormat } from "../scripts/compoundInterest";

function CompoundInterestInputs({ setCompoundInterestYears, scrollToResults }) {
  const [initialInvestment, setInitialInvestment] = useState("10000");
  const [interestRate, setInterestRate] = useState("7");
  const [interestRateFrequency, setInterestRateFrequency] = useState("Yearly");
  const [compoundFrequency, setCompoundFrequency] = useState("Monthly");
  const [years, setYears] = useState("5");
  const [regularDeposits, setRegularDeposits] = useState("");
  const [regularDepositFrequency, setRegularDepositFrequency] =
    useState("Monthly");
  const [annualDepositIncrease, setAnnualDepositIncrease] = useState("");
  const [inflation, setInflation] = useState("No");

  const interest_rate_frequencies = [
    "Daily",
    "Weekly",
    "Fortnightly",
    "Monthly",
    "Yearly",
  ];
  const compound_frequencies = ["Daily", "Monthly", "Yearly"];
  var inputWidth = "180px";
  var dropdownWidth = "160px";

  var errorMessage = "";
  if (!years || Number(years) <= 0) {
    errorMessage = "Please enter a value greater than 0";
  }
  if (Number(years) > 100) {
    errorMessage = "Please enter a value up to 100";
  }

  const inflation_values = ["Yes", "No"];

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
      inflation: inflation,
    };

    var compoundInterestYears = calculateCI(data);
    setCompoundInterestYears(compoundInterestYears);
    if (scrollToResults) {
      scrollToResults();
    }
  };
  return (
    <div className="compound-interest-inputs">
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
      <CalcInput
        inputWidth={inputWidth}
        labelName="Annual Deposit % Increase:"
        labelFaded="(Optional)"
        icon="%"
        position="right"
        value={annualDepositIncrease}
        onChange={setAnnualDepositIncrease}
      />
      <CalcDropDownMenu
        dropdownWidth="215px"
        dropdownLabel="Account for Inflation (3% p.a.):"
        dropdownValue={inflation}
        dropdownChange={(e) => setInflation(e.target.value)}
        items={inflation_values}
      />
      <CalcButton
        color="#461e70"
        width="120px"
        text="Calculate"
        onClick={calculateCompoundInterest}
        disabled={
          !years ||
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
