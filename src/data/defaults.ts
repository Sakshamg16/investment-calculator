import type { CompoundInputs, MortgageInputs, PropertyInputs } from '../types/calculations.ts';
export const compoundDefaults: Readonly<CompoundInputs> = Object.freeze({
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

export const mortgageDefaults: Readonly<MortgageInputs> = Object.freeze({
  borrowedAmount: 450000,
  interestRate: 6.34,
  loanTerm: 30,
  repaymentFrequency: 'Monthly',
  repaymentType: 'Principal and Interest',
  initialOffset: 0,
  offsetPayment: 0,
  offsetFrequency: 'Monthly',
});

export const propertyDefaults: Readonly<PropertyInputs> = Object.freeze({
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
