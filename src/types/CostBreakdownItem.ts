export const CostBreakdownCategory = {
  PROPERTY: 'PROPERTY',
  TAX: 'TAX',
  FEE: 'FEE',
  LOAN: 'LOAN',
  DOWN_PAYMENT: 'DOWN_PAYMENT',
} as const;

export type CostBreakdownCategory =
  (typeof CostBreakdownCategory)[keyof typeof CostBreakdownCategory];

export type CostBreakdownItem = {
  label: string;
  amount: number;
  category: CostBreakdownCategory;
};
