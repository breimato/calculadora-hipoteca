import { useMemo, useState } from 'react'
import { calculateMortgage } from '../lib/mortgage/calculateMortgage.ts'
import { mapFormDataToMortgageCalculationInput } from '../lib/mortgage/mapFormDataToMortgageCalculationInput.ts'
import { MortgageCalculationError } from '../lib/errors/MortgageCalculationError.ts'
import {
  DEFAULT_MORTGAGE_FORM_DATA,
  type MortgageFormData,
} from '../types/mortgage.ts'
import type { MortgageCalculationResult } from '../types/MortgageCalculationResult.ts'

export function useMortgageCalculator(
  initialMortgageFormData: MortgageFormData = DEFAULT_MORTGAGE_FORM_DATA,
) {
  const [mortgageFormData, setMortgageFormData] =
    useState<MortgageFormData>(initialMortgageFormData)

  const updateMortgageFormData = (partialMortgageFormData: Partial<MortgageFormData>) => {
    setMortgageFormData((previousMortgageFormData) => ({
      ...previousMortgageFormData,
      ...partialMortgageFormData,
    }))
  }

  const calculationState = useMemo((): {
    mortgageCalculationResult: MortgageCalculationResult | null
    mortgageCalculationError: MortgageCalculationError | null
  } => {
    try {
      const mortgageCalculationInput = mapFormDataToMortgageCalculationInput(mortgageFormData)
      const mortgageCalculationResult = calculateMortgage(mortgageCalculationInput)

      return { mortgageCalculationResult, mortgageCalculationError: null }
    } catch (error) {
      if (error instanceof MortgageCalculationError) {
        return { mortgageCalculationResult: null, mortgageCalculationError: error }
      }

      throw error
    }
  }, [mortgageFormData])

  return {
    mortgageFormData,
    updateMortgageFormData,
    ...calculationState,
  }
}
