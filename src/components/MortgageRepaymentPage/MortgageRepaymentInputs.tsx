import type { MortgageScenario } from '../../types/calculations.ts';
interface MortgageRepaymentInputsProps {
  setMortgageData: (data: MortgageScenario) => void;
  scrollToResults: () => void;
  setRepayment: (repayment: number) => void;
}
import { useCalculatorForm } from '../../hooks/useCalculatorForm.ts';
import { parseMortgageInputs } from '../../validation/calculators.ts';
import { mortgageDefaults } from '../../data/defaults.ts';
import CalcInput from '../Inputs/CalcInput.tsx';
import CalcDropDownMenu from '../Inputs/CalcDropDownMenu.tsx';
import CalcButton from '../Inputs/CalcButton.tsx';
import { calculateMortgageDetails } from '../../scripts/propertyCalculations.ts';

function MortgageRepaymentInputs({
  setMortgageData,
  scrollToResults,
  setRepayment,
}: MortgageRepaymentInputsProps) {
  const { values, setField, validation, calculate, calculationError } = useCalculatorForm(
    { ...mortgageDefaults, initialOffset: '', offsetPayment: '' },
    parseMortgageInputs
  );
  const {
    interestRate,
    repaymentType,
    borrowedAmount,
    loanTerm,
    repaymentFrequency,
    initialOffset,
    offsetPayment,
    offsetFrequency,
  } = values;
  const errors = validation.errors;

  const repayment_types = [
    '1 year Interest only',
    '2 year Interest only',
    '3 year Interest only',
    'Principal and Interest',
  ];
  const inputWidth = '180px';
  const dropdownWidth = '200px';

  const repayment_frequncy_items = ['Weekly', 'Fortnightly', 'Monthly'];

  const processMortgageRepaymentData = () => {
    const data = validation.data;
    const mortgageDetails = calculate(calculateMortgageDetails);
    if (mortgageDetails === null) return;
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

  return (
    <div className="flex flex-1 flex-col c-mob-xs:w-[20rem] c-mob-s:w-[22rem] c-mob-lg:w-[27rem] c-lg:w-[24rem] rounded-[2.5rem] bg-[#f9fafb] p-4">
      <CalcInput
        inputWidth={inputWidth}
        labelName="Borrowed Amount:"
        icon="$"
        position="left"
        value={borrowedAmount}
        errorMessage={errors.borrowedAmount}
        onChange={(value) => setField('borrowedAmount', value)}
      />
      <CalcInput
        inputWidth={inputWidth}
        labelName="Loan Term:"
        labelFaded="(Up to 30 years)"
        icon="Years"
        position="right"
        value={loanTerm}
        errorMessage={errors.loanTerm}
        onChange={(value) => setField('loanTerm', value)}
      />
      <CalcInput
        inputWidth={inputWidth}
        labelName="Interest rate on Loan:"
        icon="%"
        position="right"
        value={interestRate}
        errorMessage={errors.interestRate}
        onChange={(value) => setField('interestRate', value)}
      />
      <CalcDropDownMenu
        dropdownWidth={dropdownWidth}
        items={repayment_types}
        dropdownLabel="Repayment Type:"
        dropdownValue={repaymentType}
        dropdownChange={(e) => setField('repaymentType', e.target.value)}
      />
      <CalcDropDownMenu
        dropdownWidth={dropdownWidth}
        items={repayment_frequncy_items}
        dropdownLabel="Repayment Frequency:"
        dropdownValue={repaymentFrequency}
        dropdownChange={(e) => setField('repaymentFrequency', e.target.value)}
      />
      <CalcInput
        inputWidth={inputWidth}
        labelName="Offset Balance:"
        labelFaded=" (Optional)"
        icon="$"
        position="left"
        value={initialOffset}
        errorMessage={errors.initialOffset}
        onChange={(value) => setField('initialOffset', value)}
      />
      <CalcInput
        inputWidth={inputWidth}
        labelName="Offset Additional Repayment:"
        labelFaded=" (Optional)"
        icon="$"
        position="left"
        value={offsetPayment}
        errorMessage={errors.offsetPayment}
        onChange={(value) => setField('offsetPayment', value)}
      />
      <CalcDropDownMenu
        dropdownWidth={dropdownWidth}
        items={repayment_frequncy_items}
        dropdownLabel="Offset Repayment Frequency:"
        dropdownValue={offsetFrequency}
        dropdownChange={(e) => setField('offsetFrequency', e.target.value)}
      />
      {calculationError && (
        <p role="alert" className="mx-5 text-sm text-red-500">
          {calculationError}
        </p>
      )}
      <CalcButton
        color="#461e70"
        width="120px"
        text="Calculate"
        onClick={processMortgageRepaymentData}
        disabled={!validation.valid}
      />
    </div>
  );
}

export default MortgageRepaymentInputs;
