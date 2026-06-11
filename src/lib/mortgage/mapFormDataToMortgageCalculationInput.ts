import type { MortgageFormData } from '../../types/mortgage.ts';
import {
  AutonomousCommunity,
  PriceMode,
  PropertyType,
  TaxProfile,
  type MortgageCalculationInput,
} from '../../types/MortgageCalculationInput.ts';

const CCAA_FORM_TO_ENUM: Record<string, AutonomousCommunity> = {
  andalucia: AutonomousCommunity.ANDALUCIA,
  aragon: AutonomousCommunity.ARAGON,
  asturias: AutonomousCommunity.ASTURIAS,
  baleares: AutonomousCommunity.BALEARES,
  canarias: AutonomousCommunity.CANARIAS,
  cantabria: AutonomousCommunity.CANTABRIA,
  castilla_mancha: AutonomousCommunity.CASTILLA_LA_MANCHA,
  castilla_leon: AutonomousCommunity.CASTILLA_Y_LEON,
  cataluna: AutonomousCommunity.CATALUNA,
  valencia: AutonomousCommunity.COMUNIDAD_VALENCIANA,
  extremadura: AutonomousCommunity.EXTREMADURA,
  galicia: AutonomousCommunity.GALICIA,
  la_rioja: AutonomousCommunity.LA_RIOJA,
  madrid: AutonomousCommunity.MADRID,
  murcia: AutonomousCommunity.MURCIA,
  navarra: AutonomousCommunity.NAVARRA,
  pais_vasco: AutonomousCommunity.PAIS_VASCO,
  ceuta: AutonomousCommunity.CEUTA,
  melilla: AutonomousCommunity.MELILLA,
};

export function mapFormDataToMortgageCalculationInput(
  mortgageFormData: MortgageFormData,
): MortgageCalculationInput {
  const autonomousCommunity =
    CCAA_FORM_TO_ENUM[mortgageFormData.ccaa] ?? AutonomousCommunity.MADRID;
  const propertyType =
    mortgageFormData.propertyType === 'segunda_mano'
      ? PropertyType.SECOND_HAND
      : PropertyType.NEW_BUILD;
  const downPaymentAmount = roundCurrency(
    mortgageFormData.propertyPrice * (mortgageFormData.downPaymentPercent / 100),
  );

  return {
    priceMode: PriceMode.GROSS,
    propertyPrice: mortgageFormData.propertyPrice,
    propertyType,
    autonomousCommunity,
    taxProfile: TaxProfile.GENERAL,
    downPaymentPercent: mortgageFormData.downPaymentPercent,
    downPaymentAmount,
    loanTermYears: mortgageFormData.termYears,
    annualInterestRate: mortgageFormData.interestRate,
    maxFinancingPercent: 100,
    financeTaxes: mortgageFormData.financeTaxesInLoan,
    financePurchaseFees: mortgageFormData.financeTaxesInLoan,
  };
}

function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}
