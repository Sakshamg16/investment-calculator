import type { assets } from '../assets/assets.ts';
export interface Calculator {
  logoKey: keyof typeof assets;
  name: string;
  description: string;
  navigateTo: string;
}
export interface NavigationLink {
  name: string;
  href: string;
  type: 'external' | 'internal';
}
export const moneyGrowth: Calculator = {
  logoKey: 'moneyGrowth',
  name: 'Compound Interest Calculator',
  description: 'See how your savings grow with compound interest over time.',
  navigateTo: '/compound-interest-calculator',
};

export const homeGrowth: Calculator = {
  logoKey: 'homeGrowth',
  name: 'Property Growth Calculator',
  description: 'Track your property growth over time and maximize your returns.',
  navigateTo: '/property-growth-calculator',
};

export const homeLoan: Calculator = {
  logoKey: 'homeLoan',
  name: 'Mortgage Repayment Calculator',
  description: 'Simplify your mortgage planning with real-time calculations.',
  navigateTo: '/mortgage-repayment-calculator',
};

export const links: NavigationLink[] = [
  { name: 'Home', href: '/', type: 'external' },
  { name: 'FAQ', href: '#faq', type: 'internal' },
];
