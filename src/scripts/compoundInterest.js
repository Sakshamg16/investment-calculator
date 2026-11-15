const timeHorizonToPeriods = {
  Daily: 365,
  Weekly: 52,
  Fortnightly: 26,
  Monthly: 12,
  Yearly: 1,
};

/** @param {number} str */
function isNumericWhole(str) {
  const num = Number(str);
  return Number.isInteger(num) && num > 0;
}

/** @param {number} str */
function isNumeric(str) {
  const num = Number(str);
  return Number.isFinite(num) && num >= 0;
}

/** @param {import('../types/calculations').CompoundInputs} inputs */
const validateInput = ({
  initialInvestment,
  interestRate,
  years,
  regularDeposits,
  annualDepositIncrease,
}) => {
  if (initialInvestment < 0 || !Number.isFinite(interestRate)) {
    return false;
  }
  if (!isNumeric(initialInvestment) || !isNumeric(interestRate)) {
    return false;
  }
  if (!isNumericWhole(years) || years > 100) {
    return false;
  }
  if (regularDeposits) {
    if (!isNumeric(regularDeposits)) {
      return false;
    }
  }
  if (annualDepositIncrease) {
    if (!isNumeric(annualDepositIncrease)) {
      return false;
    }
  }
  return true;
};

// Function to convert the interest rate to annual amount based on the frequency provided by the user
/** @param {number} interestRate
 * @param {import('../types/calculations').Frequency} interestRateFrequency */
const convertToAnnualRate = (interestRate, interestRateFrequency) => {
  const periodsPerYear = timeHorizonToPeriods[interestRateFrequency];

  if (interestRateFrequency === "Yearly") {
    return interestRate / 100;
  } else {
    return Math.pow(1 + interestRate / 100, periodsPerYear) - 1;
  }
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
  const annualInterestRate = convertToAnnualRate(
    interestRate,
    interestRateFrequency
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
        const interestForThisPeriod = totalAmount * annualInterestRate / compoundPeriodsPerYear;
        totalAmount += interestForThisPeriod;
        totalInterest += interestForThisPeriod;
        nextCompound++;
      }
    }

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
      totalAmount: Math.round(inflationAdjustedTotalAmount * 100) / 100, // Inflation-adjusted investment value
      initialInvestment: Math.round(initialInvestment * 100) / 100, // Unchanged
      interestAccrued: Math.round(inflationAdjustedInterestAccrued * 100) / 100, // Inflation-adjusted interest
      totalDeposits: Math.round(totalDeposits * 100) / 100, // Unchanged
    });
  }

  return {
    totalAmount: Math.round(totalAmount * 100) / 100, // Final totalAmount without inflation adjustment
    yearlyData,
  };
};

/** @param {import('../types/calculations').CompoundInputs} data */
export function calculateCI(data) {
  if (
    validateInput(data) &&
    [data.interestRateFrequency, data.compoundFrequency, data.regularDepositFrequency]
      .every(frequency => Object.hasOwn(timeHorizonToPeriods, frequency))
  ) {
    return calculateFlexibleCompoundInterest(data);
  } else {
    throw new Error("Invalid Input");
  }
}
