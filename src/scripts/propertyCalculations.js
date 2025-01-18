export function calculateMortgageDetails(
  borrowedAmount,
  interestRate,
  loanTerm,
  repaymentFrequency,
  repaymentType = "Principal and Interest",
  customMortgageRepayment = null
) {
  const frequencyToPeriods = {
    Monthly: 12,
    Fortnightly: 26,
    Weekly: 52,
  };

  if (!frequencyToPeriods[repaymentFrequency]) {
    throw new Error("Invalid repayment frequency");
  }

  const periodsPerYear = frequencyToPeriods[repaymentFrequency];
  const ratePerPeriod = interestRate / 100 / periodsPerYear;

  // Extract interest-only years from repayment type
  const interestOnlyMatch = repaymentType.match(/(\d+) year Interest only/);
  const interestOnlyYears = interestOnlyMatch
    ? parseInt(interestOnlyMatch[1], 10)
    : 0;

  const interestOnlyPeriods = interestOnlyYears * periodsPerYear;
  const remainingLoanTerm = loanTerm - interestOnlyYears;
  const remainingPeriods = remainingLoanTerm * periodsPerYear;

  // Calculate minimum repayment for principal and interest years
  const adjustedMinimumRepayment =
    (borrowedAmount * ratePerPeriod) /
    (1 - Math.pow(1 + ratePerPeriod, -remainingPeriods));

  // Ensure custom repayment meets the minimum requirement
  let repaymentAmount = customMortgageRepayment
    ? Math.max(customMortgageRepayment, adjustedMinimumRepayment)
    : adjustedMinimumRepayment;

  let remainingBalance = borrowedAmount;
  let yearlyBreakdown = [];
  let totalInterestPaid = 0;
  let totalPrincipalPaid = 0; // Initialize total principal paid

  for (let year = 1; year <= loanTerm; year++) {
    let interestPaidThisYear = 0;
    let principalPaidThisYear = 0;

    // Iterate through periods in this year
    for (let period = 1; period <= periodsPerYear; period++) {
      if (remainingBalance <= 0) {
        remainingBalance = 0;
        break;
      }

      // Calculate interest for the period
      const interestForPeriod = remainingBalance * ratePerPeriod;

      let principalForPeriod = 0;

      // Handle interest-only years
      if (year <= interestOnlyYears) {
        principalForPeriod = 0; // No principal paid
      } else {
        principalForPeriod = repaymentAmount - interestForPeriod;

        // Prevent repayment from exceeding the remaining balance
        if (principalForPeriod > remainingBalance) {
          principalForPeriod = remainingBalance;
          repaymentAmount = principalForPeriod + interestForPeriod;
        }
      }

      // Accumulate interest and principal for this year
      interestPaidThisYear += interestForPeriod;
      principalPaidThisYear += principalForPeriod;
      remainingBalance -= principalForPeriod;

      // Ensure remainingBalance doesn't go negative
      if (remainingBalance <= 0) {
        remainingBalance = 0;
        break;
      }
    }

    // Update total principal paid
    totalPrincipalPaid += principalPaidThisYear;

    // Add yearly data only if repayment occurred
    if (interestPaidThisYear > 0 || principalPaidThisYear > 0) {
      totalInterestPaid += interestPaidThisYear;

      yearlyBreakdown.push({
        year,
        principalPaid: Math.round(principalPaidThisYear * 100) / 100,
        interestPaid: Math.round(interestPaidThisYear * 100) / 100,
        totalPaid:
          Math.round((principalPaidThisYear + interestPaidThisYear) * 100) /
          100,
        remainingBalance: Math.max(Math.round(remainingBalance * 100) / 100, 0), // Ensure no negatives
        totalInterestPaid: Math.round(totalInterestPaid * 100) / 100,
        totalPrincipalPaid: Math.round(totalPrincipalPaid * 100) / 100, // Add total principal paid
        remainingYears: loanTerm - year,
      });
    }

    // Exit loop early when loan is paid off
    if (remainingBalance <= 0) break;
  }

  return {
    minimumRepayment: Math.round(adjustedMinimumRepayment * 100) / 100,
    repaymentAmount: Math.round(repaymentAmount * 100) / 100,
    totalInterestPaid: Math.round(totalInterestPaid * 100) / 100,
    loanTermTaken: yearlyBreakdown.length,
    yearlyBreakdown,
  };
}

export function calculatePropertyGrowth(
  {
    propertyPurchaseReason,
    propertyType,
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
  },
  newRepayment = null
) {
  let upfrontCost = stampDuty + solicitorFees + lmi + landTax;
  let annualRates = 4 * quarterlyRates;
  let annualStrata = 4 * quarterlyStrata;
  let annualRentalIncome = 52 * rentalIncome;
  let annualRentPaid = 52 * rentPaid;
  let annualPropertyManagerFees = 12 * propertyManagerFees;

  let totalCost = 0;
  let equityInProperty = 0;
  let totalPrincipalPaid = 0;
  let yearlyData = [];
  let mortgageDetails = null;

  if (newRepayment) {
    mortgageDetails = calculateMortgageDetails(
      borrowedAmount,
      interestRate,
      loanTerm,
      repaymentFrequency,
      repaymentType,
      newRepayment
    );
  } else {
    mortgageDetails = calculateMortgageDetails(
      borrowedAmount,
      interestRate,
      loanTerm,
      repaymentFrequency,
      repaymentType
    );
  }

  let minimumRepayment = mortgageDetails["minimumRepayment"];
  let lastYearPropertyPrice = propertyPrice;
  let loanTermTaken = mortgageDetails["loanTermTaken"];
  let totalInterestPaid = 0;
  let cumulativeInflationFactor = 1;

  for (let year = 1; year <= loanTermTaken; year++) {
    let annualCost = 0;
    let cashflow = 0;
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
      annualInterestPaid;

    totalCost += annualCost;
    equityInProperty += annualEquityInProperty;
    totalPrincipalPaid += annualPrincipalPaid;
    totalInterestPaid += annualInterestPaid;
    cashflow = annualRentalIncome - annualCost;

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
            annualRentalIncome -
            remainingBalance -
            totalCost -
            deposit -
            totalPrincipalPaid) /
          cumulativeInflationFactor
        : appreciatedPropertyPrice +
          annualRentalIncome -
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
      loanTermTaken: loanTermTaken,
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
