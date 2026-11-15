import { parseCompoundInputs, validated, assertRepresentable } from '../validation/calculators.js';
const timeHorizonToPeriods = { Daily: 365, Weekly: 52, Fortnightly: 26, Monthly: 12, Yearly: 1 };

// Convert quoted rates directly to the chosen compounding period.
/** @param {number} interestRate
 * @param {import('../types/calculations').Frequency} interestRateFrequency
 * @param {import('../types/calculations').Frequency} compoundFrequency */
const convertToPeriodRate = (interestRate, interestRateFrequency, compoundFrequency) => {
  const sourcePeriods = timeHorizonToPeriods[interestRateFrequency];
  const targetPeriods = timeHorizonToPeriods[compoundFrequency];
  // Annual input is a nominal annual rate. Non-annual inputs are effective
  // rates for their stated period, converted once to the compounding period.
  return interestRateFrequency === 'Yearly'
    ? interestRate / 100 / targetPeriods
    : Math.expm1(Math.log1p(interestRate / 100) * sourcePeriods / targetPeriods);
};

/** @param {import('../types/calculations').CompoundInputs} inputs */
const calculateFlexibleCompoundInterest = ({
  initialInvestment,
  interestRate,
  interestRateFrequency,
  compoundFrequency,
  years,
  regularDeposits,
  regularDepositFrequency,
  annualDepositIncrease,
  inflation = "No",
}) => {
  const periodRate = convertToPeriodRate(
    interestRate,
    interestRateFrequency,
    compoundFrequency
  );

  const compoundPeriodsPerYear = timeHorizonToPeriods[compoundFrequency]; // Compounding frequency
  const depositPeriodsPerYear = timeHorizonToPeriods[regularDepositFrequency]; // Deposit frequency

  // Initialize variables for tracking totals and yearly breakdown
  let totalAmount = initialInvestment;
  let totalDeposits = 0;
  let totalInterest = 0;

  const yearlyData = [];
  let cumulativeInflationFactor = 1; // Tracks inflation over time

  // Loop through each year
  for (let year = 1; year <= years; year++) {
    const adjustedDeposit =
      regularDeposits * Math.pow(1 + annualDepositIncrease / 100, year - 1);

    let depositsThisYear = 0;
    let interestThisYear = 0;

    // Merge the two schedules without rounding their frequency ratio.
    // Integer cross-products compare event times exactly. A deposit at the
    // same boundary is applied before interest, preserving existing behavior.
    let nextDeposit = 1;
    let nextCompound = 1;
    while (nextDeposit <= depositPeriodsPerYear || nextCompound <= compoundPeriodsPerYear) {
      const depositComesFirst = nextDeposit <= depositPeriodsPerYear && (
        nextCompound > compoundPeriodsPerYear ||
        nextDeposit * compoundPeriodsPerYear <= nextCompound * depositPeriodsPerYear
      );
      if (depositComesFirst) {
        totalAmount += adjustedDeposit;
        depositsThisYear += adjustedDeposit;
        nextDeposit++;
      } else {
        const interestForThisPeriod = totalAmount * periodRate;
        totalAmount += interestForThisPeriod;
        totalInterest += interestForThisPeriod;
        interestThisYear += interestForThisPeriod;
        nextCompound++;
      }
    }

    assertRepresentable(totalAmount);

    // Update total deposits made so far
    totalDeposits += depositsThisYear;

    // Update cumulative inflation factor (3% annual inflation)
    if (inflation === "Yes") {
      cumulativeInflationFactor *= 1.03;
    }

    // Adjust total amount and interest accrued for inflation
    const inflationAdjustedTotalAmount =
      inflation === "Yes"
        ? totalAmount / cumulativeInflationFactor
        : totalAmount;
    const inflationAdjustedInterestAccrued =
      inflation === "Yes"
        ? totalInterest / cumulativeInflationFactor
        : totalInterest;

    // Store yearly data
    yearlyData.push({
      year: year,
      annualDeposits: Math.round(depositsThisYear / cumulativeInflationFactor * 100) / 100,
      annualInterest: Math.round(interestThisYear / cumulativeInflationFactor * 100) / 100,
      totalAmount: Math.round(inflationAdjustedTotalAmount * 100) / 100, // Inflation-adjusted investment value
      initialInvestment: Math.round(initialInvestment / cumulativeInflationFactor * 100) / 100,
      interestAccrued: Math.round(inflationAdjustedInterestAccrued * 100) / 100, // Inflation-adjusted interest
      totalDeposits: Math.round(totalDeposits / cumulativeInflationFactor * 100) / 100,
    });
  }

  return {
    totalAmount: Math.round(totalAmount / cumulativeInflationFactor * 100) / 100,
    yearlyData,
  };
};

/** @param {import('../types/calculations').CompoundInputs} data */
export function calculateCI(data) {
  return calculateFlexibleCompoundInterest(validated(parseCompoundInputs(data)));
}
