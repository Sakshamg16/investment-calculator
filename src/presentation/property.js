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
