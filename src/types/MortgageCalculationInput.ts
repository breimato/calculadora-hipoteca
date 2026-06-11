export const PriceMode = {
  GROSS: 'GROSS',
  NET: 'NET',
} as const;

export type PriceMode = (typeof PriceMode)[keyof typeof PriceMode];

export const PropertyType = {
  SECOND_HAND: 'SECOND_HAND',
  NEW_BUILD: 'NEW_BUILD',
} as const;

export type PropertyType = (typeof PropertyType)[keyof typeof PropertyType];

export const AutonomousCommunity = {
  ANDALUCIA: 'ANDALUCIA',
  ARAGON: 'ARAGON',
  ASTURIAS: 'ASTURIAS',
  BALEARES: 'BALEARES',
  CANARIAS: 'CANARIAS',
  CANTABRIA: 'CANTABRIA',
  CASTILLA_LA_MANCHA: 'CASTILLA_LA_MANCHA',
  CASTILLA_Y_LEON: 'CASTILLA_Y_LEON',
  CATALUNA: 'CATALUNA',
  CEUTA: 'CEUTA',
  COMUNIDAD_VALENCIANA: 'COMUNIDAD_VALENCIANA',
  EXTREMADURA: 'EXTREMADURA',
  GALICIA: 'GALICIA',
  LA_RIOJA: 'LA_RIOJA',
  MADRID: 'MADRID',
  MELILLA: 'MELILLA',
  MURCIA: 'MURCIA',
  NAVARRA: 'NAVARRA',
  PAIS_VASCO: 'PAIS_VASCO',
} as const;

export type AutonomousCommunity =
  (typeof AutonomousCommunity)[keyof typeof AutonomousCommunity];

export const TaxProfile = {
  GENERAL: 'GENERAL',
  REDUCED: 'REDUCED',
} as const;

export type TaxProfile = (typeof TaxProfile)[keyof typeof TaxProfile];

type MortgageCalculationInputBase = {
  priceMode: PriceMode;
  propertyType: PropertyType;
  autonomousCommunity: AutonomousCommunity;
  taxProfile: TaxProfile;
  customTaxRate?: number;
  downPaymentPercent: number;
  downPaymentAmount: number;
  loanTermYears: number;
  annualInterestRate: number;
  maxFinancingPercent: number;
  financeTaxes: boolean;
  financePurchaseFees: boolean;
  notaryFee?: number;
  registryFee?: number;
  gestoriaFee?: number;
  appraisalFee?: number;
};

export type GrossMortgageCalculationInput = MortgageCalculationInputBase & {
  priceMode: typeof PriceMode.GROSS;
  propertyPrice: number;
};

export type NetMortgageCalculationInput = MortgageCalculationInputBase & {
  priceMode: typeof PriceMode.NET;
  netAmount: number;
};

export type MortgageCalculationInput =
  | GrossMortgageCalculationInput
  | NetMortgageCalculationInput;
