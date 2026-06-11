export const MortgageCalculationErrorCode = {
  INVALID_INPUT: 'INVALID_INPUT',
  MISSING_PROPERTY_PRICE: 'MISSING_PROPERTY_PRICE',
  MISSING_NET_AMOUNT: 'MISSING_NET_AMOUNT',
  LOAN_EXCEEDS_MAX_FINANCING: 'LOAN_EXCEEDS_MAX_FINANCING',
  INVALID_DOWN_PAYMENT: 'INVALID_DOWN_PAYMENT',
} as const;

export type MortgageCalculationErrorCode =
  (typeof MortgageCalculationErrorCode)[keyof typeof MortgageCalculationErrorCode];

export class MortgageCalculationError extends Error {
  readonly code: MortgageCalculationErrorCode;

  constructor(code: MortgageCalculationErrorCode, message: string) {
    super(message);
    this.name = 'MortgageCalculationError';
    this.code = code;
  }
}
