import { calculateCI } from '../scripts/compoundInterest.js';
import {
  calculateMortgageDetails,
  calculatePropertyGrowth,
} from '../scripts/propertyCalculations.js';
import { compoundDefaults, mortgageDefaults, propertyDefaults } from './defaults.js';

export { links, moneyGrowth, homeGrowth, homeLoan } from './calculators.js';
export const defaultMortgageData = {
  mortgageInputs: mortgageDefaults,
  mortgageDetails: calculateMortgageDetails(mortgageDefaults),
};
export const defaultCompoundInterestYears = calculateCI(compoundDefaults);
export const initialPropertyData = {
  propertyInputData: propertyDefaults,
  propertyGrowthData: calculatePropertyGrowth(propertyDefaults),
};
