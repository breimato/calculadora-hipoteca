import {
  AutonomousCommunity,
  PriceMode,
  PropertyType,
  TaxProfile,
  type GrossMortgageCalculationInput,
  type MortgageCalculationInput,
  type NetMortgageCalculationInput,
} from '../../types/MortgageCalculationInput.ts';

type CreateMortgageCalculationInputOverrides = Partial<
  Omit<GrossMortgageCalculationInput, 'priceMode' | 'propertyPrice'>
> &
  Partial<Omit<NetMortgageCalculationInput, 'priceMode' | 'netAmount'>> & {
    priceMode?: PriceMode;
    propertyPrice?: number;
    netAmount?: number;
  };

const DEFAULT_PROPERTY_PRICE = 250_000;
const DEFAULT_DOWN_PAYMENT_PERCENT = 20;
const DEFAULT_LOAN_TERM_YEARS = 30;
const DEFAULT_ANNUAL_INTEREST_RATE = 3.5;
const DEFAULT_MAX_FINANCING_PERCENT = 80;

export function createMortgageCalculationInput(
  createMortgageCalculationInputOverrides: CreateMortgageCalculationInputOverrides = {},
): MortgageCalculationInput {
  const priceMode =
    createMortgageCalculationInputOverrides.priceMode ?? PriceMode.GROSS;
  const propertyPrice =
    createMortgageCalculationInputOverrides.propertyPrice ?? DEFAULT_PROPERTY_PRICE;
  const downPaymentPercent =
    createMortgageCalculationInputOverrides.downPaymentPercent ??
    DEFAULT_DOWN_PAYMENT_PERCENT;
  const downPaymentAmount =
    createMortgageCalculationInputOverrides.downPaymentAmount ??
    roundCurrency(propertyPrice * (downPaymentPercent / 100));

  const mortgageCalculationInputBase = {
    propertyType:
      createMortgageCalculationInputOverrides.propertyType ??
      PropertyType.SECOND_HAND,
    autonomousCommunity:
      createMortgageCalculationInputOverrides.autonomousCommunity ??
      AutonomousCommunity.MADRID,
    taxProfile:
      createMortgageCalculationInputOverrides.taxProfile ?? TaxProfile.GENERAL,
    customTaxRate: createMortgageCalculationInputOverrides.customTaxRate,
    downPaymentPercent,
    downPaymentAmount,
    loanTermYears:
      createMortgageCalculationInputOverrides.loanTermYears ??
      DEFAULT_LOAN_TERM_YEARS,
    annualInterestRate:
      createMortgageCalculationInputOverrides.annualInterestRate ??
      DEFAULT_ANNUAL_INTEREST_RATE,
    maxFinancingPercent:
      createMortgageCalculationInputOverrides.maxFinancingPercent ??
      DEFAULT_MAX_FINANCING_PERCENT,
    financeTaxes:
      createMortgageCalculationInputOverrides.financeTaxes ?? false,
    financePurchaseFees:
      createMortgageCalculationInputOverrides.financePurchaseFees ?? false,
    notaryFee: createMortgageCalculationInputOverrides.notaryFee,
    registryFee: createMortgageCalculationInputOverrides.registryFee,
    gestoriaFee: createMortgageCalculationInputOverrides.gestoriaFee,
    appraisalFee: createMortgageCalculationInputOverrides.appraisalFee,
  };

  if (priceMode === PriceMode.NET) {
    return {
      ...mortgageCalculationInputBase,
      priceMode: PriceMode.NET,
      netAmount:
        createMortgageCalculationInputOverrides.netAmount ?? propertyPrice,
    };
  }

  return {
    ...mortgageCalculationInputBase,
    priceMode: PriceMode.GROSS,
    propertyPrice,
  };
}

function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}
