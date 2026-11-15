import CalcStat from "../DataVisualisation/CalcStat";
import CalcStackedChart from "../DataVisualisation/CalcStackedChart";
import CalcSlider from "../Inputs/CalcSlider";
import { calculateMortgageDetails } from "../../scripts/propertyCalculations";

function MortgageRepaymentOutputs({
  minimumRepayment,
  loanTermTaken,
  interetSaved,
  timeSaved,
  mortgageInputs,
  setMortgageData,
  labels,
  datasets,
  colors,
  calculateRef,
  setRepayment,
  repayment,
}) {
  var calc_stat_color = "#451e70";
  let maxRepayment = Math.round((minimumRepayment * 5) / 1000) * 1000;

  const handleRepaymentChange = (value) => {
    const mortgageDetails = calculateMortgageDetails({ borrowedAmount: mortgageInputs["borrowedAmount"], interestRate: mortgageInputs["interestRate"], loanTerm: mortgageInputs["loanTerm"], repaymentFrequency: mortgageInputs["repaymentFrequency"], repaymentType: mortgageInputs["repaymentType"], customMortgageRepayment: value, initialOffset: mortgageInputs["initialOffset"], offsetPayment: mortgageInputs["offsetPayment"], offsetFrequency: mortgageInputs["offsetFrequency"] });
    const mortgageData = {
      mortgageInputs: mortgageInputs,
      mortgageDetails: mortgageDetails,
    };

    setMortgageData(mortgageData);
    setRepayment(value);
  };
  return (
    <div className="flex flex-col w-full">
      <div
        className="grid c-mob-xs:grid-cols-1 c-md:grid-cols-2 justify-evenly gap-5 mb-5 items-stretch"
        ref={calculateRef}
      >
        <CalcStat
          label={`Net ${mortgageInputs["repaymentFrequency"]}  Minimum Mortgage Repayment:`}
          text={minimumRepayment}
          size="50px"
          color={calc_stat_color}
        />
        <CalcStat
          label="Years left till Loan Paid off:"
          altText={loanTermTaken}
          size="50px"
          color={calc_stat_color}
        />
        <CalcStat
          label="Interest saved using Offset Account:"
          text={interetSaved}
          size="50px"
          color={calc_stat_color}
        />
        <CalcStat
          label="Time Saved using Offset Account:"
          altText={
            <span>
              <span style={{ fontSize: "50px", marginRight: "4px" }}>
                {timeSaved.years}
              </span>
              <span style={{ fontSize: "14px", marginRight: "12px" }}>
                Years
              </span>
              <span style={{ fontSize: "50px", marginRight: "4px" }}>
                {timeSaved.months}
              </span>
              <span style={{ fontSize: "14px" }}>Months</span>
            </span>
          }
          // size="50px" // can remove or keep if used elsewhere in CalcStat
          color={calc_stat_color}
        />
      </div>

      <CalcSlider
        startRange={Number(minimumRepayment)}
        endRange={Number(maxRepayment)}
        sliderColor="#451e70"
        title={`${mortgageInputs["repaymentFrequency"]} Mortgage Repayment (starting at min)`}
        onChangeFunction={handleRepaymentChange}
        startValue={Math.max(minimumRepayment, repayment)}
      />

      <CalcStackedChart
        labels={labels}
        datasets={datasets}
        colors={colors}
        x_title="Years"
        height="35rem"
        title="Principal vs Interest paid over the Years"
        stacked_title=" Total Paid"
      />
    </div>
  );
}

export default MortgageRepaymentOutputs;
