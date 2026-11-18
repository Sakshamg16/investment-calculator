import type {
  CompoundScenario,
  MortgageScenario,
  PropertyScenario,
} from '../types/calculations.ts';
import { calculateCI } from '../scripts/compoundInterest.ts';
import {
  calculateMortgageDetails,
  calculatePropertyGrowth,
} from '../scripts/propertyCalculations.ts';
import { compoundDefaults, mortgageDefaults, propertyDefaults } from './defaults.ts';

export { links, moneyGrowth, homeGrowth, homeLoan } from './calculators.ts';
export function createInitialMortgageData(): MortgageScenario {
  return {
    mortgageInputs: mortgageDefaults,
    mortgageDetails: calculateMortgageDetails(mortgageDefaults),
  };
}

export function createInitialCompoundData(): CompoundScenario {
  return { inputs: compoundDefaults, result: calculateCI(compoundDefaults) };
}

export function createInitialPropertyData(): PropertyScenario {
  return {
    propertyInputData: propertyDefaults,
    propertyGrowthData: calculatePropertyGrowth(propertyDefaults),
  };
}
