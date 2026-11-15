import { propertyDefaults } from "../../data/defaults.js";
import { useState } from "react";
import CalcInput from "../Inputs/CalcInput";
import CalcDropDownMenu from "../Inputs/CalcDropDownMenu";
import CalcButton from "../Inputs/CalcButton";
import { calculatePropertyGrowth } from "../../scripts/propertyCalculations";

function PropertyInputs({
  setPropertyData,
  scrollToResults,
  timeframe,
  setTimeframe,
}) {
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const [propertyPurchaseReason, setPropertyPurchaseReason] = useState(propertyDefaults.propertyPurchaseReason);
  const [propertyType, setPropertyType] = useState(propertyDefaults.propertyType);
  const [propertyPrice, setPropertyPrice] = useState(propertyDefaults.propertyPrice);
  const [deposit, setDeposit] = useState(propertyDefaults.deposit);
  const [interestRate, setInterestRate] = useState(propertyDefaults.interestRate);
  const [repaymentFrequency, setRepaymentFrequency] = useState(propertyDefaults.repaymentFrequency);
  const [loanTerm, setLoanTerm] = useState(propertyDefaults.loanTerm);
  const [propertyAppreciation, setPropertyAppreciation] = useState(propertyDefaults.propertyAppreciation);
  const [rentalIncome, setRentalIncome] = useState(propertyDefaults.rentalIncome);
  const [repaymentType, setRepaymentType] = useState(propertyDefaults.repaymentType);
  const [rentPaid, setRentPaid] = useState(propertyDefaults.rentPaid || "");
  const [inflation, setInflation] = useState(propertyDefaults.inflation);

  const [stampDuty, setStampDuty] = useState(propertyDefaults.stampDuty || "");
  const [lmi, setLmi] = useState(propertyDefaults.lmi || "");
  const [solicitorFees, setSolicitorFees] = useState(propertyDefaults.solicitorFees || "");
  const [landTax, setLandTax] = useState(propertyDefaults.landTax || "");
  const [quarterlyRates, setQuarterlyRates] = useState(propertyDefaults.quarterlyRates || "");
  const [quarterlyStrata, setQuarterlyStrata] = useState(propertyDefaults.quarterlyStrata || "");
  const [propertyMaintenanceFees, setPropertyMaintenanceFees] = useState(propertyDefaults.propertyMaintenanceFees || "");
  const [propertyManagerFees, setPropertyManagerFees] = useState(propertyDefaults.propertyManagerFees || "");
  const [homeInsurance, setHomeInsurance] = useState(propertyDefaults.homeInsurance || "");
  const [initialOffset, setInitialOffset] = useState(propertyDefaults.initialOffset || "");
  const [offsetPayment, setOffsetPayment] = useState(propertyDefaults.offsetPayment || "");
  const [offsetFrequency, setOffsetFrequency] = useState(propertyDefaults.offsetFrequency);

  const onlyInvestment = propertyPurchaseReason === "Owner Occupied";
  const noPayStrata = propertyType === "House";

  const handlePurchaseReasonChange = (event) => {
    const reason = event.target.value;
    setPropertyPurchaseReason(reason);
    if (reason === "Owner Occupied") {
      setRentalIncome("");
      setRentPaid("");
      setLandTax("");
      setPropertyManagerFees("");
    }
  };

  const handlePropertyTypeChange = (event) => {
    const type = event.target.value;
    setPropertyType(type);
    if (type === "House") setQuarterlyStrata("");
  };

  const property_purchase_reason_items = ["Owner Occupied", "Investment"];
  const property_type_items = ["Apartment/Unit", "Townhouse", "House"];
  const repayment_frequncy_items = ["Weekly", "Fortnightly", "Monthly"];
  const repayment_types = [
    "1 year Interest only",
    "2 year Interest only",
    "3 year Interest only",
    "Principal and Interest",
  ];
  const inflation_values = ["Yes", "No"];
  const inputWidth = "180px";
  const dropdownWidth = "200px";

  const processPropertyData = () => {
    const data = {
      propertyPurchaseReason: propertyPurchaseReason,
      propertyType: propertyType,
      propertyPrice: Number(propertyPrice),
      deposit: Number(deposit),
      borrowedAmount: Number(propertyPrice) - Number(deposit),
      interestRate: Number(interestRate),
      repaymentType: repaymentType,
      repaymentFrequency: repaymentFrequency,
      loanTerm: Number(loanTerm),
      propertyAppreciation: Number(propertyAppreciation),
      rentalIncome: Number(rentalIncome),
      rentPaid: Number(rentPaid),
      inflation: inflation,
      stampDuty: Number(stampDuty),
      lmi: Number(lmi),
      solicitorFees: Number(solicitorFees),
      landTax: Number(landTax),
      quarterlyRates: Number(quarterlyRates),
      quarterlyStrata: Number(quarterlyStrata),
      propertyMaintenanceFees: Number(propertyMaintenanceFees),
      propertyManagerFees: Number(propertyManagerFees),
      homeInsurance: Number(homeInsurance),
      initialOffset: Number(initialOffset),
      offsetPayment: Number(offsetPayment),
      offsetFrequency: offsetFrequency,
    };
    const propertyGrowthData = calculatePropertyGrowth(data);
    const propertyData = {
      propertyInputData: data,
      propertyGrowthData: propertyGrowthData,
    };

    setPropertyData(propertyData);
    let newTimeframe = propertyGrowthData.length;
    if (newTimeframe <= timeframe) {
      setTimeframe(newTimeframe);
    }
    setIsAdvancedOpen(false);
    if (scrollToResults) scrollToResults();
  };

  const interestOnlyYears = Number(repaymentType.match(/^(\d+) year/)?.[1] ?? 0);
  const invalidTerm = !Number.isInteger(Number(loanTerm)) || Number(loanTerm) <= interestOnlyYears || Number(loanTerm) > 30;
  const invalidInputs = !propertyPrice || Number(propertyPrice) <= Number(deposit) || !deposit || interestRate === "" || invalidTerm || propertyAppreciation === "";

  var errorMessage = "";
  if (invalidTerm) {
    errorMessage = "Enter whole years longer than the interest-only period";
  }
  if (loanTerm > 30) {
    errorMessage = "Please enter a value up to 30 years";
  }

  return (
    <div className="flex flex-col gap-5 c-mob-xs:w-[20rem] c-mob-s:w-[22rem] c-mob-lg:w-[25rem] c-sm:w-[42rem] c-md:w-[60rem] c-lg:w-[70%] p-5 bg-[#f9fafb] shadow-md rounded-xl">
      <h2 className="ml-4 text-[#451e70] font-bold text-left text-2xl">
        Property Details
      </h2>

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
              onChange={setPropertyPrice}
              errorMessage={!propertyPrice && "Please input the Property Price"}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Deposit:"
              icon="$"
              position="left"
              value={deposit}
              onChange={setDeposit}
              errorMessage={!deposit && "Please input the deposit"}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Interest Rate on Loan:"
              icon="%"
              position="right"
              value={interestRate}
              onChange={setInterestRate}
              errorMessage={!interestRate && "Please input the interest rate"}
            />
            <CalcDropDownMenu
              dropdownWidth={dropdownWidth}
              dropdownLabel="Repayment Type:"
              dropdownValue={repaymentType}
              dropdownChange={(e) => setRepaymentType(e.target.value)}
              items={repayment_types}
            />
            <CalcDropDownMenu
              dropdownWidth={dropdownWidth}
              dropdownLabel="Repayment Frequency:"
              dropdownValue={repaymentFrequency}
              dropdownChange={(e) => setRepaymentFrequency(e.target.value)}
              items={repayment_frequncy_items}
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
              labelName="Annual rate of Property Appreciation:"
              icon="%"
              position="right"
              value={propertyAppreciation}
              onChange={setPropertyAppreciation}
              errorMessage={
                !propertyAppreciation && "Please input rate of appreciation"
              }
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Weekly Rental Income:"
              labelFaded="(Optional)"
              icon="$"
              position="left"
              value={rentalIncome}
              onChange={setRentalIncome}
              isDisabled={onlyInvestment}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Weekly Rent Paid by You:"
              labelFaded="(Optional)"
              icon="$"
              position="left"
              value={rentPaid}
              onChange={setRentPaid}
              isDisabled={onlyInvestment}
            />
            <CalcDropDownMenu
              dropdownWidth={dropdownWidth}
              dropdownLabel="Inflation (3% p.a.):"
              dropdownValue={inflation}
              dropdownChange={(e) => setInflation(e.target.value)}
              items={inflation_values}
            />
          </div>

          {/* Calculate Button (Hidden if advanced is open) */}
          <div
            className={`flex justify-end mt-5 h-[50px] transition-opacity transform duration-300 ease-in-out
              ${
                isAdvancedOpen
                  ? "opacity-0 -translate-y-5 pointer-events-none"
                  : ""
              }
            `}
          >
            <CalcButton
              color="#461e70"
              text="Calculate"
              width="120px"
              onClick={processPropertyData}
              disabled={invalidInputs}
            />
          </div>
        </div>

        {/* Advanced Section Toggle */}
        <h3
          className="text-xl font-bold cursor-pointer text-[#461e70] text-center flex items-center justify-center m-0"
          onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
        >
          Advanced Details (Optional)
          <span
            className={`ml-[10px] text-base transition-transform duration-300 ease-in-out ${
              isAdvancedOpen ? "rotate-180" : ""
            }`}
          >
            ▼
          </span>
        </h3>

        {/* Advanced Input Section */}
        <div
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
            ${isAdvancedOpen ? "opacity-100 h-auto p-[20px]" : ""}
          `}
        >
          <h3 className="font-bold">
            All fields are optional. Fill in as many as you can. The more you
            fill, the more accurate the estimate.
          </h3>

          <div className="grid c-mob:grid-cols-1 c-sm:grid-cols-2 c-md:grid-cols-3 gap-3">
            <CalcInput
              inputWidth={inputWidth}
              labelName="Stamp Duty:"
              icon="$"
              position="left"
              value={stampDuty}
              onChange={setStampDuty}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Lenders Mortgage Insurance:"
              icon="$"
              position="left"
              value={lmi}
              onChange={setLmi}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Solicitor Fees:"
              icon="$"
              position="left"
              value={solicitorFees}
              onChange={setSolicitorFees}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Land Tax:"
              icon="$"
              position="left"
              value={landTax}
              onChange={setLandTax}
              isDisabled={onlyInvestment}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Quarterly Rates:"
              icon="$"
              position="left"
              value={quarterlyRates}
              onChange={setQuarterlyRates}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Quarterly Strata:"
              icon="$"
              position="left"
              value={quarterlyStrata}
              onChange={setQuarterlyStrata}
              isDisabled={noPayStrata}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Annual Property Maintenance Fees:"
              icon="$"
              position="left"
              value={propertyMaintenanceFees}
              onChange={setPropertyMaintenanceFees}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Monthly Property Manager Fees:"
              icon="$"
              position="left"
              value={propertyManagerFees}
              onChange={setPropertyManagerFees}
              isDisabled={onlyInvestment}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Annual Home Insurance:"
              icon="$"
              position="left"
              value={homeInsurance}
              onChange={setHomeInsurance}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Initial Offset Account Balance:"
              icon="$"
              position="left"
              value={initialOffset}
              onChange={setInitialOffset}
            />
            <CalcInput
              inputWidth={inputWidth}
              labelName="Offset Additional Repayments:"
              icon="$"
              position="left"
              value={offsetPayment}
              onChange={setOffsetPayment}
            />
            <CalcDropDownMenu
              dropdownWidth={dropdownWidth}
              dropdownLabel="Offset Repayment Frequency:"
              dropdownValue={offsetFrequency}
              dropdownChange={(e) => setOffsetFrequency(e.target.value)}
              items={repayment_frequncy_items}
            />
          </div>

          {/* Calculate Button (Advanced) */}
          <div className="flex justify-end mt-5 h-[50px] transition-opacity transform duration-300 ease-in-out">
            <CalcButton
              color="#461e70"
              text="Calculate"
              width="120px"
              onClick={processPropertyData}
              disabled={invalidInputs}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default PropertyInputs;
