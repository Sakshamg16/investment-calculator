import type { MortgageScenario, PropertyScenario } from '../types/calculations.ts';
import { calculateCI } from '../scripts/compoundInterest.ts';
import {
  calculateMortgageDetails,
  calculatePropertyGrowth,
} from '../scripts/propertyCalculations.ts';
import { compoundDefaults, mortgageDefaults, propertyDefaults } from './defaults.ts';

export { links, moneyGrowth, homeGrowth, homeLoan } from './calculators.ts';
export const defaultMortgageData: MortgageScenario = {
  mortgageInputs: mortgageDefaults,
  mortgageDetails: calculateMortgageDetails(mortgageDefaults),
};
export const defaultCompoundInterestYears = calculateCI(compoundDefaults);
export const initialPropertyData: PropertyScenario = {
  propertyInputData: propertyDefaults,
  propertyGrowthData: calculatePropertyGrowth(propertyDefaults),
};
