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

  for (const yearData of yearlyCompoundInterestData.yearlyData) {
    const year = yearData.year;
    const yearDeposit = yearData.annualDeposits;
    const interestYear = yearData.annualInterest;
    const totalDeposit = yearData.initialInvestment + yearData.totalDeposits;
    const totalInterest = yearData.interestAccrued;
    const total = yearData.totalAmount;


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

