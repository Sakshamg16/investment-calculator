import { mortgageDefaults } from "../../data/defaults.js";
import { useState } from "react";
import CalcInput from "../Inputs/CalcInput";
import CalcDropDownMenu from "../Inputs/CalcDropDownMenu";
import CalcButton from "../Inputs/CalcButton";
import { calculateMortgageDetails } from "../../scripts/propertyCalculations";

function MortgageRepaymentInputs({
  setMortgageData,
  scrollToResults,
  setRepayment,
}) {
  const [interestRate, setInterestRate] = useState(mortgageDefaults.interestRate);
  const [repaymentType, setRepaymentType] = useState(mortgageDefaults.repaymentType);
  const [borrowedAmount, setBorrowedAmount] = useState(mortgageDefaults.borrowedAmount);
  const [loanTerm, setLoanTerm] = useState(mortgageDefaults.loanTerm);
  const [repaymentFrequency, setRepaymentFrequency] = useState(mortgageDefaults.repaymentFrequency);
  const [initialOffset, setInitialOffset] = useState(mortgageDefaults.initialOffset || "");
  const [offsetPayment, setOffsetPayment] = useState(mortgageDefaults.offsetPayment || "");
  const [offsetFrequency, setOffsetFrequency] = useState(mortgageDefaults.offsetFrequency);

  const repayment_types = [
    "1 year Interest only",
    "2 year Interest only",
    "3 year Interest only",
    "Principal and Interest",
  ];
  var inputWidth = "180px";
  var dropdownWidth = "200px";

  const repayment_frequncy_items = ["Weekly", "Fortnightly", "Monthly"];

  const processMortgageRepaymentData = () => {
    const data = {
      borrowedAmount: Number(borrowedAmount),
      interestRate: Number(interestRate),
      loanTerm: Number(loanTerm),
      repaymentFrequency: repaymentFrequency,
      repaymentType: repaymentType,
      initialOffset: Number(initialOffset),
      offsetPayment: Number(offsetPayment),
      offsetFrequency: offsetFrequency,
    };
    const mortgageDetails = calculateMortgageDetails({ borrowedAmount: Number(borrowedAmount), interestRate: Number(interestRate), loanTerm: Number(loanTerm), repaymentFrequency: repaymentFrequency, repaymentType: repaymentType, customMortgageRepayment: null, initialOffset: Number(initialOffset), offsetPayment: Number(offsetPayment), offsetFrequency: offsetFrequency });
    const mortgageData = {
      mortgageInputs: data,
      mortgageDetails: mortgageDetails,
    };
    setMortgageData(mortgageData);
    setRepayment(mortgageDetails.minimumRepayment);
    if (scrollToResults) {
      scrollToResults();
    }
  };

  const interestOnlyYears = Number(repaymentType.match(/^(\d+) year/)?.[1] ?? 0);
  const invalidTerm = !Number.isInteger(Number(loanTerm)) || Number(loanTerm) <= interestOnlyYears || Number(loanTerm) > 30;

  var errorMessage = "";
  if (invalidTerm) {
    errorMessage = "Enter whole years longer than the interest-only period";
  }
  if (loanTerm > 30) {
    errorMessage = "Please enter a value up to 30";
  }

  return (
    <div className="flex flex-1 flex-col c-mob-xs:w-[20rem] c-mob-s:w-[22rem] c-mob-lg:w-[27rem] c-lg:w-[24rem] rounded-[2.5rem] bg-[#f9fafb] p-4">
      <CalcInput
        inputWidth={inputWidth}
        labelName="Borrowed Amount:"
        icon="$"
        position="left"
        value={borrowedAmount}
        onChange={setBorrowedAmount}
        errorMessage={!borrowedAmount && "Please input Borrowed Amount"}
      />
      <CalcInput
        inputWidth={inputWidth}
        labelName="Loan Term:"
        labelFaded="(Up to 30 years)"
        icon="Years"
        position="right"
        value={loanTerm}
        onChange={setLoanTerm}
        errorMessage={errorMessage}
      />
      <CalcInput
        inputWidth={inputWidth}
        labelName="Interest rate on Loan:"
        icon="%"
        position="right"
        value={interestRate}
        onChange={setInterestRate}
        errorMessage={!interestRate && "Please input the interest rate"}
      />
      <CalcDropDownMenu
        dropdownWidth={dropdownWidth}
        items={repayment_types}
        dropdownLabel="Repayment Type:"
        dropdownValue={repaymentType}
        dropdownChange={(e) => setRepaymentType(e.target.value)}
      />
      <CalcDropDownMenu
        dropdownWidth={dropdownWidth}
        items={repayment_frequncy_items}
        dropdownLabel="Repayment Frequency:"
        dropdownValue={repaymentFrequency}
        dropdownChange={(e) => setRepaymentFrequency(e.target.value)}
      />
      <CalcInput
        inputWidth={inputWidth}
        labelName="Offset Balance:"
        labelFaded=" (Optional)"
        icon="$"
        position="left"
        value={initialOffset}
        onChange={setInitialOffset}
      />
      <CalcInput
        inputWidth={inputWidth}
        labelName="Offset Additional Repayment:"
        labelFaded=" (Optional)"
        icon="$"
        position="left"
        value={offsetPayment}
        onChange={setOffsetPayment}
      />
      <CalcDropDownMenu
        dropdownWidth={dropdownWidth}
        items={repayment_frequncy_items}
        dropdownLabel="Offset Repayment Frequency:"
        dropdownValue={offsetFrequency}
        dropdownChange={(e) => setOffsetFrequency(e.target.value)}
      />
      <CalcButton
        color="#461e70"
        width="120px"
        text="Calculate"
        onClick={processMortgageRepaymentData}
        disabled={
          Number(borrowedAmount) <= 0 || interestRate === "" || invalidTerm
        }
      />
    </div>
  );
}

export default MortgageRepaymentInputs;
