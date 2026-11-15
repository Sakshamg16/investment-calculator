/** @type {import('../types/calculations').CompoundInputs} */
export const compoundDefaults = Object.freeze({
  initialInvestment: 10000,
  interestRate: 7,
  years: 5,
  interestRateFrequency: 'Yearly',
  compoundFrequency: 'Monthly',
  regularDeposits: 0,
  regularDepositFrequency: 'Monthly',
  annualDepositIncrease: 0,
  inflation: 'No',
});

/** @type {import('../types/calculations').MortgageInputs} */
export const mortgageDefaults = Object.freeze({
  borrowedAmount: 450000,
  interestRate: 6.34,
  loanTerm: 30,
  repaymentFrequency: 'Monthly',
  repaymentType: 'Principal and Interest',
  initialOffset: 0,
  offsetPayment: 0,
  offsetFrequency: 'Monthly',
});

/** @type {import('../types/calculations').PropertyInputs} */
export const propertyDefaults = Object.freeze({
  ...mortgageDefaults,
  propertyPurchaseReason: 'Investment',
  propertyType: 'House',
  propertyPrice: 500000,
  deposit: 50000,
  propertyAppreciation: 7,
  rentalIncome: 550,
  rentPaid: 0,
  inflation: 'No',
  stampDuty: 0,
  lmi: 0,
  solicitorFees: 0,
  landTax: 0,
  quarterlyRates: 0,
  quarterlyStrata: 0,
  propertyMaintenanceFees: 0,
  propertyManagerFees: 0,
  homeInsurance: 0,
});
