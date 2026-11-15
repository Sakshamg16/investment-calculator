// Helper to convert a total number of periods (e.g., 70) into "X years, Y months"
function formatYearsAndMonths(totalPeriodsUsed, periodsPerYear) {
  // Full years
  const fullYears = Math.floor(totalPeriodsUsed / periodsPerYear);
  // Remaining periods after extracting full years
  const leftoverPeriods = totalPeriodsUsed % periodsPerYear;
  // Convert leftover periods to months (approximately)
  const leftoverMonths = Math.round((leftoverPeriods / periodsPerYear) * 12);

  return { years: fullYears, months: leftoverMonths };
}

/**
 * Internal mortgage calculation
 * Returns detailed info (total interest, total periods used, etc.)
 */
function runMortgageCalculation({
  borrowedAmount,
  interestRate,
  loanTerm, // in years
  repaymentFrequency, // 'Monthly', 'Fortnightly', 'Weekly'
  repaymentType, // e.g. 'Principal and Interest' or '3 year Interest only'
  customMortgageRepayment,
  offsetInitial,
  offsetContribution, // e.g., 200
  offsetContributionFreq, // 'Monthly', 'Fortnightly', 'Weekly'
}) {
  const frequencyToPeriods = {
    Monthly: 12,
    Fortnightly: 26,
    Weekly: 52,
  };

  if (!frequencyToPeriods[repaymentFrequency]) {
    throw new Error(`Invalid repayment frequency: ${repaymentFrequency}`);
  }
  if (!frequencyToPeriods[offsetContributionFreq]) {
    throw new Error(
      `Invalid offset contribution frequency: ${offsetContributionFreq}`
    );
  }

  const periodsPerYear = frequencyToPeriods[repaymentFrequency];
  const ratePerPeriod = interestRate / 100 / periodsPerYear;

  const interestOnlyMatch = repaymentType.match(/(\d+) year Interest only/);
  const interestOnlyYears = interestOnlyMatch
    ? parseInt(interestOnlyMatch[1], 10)
    : 0;

  const remainingLoanTerm = loanTerm - interestOnlyYears;
  const remainingPeriods = remainingLoanTerm * periodsPerYear;

  if (
    !Number.isFinite(borrowedAmount) || borrowedAmount <= 0 ||
    !Number.isFinite(interestRate) || interestRate < 0 ||
    !Number.isInteger(loanTerm) || loanTerm > 30 || remainingLoanTerm <= 0 ||
    ![offsetInitial, offsetContribution].every(value => Number.isFinite(value) && value >= 0) ||
    (customMortgageRepayment !== null && (!Number.isFinite(customMortgageRepayment) || customMortgageRepayment < 0))
  ) {
    throw new Error("Invalid mortgage inputs");
  }

  // Minimum repayment for the principal-and-interest portion
  const adjustedMinimumRepayment =
    ratePerPeriod === 0
      ? borrowedAmount / remainingPeriods
      : (borrowedAmount * ratePerPeriod) /
        (1 - Math.pow(1 + ratePerPeriod, -remainingPeriods));

  let repaymentAmount = customMortgageRepayment
    ? Math.max(customMortgageRepayment, adjustedMinimumRepayment)
    : adjustedMinimumRepayment;

  let remainingBalance = borrowedAmount;
  let offsetAccountBalance = offsetInitial;

  // Calculate how many offset additions happen per year
  // We'll spread the offset contribution across each mortgage period proportionally:
  const offsetPeriodsPerYear = frequencyToPeriods[offsetContributionFreq];
  // For every 1 mortgage period, we add offsetContribution * ratio
  const offsetRatio = offsetPeriodsPerYear / periodsPerYear;
  const offsetAddedPerMortgagePeriod = offsetContribution * offsetRatio;

  let totalInterestPaid = 0;
  let totalPrincipalPaid = 0;
  let yearlyBreakdown = [];

  // We'll track the exact count of periods used until loan is paid off
  let totalPeriodsUsed = 0;

  for (let year = 1; year <= loanTerm; year++) {
    let interestPaidThisYear = 0;
    let principalPaidThisYear = 0;

    for (let period = 1; period <= periodsPerYear; period++) {
      totalPeriodsUsed++;

      if (remainingBalance <= 0) {
        remainingBalance = 0;
        break;
      }

      // Add to offset account (proportionally, based on offset frequency vs. mortgage frequency)
      offsetAccountBalance += offsetAddedPerMortgagePeriod;

      // Effective balance to charge interest on
      const effectiveBalance = Math.max(
        remainingBalance - offsetAccountBalance,
        0
      );

      // Interest for this period
      const interestForPeriod = effectiveBalance * ratePerPeriod;

      let principalForPeriod;

      // During interest-only years
      if (year <= interestOnlyYears) {
        principalForPeriod = 0;
      } else {
        principalForPeriod = repaymentAmount - interestForPeriod;

        if (principalForPeriod > remainingBalance) {
          principalForPeriod = remainingBalance;
          repaymentAmount = principalForPeriod + interestForPeriod;
        }
      }

      interestPaidThisYear += interestForPeriod;
      principalPaidThisYear += principalForPeriod;
      remainingBalance -= principalForPeriod;

      if (remainingBalance <= 0) {
        remainingBalance = 0;
        break;
      }
    }

    totalPrincipalPaid += principalPaidThisYear;
    totalInterestPaid += interestPaidThisYear;

    if (interestPaidThisYear > 0 || principalPaidThisYear > 0 || remainingBalance > 0) {
      yearlyBreakdown.push({
        year,
        principalPaid: Math.round(principalPaidThisYear * 100) / 100,
        interestPaid: Math.round(interestPaidThisYear * 100) / 100,
        totalPaid:
          Math.round((principalPaidThisYear + interestPaidThisYear) * 100) /
          100,
        remainingBalance: Math.max(Math.round(remainingBalance * 100) / 100, 0),
        totalInterestPaid: Math.round(totalInterestPaid * 100) / 100,
        totalPrincipalPaid: Math.round(totalPrincipalPaid * 100) / 100,
        remainingYears: loanTerm - year,
      });
    }

    if (remainingBalance <= 0) {
      break;
    }
  }

  // How many total periods were actually used
  const { years: finalYears, months: finalMonths } = formatYearsAndMonths(
    totalPeriodsUsed,
    periodsPerYear
  );

  return {
    minimumRepayment: Math.round(adjustedMinimumRepayment * 100) / 100,
    repaymentAmount: Math.round(repaymentAmount * 100) / 100,
    totalInterestPaid: Math.round(totalInterestPaid * 100) / 100,
    totalPrincipalPaid: Math.round(totalPrincipalPaid * 100) / 100,
    loanTermUsed: {
      // For reporting the final time used to pay off
      years: finalYears,
      months: finalMonths,
    },
    yearlyBreakdown,
  };
}

/**
 * Main function that calculates:
 * 1) Mortgage details with offset
 * 2) Mortgage details without offset (for comparison)
 * Then returns:
 * - interestSaved
 * - timeSaved (in years + months)
 */
export function calculateMortgageDetails(
  borrowedAmount,
  interestRate,
  loanTerm,
  repaymentFrequency,
  repaymentType = "Principal and Interest",
  customMortgageRepayment = null,
  offsetAccountInitial = 0,
  offsetContribution = 0,
  offsetContributionFrequency = "Monthly"
) {
  // 1) Run the calculation WITH offset
  const withOffset = runMortgageCalculation({
    borrowedAmount,
    interestRate,
    loanTerm,
    repaymentFrequency,
    repaymentType,
    customMortgageRepayment,
    offsetInitial: offsetAccountInitial,
    offsetContribution,
    offsetContributionFreq: offsetContributionFrequency,
  });

  // 2) Run the calculation WITHOUT offset (offset = 0)
  const noOffset = runMortgageCalculation({
    borrowedAmount,
    interestRate,
    loanTerm,
    repaymentFrequency,
    repaymentType,
    customMortgageRepayment,
    offsetInitial: 0,
    offsetContribution: 0,
    offsetContributionFreq: offsetContributionFrequency, // frequency doesn't matter if amount=0
  });

  // Calculate interest saved
  const interestSaved =
    noOffset.totalInterestPaid - withOffset.totalInterestPaid;
  // Calculate time saved
  // Convert each scenario's used time into total months
  const noOffsetTotalMonths =
    noOffset.loanTermUsed.years * 12 + noOffset.loanTermUsed.months;
  const withOffsetTotalMonths =
    withOffset.loanTermUsed.years * 12 + withOffset.loanTermUsed.months;
  const monthsSaved = noOffsetTotalMonths - withOffsetTotalMonths;

  let timeSavedYears = 0;
  let timeSavedMonths = 0;
  if (monthsSaved > 0) {
    timeSavedYears = Math.floor(monthsSaved / 12);
    timeSavedMonths = monthsSaved % 12;
  }

  return {
    // Original data from the WITH offset scenario
    minimumRepayment: withOffset.minimumRepayment,
    repaymentAmount: withOffset.repaymentAmount,
    totalInterestPaid: withOffset.totalInterestPaid,
    totalPrincipalPaid: withOffset.totalPrincipalPaid,
    loanTermTaken: withOffset.loanTermUsed, // { years, months }
    yearlyBreakdown: withOffset.yearlyBreakdown,

    // New metrics
    interestSaved: Math.round(interestSaved * 100) / 100,
    // Time saved in years/months
    timeSaved: {
      years: timeSavedYears,
      months: timeSavedMonths,
    },
  };
}

export function calculatePropertyGrowth(
  {
    propertyPrice,
    deposit,
    borrowedAmount,
    interestRate,
    repaymentFrequency,
    repaymentType,
    loanTerm,
    propertyAppreciation,
    rentalIncome,
    rentPaid,
    inflation,
    stampDuty,
    lmi,
    solicitorFees,
    landTax,
    quarterlyRates,
    quarterlyStrata,
    propertyMaintenaceFees,
    propertyManagerFees,
    homeInsurance,
    initialOffset,
    offsetPayment,
    offsetFrequency,
  },
  newRepayment = null
) {
  let upfrontCost = stampDuty + solicitorFees + lmi;
  let annualRates = 4 * quarterlyRates;
  let annualStrata = 4 * quarterlyStrata;
  let annualRentalIncome = 52 * rentalIncome;
  let annualRentPaid = 52 * rentPaid;
  let annualPropertyManagerFees = 12 * propertyManagerFees;

  let totalCost = 0;
  let equityInProperty = 0;
  let totalPrincipalPaid = 0;
  let yearlyData = [];
  const mortgageDetails = calculateMortgageDetails(
    borrowedAmount,
    interestRate,
    loanTerm,
    repaymentFrequency,
    repaymentType,
    newRepayment,
    initialOffset,
    offsetPayment,
    offsetFrequency
  );

  let minimumRepayment = mortgageDetails["minimumRepayment"];
  let lastYearPropertyPrice = propertyPrice;
  let totalInterestPaid = 0;
  let cumulativeInflationFactor = 1;
  // Use the actual schedule so partial final years cannot overrun the data.
  for (let year = 1; year <= mortgageDetails.yearlyBreakdown.length; year++) {
    let annualCost = 0;
    let annualEquityInProperty = 0;

    if (year === 1) {
      annualCost += upfrontCost;
      annualEquityInProperty += deposit;
    }

    let annualInterestPaid =
      mortgageDetails["yearlyBreakdown"][year - 1]["interestPaid"];
    let annualPrincipalPaid =
      mortgageDetails["yearlyBreakdown"][year - 1]["principalPaid"];
    let remainingBalance =
      mortgageDetails["yearlyBreakdown"][year - 1]["remainingBalance"];

    // Adjust property price for appreciation
    let appreciatedPropertyPrice =
      lastYearPropertyPrice +
      lastYearPropertyPrice * (propertyAppreciation / 100);

    annualEquityInProperty =
      annualEquityInProperty +
      annualPrincipalPaid +
      (appreciatedPropertyPrice - lastYearPropertyPrice);

    lastYearPropertyPrice = appreciatedPropertyPrice;

    // Calculate annual costs
    annualCost =
      annualCost +
      annualRates +
      annualStrata +
      annualRentPaid +
      propertyMaintenaceFees +
      annualPropertyManagerFees +
      homeInsurance +
      annualInterestPaid +
      landTax;

    totalCost += annualCost;
    equityInProperty += annualEquityInProperty;
    totalPrincipalPaid += annualPrincipalPaid;
    totalInterestPaid += annualInterestPaid;
    const cashflow = annualRentalIncome - annualCost;

    // Update cumulative inflation factor (3% inflation annually)
    if (inflation === "Yes") {
      cumulativeInflationFactor *= 1.03;
    }

    // Inflation-adjusted equity
    const inflationAdjustedEquity =
      inflation === "Yes"
        ? equityInProperty / cumulativeInflationFactor
        : equityInProperty;

    // Inflation-adjusted net profit
    const inflationAdjustedNetProfit =
      inflation === "Yes"
        ? (appreciatedPropertyPrice +
            year * annualRentalIncome -
            remainingBalance -
            totalCost -
            deposit -
            totalPrincipalPaid) /
          cumulativeInflationFactor
        : appreciatedPropertyPrice +
          year * annualRentalIncome -
          remainingBalance -
          totalCost -
          deposit -
          totalPrincipalPaid;

    yearlyData.push({
      year: year,
      annualCost: Math.round(annualCost * 100) / 100,
      totalCost: Math.round(totalCost * 100) / 100,
      appreciatedPropertyPrice:
        Math.round(appreciatedPropertyPrice * 100) / 100,
      minimumRepayment: minimumRepayment,
      annualInterestPaid: annualInterestPaid,
      annualPrincipalPaid: annualPrincipalPaid,
      equityInProperty: Math.round(inflationAdjustedEquity * 100) / 100, // Updated key for equity
      totalPrincipalPaid: Math.round(totalPrincipalPaid * 100) / 100,
      totalInterestPaid: Math.round(totalInterestPaid * 100) / 100,
      loanTermTaken: mortgageDetails["loanTermTaken"],
      annualRentalIncome: Math.round(annualRentalIncome * 100) / 100,
      remainingBalance: remainingBalance,
      deposit: deposit,
      cashflow: Math.round(cashflow * 100) / 100,
      netProfit: Math.round(inflationAdjustedNetProfit * 100) / 100, // Updated key for net profit
    });
  }

  return yearlyData;
}

function readableNumber(value) {
  return (
    "$" +
    Number(value).toLocaleString("en-US", {
      minimumFractionDigits: 2,
    })
  );
}

export function convertToMortgageTable(mortgageDetails) {
  const headers = [
    "Year",
    "Annual Interest Paid",
    "Annual Principal Paid",
    "Total Interest Paid",
    "Total Principal Paid",
    "Remaining Balance",
  ];

  const rows = [];
  const mortYearlyBreakdown = mortgageDetails["yearlyBreakdown"];
  for (var data of mortYearlyBreakdown) {
    const tableRow = [
      data.year,
      readableNumber(data.interestPaid),
      readableNumber(data.principalPaid),
      readableNumber(data.totalInterestPaid),
      readableNumber(data.totalPrincipalPaid),
      readableNumber(data.remainingBalance),
    ];

    rows.push(tableRow);
  }
  return [headers, rows];
}
export function convertToPropertyTable(propertyData) {
  const headers = [
    "Year",
    "Annual Interest Paid",
    "Annual Cost",
    "Annual Principal Paid",
    "Annual Rental Income",
    "Cashflow",
    `Minimum ${propertyData["propertyInputData"]["repaymentFrequency"]} Mortgage Repayment`,
    "Remaining Balance",
    "Appreciated Property Price",
    "Total Interest Paid",
    "Total Principal Paid",
    "Total Cost",
    "Equity in Property",
    "Net Profit",
  ];

  const rows = [];
  const propertyGrowthData = propertyData["propertyGrowthData"];
  for (var data of propertyGrowthData) {
    const tableRow = [
      data.year,
      readableNumber(data.annualInterestPaid),
      readableNumber(data.annualCost),
      readableNumber(data.annualPrincipalPaid),
      readableNumber(data.annualRentalIncome),
      readableNumber(data.cashflow),
      readableNumber(data.minimumRepayment),
      readableNumber(data.remainingBalance),
      readableNumber(data.appreciatedPropertyPrice),
      readableNumber(data.totalInterestPaid),
      readableNumber(data.totalPrincipalPaid),
      readableNumber(data.totalCost),
      readableNumber(data.equityInProperty),
      readableNumber(data.netProfit),
    ];

    rows.push(tableRow);
  }
  return [headers, rows];
}

export function convertToIOData(propertyData) {
  let propertyGrowthData = propertyData["propertyGrowthData"];
  const netProfits = propertyGrowthData.map((obj) => obj.netProfit);
  const equities = propertyGrowthData.map((obj) => obj.equityInProperty);
  const totalCosts = propertyGrowthData.map((obj) => obj.totalCost);

  return [netProfits, equities, totalCosts];
}

export function convertToPIData(data) {
  if (data["propertyGrowthData"]) {
    data = data["propertyGrowthData"];
  } else {
    data = data["yearlyBreakdown"];
  }
  const labels = [];
  const interests = data.map((obj) => obj.totalInterestPaid);
  const principals = data.map((obj) => obj.totalPrincipalPaid);
  for (let i = 0; i < data.length; i++) {
    labels.push("Year " + (i + 1).toString());
  }
  const datasets = [
    { label: "Principal Paid", data: principals },
    { label: "Interest Paid", data: interests },
  ];
  return [labels, datasets];
}

export function convertToCashflowData(propertyData) {
  let propertyGrowthData = propertyData["propertyGrowthData"];
  const rentalIncome = propertyGrowthData.map((obj) => obj.annualRentalIncome);
  const annualCost = propertyGrowthData.map((obj) => obj.annualCost);
  const cashflow = propertyGrowthData.map((obj) => obj.cashflow);

  return [cashflow, rentalIncome, annualCost];
}
