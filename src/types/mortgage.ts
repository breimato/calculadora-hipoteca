export type PropertyType = 'segunda_mano' | 'nueva'

export interface MortgageFormData {
  propertyPrice: number
  downPaymentPercent: number
  termYears: number
  interestRate: number
  propertyType: PropertyType
  ccaa: string
  financeTaxesInLoan: boolean
}

export const DEFAULT_MORTGAGE_FORM_DATA: MortgageFormData = {
  propertyPrice: 250_000,
  downPaymentPercent: 20,
  termYears: 25,
  interestRate: 3.2,
  propertyType: 'segunda_mano',
  ccaa: 'madrid',
  financeTaxesInLoan: false,
}
