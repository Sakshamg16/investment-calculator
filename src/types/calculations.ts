import type { calculateCI } from '../scripts/compoundInterest.ts';
import type { calculateMortgageDetails } from '../scripts/mortgage.ts';
import type { calculatePropertyGrowth } from '../scripts/propertyCalculations.ts';

export type Frequency = 'Daily' | 'Weekly' | 'Fortnightly' | 'Monthly' | 'Yearly';
export type RepaymentFrequency = 'Monthly' | 'Fortnightly' | 'Weekly';
export type RepaymentType =
  | 'Principal and Interest'
  | '1 year Interest only'
  | '2 year Interest only'
  | '3 year Interest only';
export interface CompoundInputs {
  initialInvestment: number;
  interestRate: number;
  interestRateFrequency: Frequency;
  compoundFrequency: Frequency;
  years: number;
  regularDeposits: number;
  regularDepositFrequency: Frequency;
  annualDepositIncrease: number;
  inflation?: 'Yes' | 'No';
}
export interface MortgageInputs {
  borrowedAmount: number;
  interestRate: number;
  loanTerm: number;
  repaymentFrequency: RepaymentFrequency;
  repaymentType?: RepaymentType;
  initialOffset?: number;
  offsetPayment?: number;
  offsetFrequency?: RepaymentFrequency;
}
export interface MortgageOptions extends MortgageInputs {
  customMortgageRepayment?: number | null;
}
export interface PropertyInputs extends MortgageOptions {
  propertyPurchaseReason: 'Investment' | 'Owner Occupied';
  propertyType: 'House' | 'Townhouse' | 'Apartment/Unit';
  propertyPrice: number;
  deposit: number;
  propertyAppreciation: number;
  rentalIncome: number;
  rentPaid: number;
  inflation: 'Yes' | 'No';
  stampDuty: number;
  lmi: number;
  solicitorFees: number;
  landTax: number;
  quarterlyRates: number;
  quarterlyStrata: number;
  propertyMaintenanceFees: number;
  propertyManagerFees: number;
  homeInsurance: number;
}

// Derive result contracts from the engines so projections and UI stay in sync.
export type CompoundResult = ReturnType<typeof calculateCI>;
export type MortgageResult = ReturnType<typeof calculateMortgageDetails>;
export interface CompoundScenario {
  inputs: CompoundInputs;
  result: CompoundResult;
}
export interface MortgageScenario {
  mortgageInputs: MortgageInputs;
  mortgageDetails: MortgageResult;
}
export interface PropertyScenario {
  propertyInputData: PropertyInputs;
  propertyGrowthData: ReturnType<typeof calculatePropertyGrowth>;
}
