import type { CostBreakdownItem } from './CostBreakdownItem.ts';

export type MortgageCalculationResult = {
  monthlyPayment: number;
  loanPrincipal: number;
  totalInterest: number;
  totalCost: number;
  upfrontCash: number;
  costBreakdownItems: CostBreakdownItem[];
};
