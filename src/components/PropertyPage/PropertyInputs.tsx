import type { ChangeEvent } from 'react';
import type { PropertyScenario } from '../../types/calculations.ts';
export interface PropertyInputsProps {
  setPropertyData: (data: PropertyScenario) => void;
  scrollToResults: () => void;
  timeframe: number;
  setTimeframe: (timeframe: number) => void;
}
import { useCalculatorForm } from '../../hooks/useCalculatorForm.ts';
import { parsePropertyInputs } from '../../validation/calculators.ts';
import { propertyDefaults } from '../../data/defaults.ts';
import { useState, useId } from 'react';
import CalcInput from '../Inputs/CalcInput.tsx';
import CalcDropDownMenu from '../Inputs/CalcDropDownMenu.tsx';
import CalcButton from '../Inputs/CalcButton.tsx';
import { calculatePropertyGrowth } from '../../scripts/propertyCalculations.ts';

function PropertyInputs({
  setPropertyData,
  scrollToResults,
  timeframe,
  setTimeframe,
}: PropertyInputsProps) {
  const advancedId = useId();
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const { values, setField, validation, calculate, calculationError } = useCalculatorForm(
    {
      ...propertyDefaults,
      rentPaid: '',
      stampDuty: '',
      lmi: '',
      solicitorFees: '',
      landTax: '',
      quarterlyRates: '',
      quarterlyStrata: '',
      propertyMaintenanceFees: '',
      propertyManagerFees: '',
      homeInsurance: '',
      initialOffset: '',
      offsetPayment: '',
    },
    parsePropertyInputs
  );
  const {
    propertyPurchaseReason,
    propertyType,
    propertyPrice,
    deposit,
    interestRate,
    repaymentFrequency,
    loanTerm,
    propertyAppreciation,
    rentalIncome,
    repaymentType,
    rentPaid,
    inflation,
    stampDuty,
    lmi,
    solicitorFees,
    landTax,
    quarterlyRates,
    quarterlyStrata,
    propertyMaintenanceFees,
    propertyManagerFees,
    homeInsurance,
    initialOffset,
    offsetPayment,
    offsetFrequency,
  } = values;
  const errors = validation.errors;

  const onlyInvestment = propertyPurchaseReason === 'Owner Occupied';
  const noPayStrata = propertyType === 'House';

  const handlePurchaseReasonChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const reason = event.target.value;
    setField('propertyPurchaseReason', reason);
    if (reason === 'Owner Occupied') {
      setField('rentalIncome', '');
      setField('rentPaid', '');
      setField('landTax', '');
      setField('propertyManagerFees', '');
    }
  };

  const handlePropertyTypeChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const type = event.target.value;
    setField('propertyType', type);
    if (type === 'House') setField('quarterlyStrata', '');
  };

  const property_purchase_reason_items = ['Owner Occupied', 'Investment'];
  const property_type_items = ['Apartment/Unit', 'Townhouse', 'House'];
  const repayment_frequncy_items = ['Weekly', 'Fortnightly', 'Monthly'];
  const repayment_types = [
    '1 year Interest only',
    '2 year Interest only',
    '3 year Interest only',
    'Principal and Interest',
  ];
  const inflation_values = ['Yes', 'No'];
  const inputWidth = '180px';
  const dropdownWidth = '200px';

  const processPropertyData = () => {
    const data = validation.data;
    const propertyGrowthData = calculate(calculatePropertyGrowth);
    if (propertyGrowthData === null) return;
    const propertyData = {
      propertyInputData: data,
      propertyGrowthData: propertyGrowthData,
    };

    setPropertyData(propertyData);
    const newTimeframe = propertyGrowthData.length;
    if (newTimeframe <= timeframe) {
      setTimeframe(newTimeframe);
    }
    setIsAdvancedOpen(false);
    if (scrollToResults) scrollToResults();
  };

  return (
    <div className="flex flex-col gap-5 c-mob-xs:w-[20rem] c-mob-s:w-[22rem] c-mob-lg:w-[25rem] c-sm:w-[42rem] c-md:w-[60rem] c-lg:w-[70%] p-5 bg-[#f9fafb] shadow-md rounded-xl">
      <h2 className="ml-4 text-[#451e70] font-bold text-left text-2xl">Property Details</h2>

      <div className="flex flex-col bg-[#f9fafb] gap-5 rounded-xl p-5">
        {/* Standard Inputs */}
        <div className="flex flex-col">
          <div className="grid gap-3 c-mob-xs:grid-cols-1 c-sm:grid-cols-2 c-md:grid-cols-3">
            <CalcDropDownMenu
              dropdownWidth={dropdownWidth}
              dropdownLabel="Property Purchase Reason:"
              dropdownValue={propertyPurchaseReason}
              dropdownChange={handlePurchaseReasonChange}
              items={property_purchase_reason_items}
            />
            <CalcDropDownMenu
              dropdownWidth={dropdownWidth}
              dropdownLabel="Property Type:"
              dropdownValue={propertyType}
              dropdownChange={handlePropertyTypeChange}
              items={property_type_items}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Property Price:"
              icon="$"
              position="left"
              value={propertyPrice}
              errorMessage={errors.propertyPrice}
              onChange={(value) => setField('propertyPrice', value)}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Deposit:"
              icon="$"
              position="left"
              value={deposit}
              errorMessage={errors.deposit}
              onChange={(value) => setField('deposit', value)}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Interest Rate on Loan:"
              icon="%"
              position="right"
              value={interestRate}
              errorMessage={errors.interestRate}
              onChange={(value) => setField('interestRate', value)}
            />
            <CalcDropDownMenu
              dropdownWidth={dropdownWidth}
              dropdownLabel="Repayment Type:"
              dropdownValue={repaymentType}
              dropdownChange={(e) => setField('repaymentType', e.target.value)}
              items={repayment_types}
            />
            <CalcDropDownMenu
              dropdownWidth={dropdownWidth}
              dropdownLabel="Repayment Frequency:"
              dropdownValue={repaymentFrequency}
              dropdownChange={(e) => setField('repaymentFrequency', e.target.value)}
              items={repayment_frequncy_items}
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
              labelName="Annual rate of Property Appreciation:"
              allowNegative
              icon="%"
              position="right"
              value={propertyAppreciation}
              errorMessage={errors.propertyAppreciation}
              onChange={(value) => setField('propertyAppreciation', value)}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Weekly Rental Income:"
              labelFaded="(Optional)"
              icon="$"
              position="left"
              value={rentalIncome}
              errorMessage={errors.rentalIncome}
              onChange={(value) => setField('rentalIncome', value)}
              isDisabled={onlyInvestment}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Weekly Rent Paid by You:"
              labelFaded="(Optional)"
              icon="$"
              position="left"
              value={rentPaid}
              errorMessage={errors.rentPaid}
              onChange={(value) => setField('rentPaid', value)}
              isDisabled={onlyInvestment}
            />
            <CalcDropDownMenu
              dropdownWidth={dropdownWidth}
              dropdownLabel="Inflation (3% p.a.):"
              dropdownValue={inflation}
              dropdownChange={(e) => setField('inflation', e.target.value)}
              items={inflation_values}
            />
          </div>

          {/* Calculate Button (Hidden if advanced is open) */}
          <div
            inert={isAdvancedOpen}
            className={`flex justify-end mt-5 h-[50px] transition-opacity transform duration-300 ease-in-out
              ${isAdvancedOpen ? 'opacity-0 -translate-y-5 pointer-events-none' : ''}
            `}
          >
            {calculationError && (
              <p role="alert" className="mx-5 text-sm text-red-500">
                {calculationError}
              </p>
            )}
            <CalcButton
              color="#461e70"
              text="Calculate"
              width="120px"
              onClick={processPropertyData}
              disabled={!validation.valid}
            />
          </div>
        </div>

        {/* Advanced Section Toggle */}
        <button
          type="button"
          aria-expanded={isAdvancedOpen}
          aria-controls={advancedId}
          className="text-xl font-bold cursor-pointer text-[#461e70] text-center flex items-center justify-center m-0"
          onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
        >
          Advanced Details (Optional)
          <span
            className={`ml-[10px] text-base transition-transform duration-300 ease-in-out ${
              isAdvancedOpen ? 'rotate-180' : ''
            }`}
          >
            ▼
          </span>
        </button>

        {/* Advanced Input Section */}
        <div
          id={advancedId}
          inert={!isAdvancedOpen}
          aria-hidden={!isAdvancedOpen}
          className={`
            overflow-hidden
            transition-[height,opacity]
            duration-300
            ease-in-out
            opacity-0
            h-0
            bg-[#f9fafb]
            border-t
            border-[#ccc]
            rounded-b-[10px]
            flex
            flex-col
            gap-[20px]
            px-[20px]
            ${isAdvancedOpen ? 'opacity-100 h-auto p-[20px]' : ''}
          `}
        >
          <h3 className="font-bold">
            All fields are optional. Fill in as many as you can. The more you fill, the more
            accurate the estimate.
          </h3>

          <div className="grid c-mob:grid-cols-1 c-sm:grid-cols-2 c-md:grid-cols-3 gap-3">
            <CalcInput
              inputWidth={inputWidth}
              labelName="Stamp Duty:"
              icon="$"
              position="left"
              value={stampDuty}
              errorMessage={errors.stampDuty}
              onChange={(value) => setField('stampDuty', value)}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Lenders Mortgage Insurance:"
              icon="$"
              position="left"
              value={lmi}
              errorMessage={errors.lmi}
              onChange={(value) => setField('lmi', value)}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Solicitor Fees:"
              icon="$"
              position="left"
              value={solicitorFees}
              errorMessage={errors.solicitorFees}
              onChange={(value) => setField('solicitorFees', value)}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Land Tax:"
              icon="$"
              position="left"
              value={landTax}
              errorMessage={errors.landTax}
              onChange={(value) => setField('landTax', value)}
              isDisabled={onlyInvestment}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Quarterly Rates:"
              icon="$"
              position="left"
              value={quarterlyRates}
              errorMessage={errors.quarterlyRates}
              onChange={(value) => setField('quarterlyRates', value)}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Quarterly Strata:"
              icon="$"
              position="left"
              value={quarterlyStrata}
              errorMessage={errors.quarterlyStrata}
              onChange={(value) => setField('quarterlyStrata', value)}
              isDisabled={noPayStrata}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Annual Property Maintenance Fees:"
              icon="$"
              position="left"
              value={propertyMaintenanceFees}
              errorMessage={errors.propertyMaintenanceFees}
              onChange={(value) => setField('propertyMaintenanceFees', value)}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Monthly Property Manager Fees:"
              icon="$"
              position="left"
              value={propertyManagerFees}
              errorMessage={errors.propertyManagerFees}
              onChange={(value) => setField('propertyManagerFees', value)}
              isDisabled={onlyInvestment}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Annual Home Insurance:"
              icon="$"
              position="left"
              value={homeInsurance}
              errorMessage={errors.homeInsurance}
              onChange={(value) => setField('homeInsurance', value)}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Initial Offset Account Balance:"
              icon="$"
              position="left"
              value={initialOffset}
              errorMessage={errors.initialOffset}
              onChange={(value) => setField('initialOffset', value)}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Offset Additional Repayments:"
              icon="$"
              position="left"
              value={offsetPayment}
              errorMessage={errors.offsetPayment}
              onChange={(value) => setField('offsetPayment', value)}
            />
            <CalcDropDownMenu
              dropdownWidth={dropdownWidth}
              dropdownLabel="Offset Repayment Frequency:"
              dropdownValue={offsetFrequency}
              dropdownChange={(e) => setField('offsetFrequency', e.target.value)}
              items={repayment_frequncy_items}
            />
          </div>

          {/* Calculate Button (Advanced) */}
          <div className="flex justify-end mt-5 h-[50px] transition-opacity transform duration-300 ease-in-out">
            {calculationError && (
              <p role="alert" className="mx-5 text-sm text-red-500">
                {calculationError}
              </p>
            )}
            <CalcButton
              color="#461e70"
              text="Calculate"
              width="120px"
              onClick={processPropertyData}
              disabled={!validation.valid}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default PropertyInputs;
