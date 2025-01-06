const timeHorizonToPeriods = {
  Daily: 365,
  Weekly: 52,
  Fortnightly: 26,
  Monthly: 12,
  Yearly: 1,
};

function isNumericWhole(str) {
  const num = Number(str);
  return Number.isInteger(num) && num > 0;
}

function isNumeric(str) {
  const num = parseFloat(str);
  return !isNaN(num) && num > 0;
}

const validateInput = ({
  initialInvestment,
  interestRate,
  years,
  regularDeposits,
  annualDepositIncrease,
}) => {
  if (!initialInvestment || !interestRate) {
    console.log("Initial Investment and Annual Interest are required");
    return false;
  }
  if (!isNumeric(initialInvestment) || !isNumeric(interestRate)) {
    return false;
  }
  if (years) {
    if (!isNumericWhole(years) || years > 100) {
      return false;
    }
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
const convertToAnnualRate = (interestRate, interestRateFrequency) => {
  const periodsPerYear = timeHorizonToPeriods[interestRateFrequency];

  if (interestRateFrequency === "Yearly") {
    return interestRate / 100;
  } else {
    return Math.pow(1 + interestRate / 100, periodsPerYear) - 1;
  }
};

const calculateFlexibleCompoundInterest = ({
  initialInvestment,
  interestRate,
  interestRateFrequency,
  compoundFrequency,
  years,
  regularDeposits,
  regularDepositFrequency,
  annualDepositIncrease,
  inflation = "No", // New parameter for inflation adjustment
}) => {
  const annualInterestRate = convertToAnnualRate(
    interestRate,
    interestRateFrequency
  );

  const compoundPeriodsPerYear = timeHorizonToPeriods[compoundFrequency]; // Compounding frequency
  const depositPeriodsPerYear = timeHorizonToPeriods[regularDepositFrequency]; // Deposit frequency

  // Calculate deposit and compound intervals
  const depositInterval = Math.max(
    1,
    Math.round(compoundPeriodsPerYear / depositPeriodsPerYear)
  );
  const compoundInterval = Math.max(
    1,
    Math.round(depositPeriodsPerYear / compoundPeriodsPerYear)
  );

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

    // Determine the maximum number of periods in the year for combined compounding and deposit intervals
    const maxPeriods = Math.max(compoundPeriodsPerYear, depositPeriodsPerYear);

    // Loop through each period within the year
    for (let period = 1; period <= maxPeriods; period++) {
      // Check if it's a deposit period
      if (period % depositInterval === 0) {
        totalAmount += adjustedDeposit;
        depositsThisYear += adjustedDeposit;
      }

      // Check if it's a compounding period
      if (period % compoundInterval === 0) {
        const previousAmount = totalAmount;
        totalAmount *= 1 + annualInterestRate / compoundPeriodsPerYear;
        const interestForThisPeriod = totalAmount - previousAmount;

        // Track interest for this year
        totalInterest += interestForThisPeriod;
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

export function calculateCI(data) {
  if (validateInput(data)) {
    return calculateFlexibleCompoundInterest(data);
  } else {
    throw new Error("Invalid Input");
  }
}

export function convertToTableFormat(yearlyCompoundInterestData) {
  const headers = [
    "Year",
    "Deposits",
    "Accrued Interest",
    "Total Deposits",
    "Total Accrued Interest",
    "Investment Value",
  ];
  const rows = [];
  var previousYearInterest, previousYearDeposit;

  for (var yearData of yearlyCompoundInterestData["yearlyData"]) {
    if (yearData["year"] == 1) {
      var year = yearData["year"];
      var yearDeposit = yearData["totalDeposits"];
      var interestYear = yearData["interestAccrued"];
      var totalDeposit =
        yearData["initialInvestment"] + yearData["totalDeposits"];
      var totalInterest = yearData["interestAccrued"];
      var total = yearData["totalAmount"];

      previousYearInterest = interestYear;
      previousYearDeposit = yearDeposit;
    } else {
      var year = yearData["year"];
      var yearDeposit = yearData["totalDeposits"] - previousYearDeposit;
      var interestYear = yearData["interestAccrued"] - previousYearInterest;
      var totalDeposit =
        yearData["initialInvestment"] + yearData["totalDeposits"];
      var totalInterest = yearData["interestAccrued"];
      var total = yearData["totalAmount"];

      previousYearInterest = yearData["interestAccrued"];
      previousYearDeposit = yearData["totalDeposits"];
    }

    const tableRow = [
      year,
      "$" + yearDeposit.toLocaleString(),
      "$" + interestYear.toLocaleString(),
      "$" + totalDeposit.toLocaleString(),
      "$" + totalInterest.toLocaleString(),
      "$" + total.toLocaleString(),
    ];
    rows.push(tableRow);
  }
  return [headers, rows];
}

export function convertToStackedChartFormat(yearlyCompoundInterestData) {
  const labels = [];
  const initial_investments = [];
  const deposits = [];
  const interests = [];
  var year = yearlyCompoundInterestData["yearlyData"].at(-1)["year"];
  var initial_investment =
    yearlyCompoundInterestData["yearlyData"][0]["initialInvestment"];
  for (let i = 1; i <= year; i++) {
    labels.push("Year " + i.toString());
  }

  for (var yearData of yearlyCompoundInterestData["yearlyData"]) {
    var currentDeposit = yearData["totalDeposits"];
    deposits.push(currentDeposit);

    var currentInterest = yearData["interestAccrued"];
    interests.push(currentInterest);

    initial_investments.push(initial_investment);
  }
  const datasets = [
    { label: "Initial Investment", data: initial_investments },
    { label: "Deposits", data: deposits },
    { label: "Interest Accrued", data: interests },
  ];

  return [labels, datasets];
}

export function downloadTableAsCSV(headers, rows, filename = "table_data.csv") {
  const csvRows = [];

  // Add headers as the first row
  csvRows.push(headers.join(","));

  // Add rows
  rows.forEach((row) => {
    const formattedRow = row.map((cell) => {
      if (
        typeof cell === "string" &&
        (cell.includes(",") || cell.includes('"') || cell.includes("\n"))
      ) {
        return `"${cell.replace(/"/g, '""')}"`; // Escape double quotes by doubling them
      }
      return cell;
    });
    csvRows.push(formattedRow.join(","));
  });

  // Create CSV blob
  const csvBlob = new Blob([csvRows.join("\n")], { type: "text/csv" });

  // Create a link to trigger the download
  const link = document.createElement("a");
  link.href = URL.createObjectURL(csvBlob);
  link.download = filename;

  // Trigger the download
  link.click();

  // Clean up
  URL.revokeObjectURL(link.href);
}
