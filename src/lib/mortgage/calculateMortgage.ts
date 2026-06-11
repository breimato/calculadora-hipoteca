import { getTaxRates } from '../../data/taxRates.ts';
import {
  MortgageCalculationError,
  MortgageCalculationErrorCode,
} from '../errors/MortgageCalculationError.ts';
import { estimateFees } from '../fees/estimateFees.ts';
import { isNull } from '../utils/isNull.ts';
import {
  CostBreakdownCategory,
  type CostBreakdownItem,
} from '../../types/CostBreakdownItem.ts';
import {
  PriceMode,
  PropertyType,
  type MortgageCalculationInput,
} from '../../types/MortgageCalculationInput.ts';
import type { MortgageCalculationResult } from '../../types/MortgageCalculationResult.ts';

type PurchaseFees = {
  notaryFee: number;
  registryFee: number;
  gestoriaFee: number;
  appraisalFee: number;
  totalPurchaseFees: number;
};

export function calculateMortgage(
  mortgageCalculationInput: MortgageCalculationInput,
): MortgageCalculationResult {
  validateMortgageCalculationInput(mortgageCalculationInput);

  const propertyPrice = resolvePropertyPrice(mortgageCalculationInput);
  const purchaseFees = resolvePurchaseFees(
    mortgageCalculationInput,
    propertyPrice,
  );
  const taxAmount = resolveTaxAmount(mortgageCalculationInput, propertyPrice);
  const documentTaxAmount = resolveDocumentTaxAmount(
    mortgageCalculationInput,
    propertyPrice,
  );
  const totalTaxAmount = roundCurrency(taxAmount + documentTaxAmount);

  const propertyLoanBase = roundCurrency(
    propertyPrice - mortgageCalculationInput.downPaymentAmount,
  );
  const financedTaxAmount = mortgageCalculationInput.financeTaxes
    ? totalTaxAmount
    : 0;
  const financedPurchaseFees = mortgageCalculationInput.financePurchaseFees
    ? purchaseFees.totalPurchaseFees
    : 0;

  const requestedLoanPrincipal = roundCurrency(
    propertyLoanBase + financedTaxAmount + financedPurchaseFees,
  );
  const maxLoanPrincipal = roundCurrency(
    propertyPrice * (mortgageCalculationInput.maxFinancingPercent / 100),
  );

  if (requestedLoanPrincipal > maxLoanPrincipal + 0.01) {
    throw new MortgageCalculationError(
      MortgageCalculationErrorCode.LOAN_EXCEEDS_MAX_FINANCING,
      `El préstamo solicitado (${requestedLoanPrincipal.toFixed(2)} €) supera el máximo financiable (${maxLoanPrincipal.toFixed(2)} €).`,
    );
  }

  const loanPrincipal = requestedLoanPrincipal;
  const monthlyPayment = calculateFrenchAmortizationMonthlyPayment(
    loanPrincipal,
    mortgageCalculationInput.annualInterestRate,
    mortgageCalculationInput.loanTermYears,
  );
  const totalLoanPayments = roundCurrency(
    monthlyPayment * mortgageCalculationInput.loanTermYears * 12,
  );
  const totalInterest = roundCurrency(totalLoanPayments - loanPrincipal);

  const upfrontTaxAmount = mortgageCalculationInput.financeTaxes
    ? 0
    : totalTaxAmount;
  const upfrontPurchaseFees = mortgageCalculationInput.financePurchaseFees
    ? 0
    : purchaseFees.totalPurchaseFees;
  const upfrontCash = roundCurrency(
    mortgageCalculationInput.downPaymentAmount +
      upfrontTaxAmount +
      upfrontPurchaseFees,
  );

  const totalCost = roundCurrency(upfrontCash + totalLoanPayments);
  const costBreakdownItems = buildCostBreakdownItems({
    mortgageCalculationInput,
    propertyPrice,
    taxAmount,
    documentTaxAmount,
    purchaseFees,
    loanPrincipal,
    monthlyPayment,
    totalInterest,
    upfrontCash,
  });

  return {
    monthlyPayment,
    loanPrincipal,
    totalInterest,
    totalCost,
    upfrontCash,
    costBreakdownItems,
  };
}

function validateMortgageCalculationInput(
  mortgageCalculationInput: MortgageCalculationInput,
): void {
  if (mortgageCalculationInput.loanTermYears <= 0) {
    throw new MortgageCalculationError(
      MortgageCalculationErrorCode.INVALID_INPUT,
      'El plazo del préstamo debe ser mayor que cero.',
    );
  }

  if (mortgageCalculationInput.annualInterestRate < 0) {
    throw new MortgageCalculationError(
      MortgageCalculationErrorCode.INVALID_INPUT,
      'El tipo de interés no puede ser negativo.',
    );
  }

  if (
    mortgageCalculationInput.downPaymentPercent < 0 ||
    mortgageCalculationInput.downPaymentPercent > 100
  ) {
    throw new MortgageCalculationError(
      MortgageCalculationErrorCode.INVALID_DOWN_PAYMENT,
      'El porcentaje de entrada debe estar entre 0 y 100.',
    );
  }

  if (mortgageCalculationInput.priceMode === PriceMode.GROSS) {
    if (
      isNull(mortgageCalculationInput.propertyPrice) ||
      mortgageCalculationInput.propertyPrice <= 0
    ) {
      throw new MortgageCalculationError(
        MortgageCalculationErrorCode.MISSING_PROPERTY_PRICE,
        'El precio de la vivienda es obligatorio en modo GROSS.',
      );
    }
    return;
  }

  if (
    isNull(mortgageCalculationInput.netAmount) ||
    mortgageCalculationInput.netAmount <= 0
  ) {
    throw new MortgageCalculationError(
      MortgageCalculationErrorCode.MISSING_NET_AMOUNT,
      'El importe neto es obligatorio en modo NET.',
    );
  }
}

function resolvePropertyPrice(
  mortgageCalculationInput: MortgageCalculationInput,
): number {
  if (mortgageCalculationInput.priceMode === PriceMode.NET) {
    return mortgageCalculationInput.netAmount;
  }

  return mortgageCalculationInput.propertyPrice;
}

function resolvePurchaseFees(
  mortgageCalculationInput: MortgageCalculationInput,
  propertyPrice: number,
): PurchaseFees {
  const estimatedFees = estimateFees(propertyPrice);
  const notaryFee =
    mortgageCalculationInput.notaryFee ?? estimatedFees.notaryFee;
  const registryFee =
    mortgageCalculationInput.registryFee ?? estimatedFees.registryFee;
  const gestoriaFee =
    mortgageCalculationInput.gestoriaFee ?? estimatedFees.gestoriaFee;
  const appraisalFee =
    mortgageCalculationInput.appraisalFee ?? estimatedFees.appraisalFee;

  return {
    notaryFee,
    registryFee,
    gestoriaFee,
    appraisalFee,
    totalPurchaseFees: roundCurrency(
      notaryFee + registryFee + gestoriaFee + appraisalFee,
    ),
  };
}

function resolveTaxAmount(
  mortgageCalculationInput: MortgageCalculationInput,
  propertyPrice: number,
): number {
  if (mortgageCalculationInput.priceMode === PriceMode.NET) {
    return 0;
  }

  if (!isNull(mortgageCalculationInput.customTaxRate)) {
    return roundCurrency(propertyPrice * mortgageCalculationInput.customTaxRate);
  }

  const taxRates = getTaxRates(
    mortgageCalculationInput.autonomousCommunity,
    mortgageCalculationInput.propertyType,
    mortgageCalculationInput.taxProfile,
  );

  return roundCurrency(propertyPrice * taxRates.transferTaxRate);
}

function resolveDocumentTaxAmount(
  mortgageCalculationInput: MortgageCalculationInput,
  propertyPrice: number,
): number {
  if (mortgageCalculationInput.priceMode === PriceMode.NET) {
    return 0;
  }

  if (mortgageCalculationInput.propertyType !== PropertyType.NEW_BUILD) {
    return 0;
  }

  const taxRates = getTaxRates(
    mortgageCalculationInput.autonomousCommunity,
    mortgageCalculationInput.propertyType,
    mortgageCalculationInput.taxProfile,
  );

  return roundCurrency(propertyPrice * taxRates.documentTaxRate);
}

function calculateFrenchAmortizationMonthlyPayment(
  loanPrincipal: number,
  annualInterestRate: number,
  loanTermYears: number,
): number {
  const numberOfPayments = loanTermYears * 12;

  if (loanPrincipal <= 0) {
    return 0;
  }

  if (annualInterestRate === 0) {
    return roundCurrency(loanPrincipal / numberOfPayments);
  }

  const monthlyInterestRate = annualInterestRate / 100 / 12;
  const compoundFactor = Math.pow(1 + monthlyInterestRate, numberOfPayments);
  const monthlyPayment =
    (loanPrincipal * monthlyInterestRate * compoundFactor) /
    (compoundFactor - 1);

  return roundCurrency(monthlyPayment);
}

type BuildCostBreakdownItemsParams = {
  mortgageCalculationInput: MortgageCalculationInput;
  propertyPrice: number;
  taxAmount: number;
  documentTaxAmount: number;
  purchaseFees: PurchaseFees;
  loanPrincipal: number;
  monthlyPayment: number;
  totalInterest: number;
  upfrontCash: number;
};

function buildCostBreakdownItems(
  buildCostBreakdownItemsParams: BuildCostBreakdownItemsParams,
): CostBreakdownItem[] {
  const {
    mortgageCalculationInput,
    propertyPrice,
    taxAmount,
    documentTaxAmount,
    purchaseFees,
    loanPrincipal,
    monthlyPayment,
    totalInterest,
    upfrontCash,
  } = buildCostBreakdownItemsParams;

  const costBreakdownItems: CostBreakdownItem[] = [
    {
      label: 'Precio de la vivienda',
      amount: propertyPrice,
      category: CostBreakdownCategory.PROPERTY,
    },
    {
      label: 'Entrada',
      amount: mortgageCalculationInput.downPaymentAmount,
      category: CostBreakdownCategory.DOWN_PAYMENT,
    },
  ];

  if (taxAmount > 0) {
    costBreakdownItems.push({
      label:
        mortgageCalculationInput.propertyType === PropertyType.NEW_BUILD
          ? 'IVA'
          : 'ITP',
      amount: taxAmount,
      category: CostBreakdownCategory.TAX,
    });
  }

  if (documentTaxAmount > 0) {
    costBreakdownItems.push({
      label: 'AJD',
      amount: documentTaxAmount,
      category: CostBreakdownCategory.TAX,
    });
  }

  costBreakdownItems.push(
    {
      label: 'Notaría',
      amount: purchaseFees.notaryFee,
      category: CostBreakdownCategory.FEE,
    },
    {
      label: 'Registro',
      amount: purchaseFees.registryFee,
      category: CostBreakdownCategory.FEE,
    },
    {
      label: 'Gestoría',
      amount: purchaseFees.gestoriaFee,
      category: CostBreakdownCategory.FEE,
    },
    {
      label: 'Tasación',
      amount: purchaseFees.appraisalFee,
      category: CostBreakdownCategory.FEE,
    },
    {
      label: 'Capital del préstamo',
      amount: loanPrincipal,
      category: CostBreakdownCategory.LOAN,
    },
    {
      label: 'Cuota mensual',
      amount: monthlyPayment,
      category: CostBreakdownCategory.LOAN,
    },
    {
      label: 'Intereses totales',
      amount: totalInterest,
      category: CostBreakdownCategory.LOAN,
    },
    {
      label: 'Desembolso inicial',
      amount: upfrontCash,
      category: CostBreakdownCategory.DOWN_PAYMENT,
    },
  );

  return costBreakdownItems;
}

function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}
