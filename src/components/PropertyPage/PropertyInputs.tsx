import type { ChangeEvent } from 'react';
import type { PropertyScenario } from '../../types/calculations.ts';
export interface PropertyInputsProps {
  setPropertyData: (data: PropertyScenario) => void;
  scrollToResults: () => void;
}
import { useCalculatorForm } from '../../hooks/useCalculatorForm.ts';
import {
  parsePropertyInputs,
  repaymentFrequencies,
  repaymentTypes,
} from '../../validation/calculators.ts';
import { propertyDefaults } from '../../data/defaults.ts';
import { memo, useState, useId } from 'react';
import CalcInput from '../Inputs/CalcInput.tsx';
import CalcDropDownMenu from '../Inputs/CalcDropDownMenu.tsx';
import CalcButton from '../Inputs/CalcButton.tsx';
import { calculatePropertyGrowth } from '../../scripts/propertyCalculations.ts';

function PropertyInputs({ setPropertyData, scrollToResults }: PropertyInputsProps) {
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
  const advancedError = [
    'stampDuty',
    'lmi',
    'solicitorFees',
    'landTax',
    'quarterlyRates',
    'quarterlyStrata',
    'propertyMaintenanceFees',
    'propertyManagerFees',
    'homeInsurance',
    'initialOffset',
    'offsetPayment',
  ].some((field) => errors[field]);

  const ownerOccupied = propertyPurchaseReason === 'Owner Occupied';
  const isHouse = propertyType === 'House';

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
  const inflation_values = ['Yes', 'No'];

  const processPropertyData = () => {
    const data = validation.data;
    const propertyGrowthData = calculate(calculatePropertyGrowth);
    if (propertyGrowthData === null) return;
    setPropertyData({ propertyInputData: data, propertyGrowthData });
    setIsAdvancedOpen(false);
    if (scrollToResults) scrollToResults();
  };

  return (
    <div className="flex min-w-0 w-full flex-col gap-5 p-3 sm:p-5 bg-[#f9fafb] shadow-md rounded-xl">
      <h2 className="ml-4 text-[#451e70] font-bold text-left text-2xl">Property Details</h2>

      <div className="flex flex-col bg-[#f9fafb] gap-5 rounded-xl p-3 sm:p-5">
        {/* Standard Inputs */}
        <div className="flex flex-col">
          <div className="property-fields">
            <CalcDropDownMenu
              dropdownLabel="Property Purchase Reason:"
              dropdownValue={propertyPurchaseReason}
              dropdownChange={handlePurchaseReasonChange}
              items={property_purchase_reason_items}
            />
            <CalcDropDownMenu
              dropdownLabel="Property Type:"
              dropdownValue={propertyType}
              dropdownChange={handlePropertyTypeChange}
              items={property_type_items}
            />
            <CalcInput
              labelName="Property Price:"
              icon="$"
              position="left"
              value={propertyPrice}
              errorMessage={errors.propertyPrice}
              onChange={(value) => setField('propertyPrice', value)}
            />
            <CalcInput
              labelName="Deposit:"
              icon="$"
              position="left"
              value={deposit}
              errorMessage={errors.deposit}
              onChange={(value) => setField('deposit', value)}
            />
            <CalcInput
              labelName="Interest Rate on Loan:"
              icon="%"
              position="right"
              value={interestRate}
              errorMessage={errors.interestRate}
              onChange={(value) => setField('interestRate', value)}
            />
            <CalcDropDownMenu
              dropdownLabel="Repayment Type:"
              dropdownValue={repaymentType}
              dropdownChange={(e) => setField('repaymentType', e.target.value)}
              items={repaymentTypes}
            />
            <CalcDropDownMenu
              dropdownLabel="Repayment Frequency:"
              dropdownValue={repaymentFrequency}
              dropdownChange={(e) => setField('repaymentFrequency', e.target.value)}
              items={repaymentFrequencies}
            />
            <CalcInput
              labelName="Loan Term:"
              labelFaded="(Up to 30 years)"
              icon="Years"
              position="right"
              value={loanTerm}
              errorMessage={errors.loanTerm}
              onChange={(value) => setField('loanTerm', value)}
            />
            <CalcInput
              labelName="Annual rate of Property Appreciation:"
              allowNegative
              icon="%"
              position="right"
              value={propertyAppreciation}
              errorMessage={errors.propertyAppreciation}
              onChange={(value) => setField('propertyAppreciation', value)}
            />
            <CalcInput
              labelName="Weekly Rental Income:"
              labelFaded="(Optional)"
              icon="$"
              position="left"
              value={rentalIncome}
              errorMessage={errors.rentalIncome}
              onChange={(value) => setField('rentalIncome', value)}
              isDisabled={ownerOccupied}
            />
            <CalcInput
              labelName="Weekly Rent Paid by You:"
              labelFaded="(Optional)"
              icon="$"
              position="left"
              value={rentPaid}
              errorMessage={errors.rentPaid}
              onChange={(value) => setField('rentPaid', value)}
              isDisabled={ownerOccupied}
            />
            <CalcDropDownMenu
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

        {!isAdvancedOpen && advancedError && (
          <p role="alert" className="text-center text-sm text-red-700">
            Open Advanced Details to correct the highlighted fields.
          </p>
        )}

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

          <div className="property-fields">
            <CalcInput
              labelName="Stamp Duty:"
              icon="$"
              position="left"
              value={stampDuty}
              errorMessage={errors.stampDuty}
              onChange={(value) => setField('stampDuty', value)}
            />
            <CalcInput
              labelName="Lenders Mortgage Insurance:"
              icon="$"
              position="left"
              value={lmi}
              errorMessage={errors.lmi}
              onChange={(value) => setField('lmi', value)}
            />
            <CalcInput
              labelName="Solicitor Fees:"
              icon="$"
              position="left"
              value={solicitorFees}
              errorMessage={errors.solicitorFees}
              onChange={(value) => setField('solicitorFees', value)}
            />
            <CalcInput
              labelName="Land Tax:"
              icon="$"
              position="left"
              value={landTax}
              errorMessage={errors.landTax}
              onChange={(value) => setField('landTax', value)}
              isDisabled={ownerOccupied}
            />
            <CalcInput
              labelName="Quarterly Rates:"
              icon="$"
              position="left"
              value={quarterlyRates}
              errorMessage={errors.quarterlyRates}
              onChange={(value) => setField('quarterlyRates', value)}
            />
            <CalcInput
              labelName="Quarterly Strata:"
              icon="$"
              position="left"
              value={quarterlyStrata}
              errorMessage={errors.quarterlyStrata}
              onChange={(value) => setField('quarterlyStrata', value)}
              isDisabled={isHouse}
            />
            <CalcInput
              labelName="Annual Property Maintenance Fees:"
              icon="$"
              position="left"
              value={propertyMaintenanceFees}
              errorMessage={errors.propertyMaintenanceFees}
              onChange={(value) => setField('propertyMaintenanceFees', value)}
            />
            <CalcInput
              labelName="Monthly Property Manager Fees:"
              icon="$"
              position="left"
              value={propertyManagerFees}
              errorMessage={errors.propertyManagerFees}
              onChange={(value) => setField('propertyManagerFees', value)}
              isDisabled={ownerOccupied}
            />
            <CalcInput
              labelName="Annual Home Insurance:"
              icon="$"
              position="left"
              value={homeInsurance}
              errorMessage={errors.homeInsurance}
              onChange={(value) => setField('homeInsurance', value)}
            />
            <CalcInput
              labelName="Initial Offset Account Balance:"
              icon="$"
              position="left"
              value={initialOffset}
              errorMessage={errors.initialOffset}
              onChange={(value) => setField('initialOffset', value)}
            />
            <CalcInput
              labelName="Offset Additional Repayments:"
              icon="$"
              position="left"
              value={offsetPayment}
              errorMessage={errors.offsetPayment}
              onChange={(value) => setField('offsetPayment', value)}
            />
            <CalcDropDownMenu
              dropdownLabel="Offset Repayment Frequency:"
              dropdownValue={offsetFrequency}
              dropdownChange={(e) => setField('offsetFrequency', e.target.value)}
              items={repaymentFrequencies}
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

export default memo(PropertyInputs);
