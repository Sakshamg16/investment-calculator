import type { CompoundResult } from '../../types/calculations.ts';
interface CompoundInterestInputsProps {
  setCompoundInterestYears: (result: CompoundResult) => void;
  scrollToResults: () => void;
}
import { useCalculatorForm } from '../../hooks/useCalculatorForm.ts';
import { parseCompoundInputs } from '../../validation/calculators.ts';
import { compoundDefaults } from '../../data/defaults.ts';
import CalcInput from '../Inputs/CalcInput.tsx';
import CalcDropDownMenu from '../Inputs/CalcDropDownMenu.tsx';
import InlineInputAndDropdown from '../Inputs/InlineInputAndDropdown.tsx';
import CalcButton from '../Inputs/CalcButton.tsx';
import { calculateCI } from '../../scripts/compoundInterest.ts';

function CompoundInterestInputs({
  setCompoundInterestYears,
  scrollToResults,
}: CompoundInterestInputsProps) {
  const { values, setField, validation, calculate, calculationError } = useCalculatorForm(
    { ...compoundDefaults, regularDeposits: '', annualDepositIncrease: '' },
    parseCompoundInputs
  );
  const {
    initialInvestment,
    interestRate,
    interestRateFrequency,
    compoundFrequency,
    years,
    regularDeposits,
    regularDepositFrequency,
    annualDepositIncrease,
  } = values;
  const errors = validation.errors;

  const interest_rate_frequencies = ['Daily', 'Weekly', 'Fortnightly', 'Monthly', 'Yearly'];
  const compound_frequencies = ['Daily', 'Monthly', 'Yearly'];

  const calculateCompoundInterest = () => {
    const compoundInterestYears = calculate(calculateCI);
    if (compoundInterestYears === null) return;
    setCompoundInterestYears(compoundInterestYears);
    if (scrollToResults) {
      scrollToResults();
    }
  };
  return (
    <div className="calculator-form flex flex-col rounded-[2.5rem] bg-[#f9fafb]">
      <CalcInput
        labelName="Initial Investment:"
        icon="$"
        position="left"
        value={initialInvestment}
        errorMessage={errors.initialInvestment}
        onChange={(value) => setField('initialInvestment', value)}
      />
      <InlineInputAndDropdown
        labelName="Interest Rate:"
        dropdownLabel="Interest Rate Frequency:"
        icon="%"
        position="right"
        items={interest_rate_frequencies}
        value={interestRate}
        errorMessage={errors.interestRate}
        onChange={(value) => setField('interestRate', value)}
        dropdownValue={interestRateFrequency}
        dropdownChange={(e) => setField('interestRateFrequency', e.target.value)}
      />
      <CalcDropDownMenu
        items={compound_frequencies}
        dropdownLabel="Compound Frequency:"
        dropdownValue={compoundFrequency}
        dropdownChange={(e) => setField('compoundFrequency', e.target.value)}
      />
      <CalcInput
        labelName="Years:"
        value={years}
        errorMessage={errors.years}
        onChange={(value) => setField('years', value)}
        labelFaded="(Up to 100 Years)"
      />
      <InlineInputAndDropdown
        labelName="Regular Deposits:"
        dropdownLabel="Deposit Frequency:"
        labelFaded="(Optional)"
        position="left"
        icon="$"
        items={interest_rate_frequencies}
        value={regularDeposits}
        errorMessage={errors.regularDeposits}
        onChange={(value) => setField('regularDeposits', value)}
        dropdownValue={regularDepositFrequency}
        dropdownChange={(e) => setField('regularDepositFrequency', e.target.value)}
      />
      <CalcInput
        labelName="Annual Deposit % Increase:"
        labelFaded="(Optional)"
        icon="%"
        position="right"
        value={annualDepositIncrease}
        errorMessage={errors.annualDepositIncrease}
        onChange={(value) => setField('annualDepositIncrease', value)}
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
        onClick={calculateCompoundInterest}
        disabled={!validation.valid}
      />
    </div>
  );
}

export default CompoundInterestInputs;
