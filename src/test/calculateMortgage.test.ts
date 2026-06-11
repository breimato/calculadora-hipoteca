import { describe, expect, it } from 'vitest';
import { AutonomousCommunity, PriceMode } from '../types/MortgageCalculationInput.ts';
import { calculateMortgage } from '../lib/mortgage/calculateMortgage.ts';
import { createMortgageCalculationInput } from '../lib/mortgage/createMortgageCalculationInput.ts';

describe('calculateMortgage', () => {
  /** Test execute when gross price Madrid 250k then monthly payment close to 898. */
  it('execute_whenGrossPriceMadrid250k_thenMonthlyPaymentCloseTo898', () => {
    // Given
    const mortgageCalculationInput = createMortgageCalculationInput({
      priceMode: PriceMode.GROSS,
      propertyPrice: 250_000,
      autonomousCommunity: AutonomousCommunity.MADRID,
    });

    // When
    const mortgageCalculationResult = calculateMortgage(mortgageCalculationInput);

    // Then
    expect(mortgageCalculationResult.monthlyPayment).toBeCloseTo(898, 0);
    expect(mortgageCalculationResult.loanPrincipal).toBe(200_000);
  });
});
