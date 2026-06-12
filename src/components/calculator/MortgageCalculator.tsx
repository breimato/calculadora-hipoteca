import { useMortgageCalculator } from '../../hooks/useMortgageCalculator.ts'
import { Input } from '../ui/Input.tsx'
import { Select } from '../ui/Select.tsx'
import { Toggle } from '../ui/Toggle.tsx'
import type { MortgageFormData } from '../../types/mortgage.ts'
import { CostBreakdownCategory } from '../../types/CostBreakdownItem.ts'
import type { MortgageCalculationResult } from '../../types/MortgageCalculationResult.ts'
import { MortgageCalculationError } from '../../lib/errors/MortgageCalculationError.ts'

function getUpfrontTaxesAndFees(mortgageCalculationResult: MortgageCalculationResult): number {
  return mortgageCalculationResult.costBreakdownItems
    .filter(
      (costBreakdownItem) =>
        costBreakdownItem.category === CostBreakdownCategory.TAX ||
        costBreakdownItem.category === CostBreakdownCategory.FEE,
    )
    .reduce((accumulatedAmount, costBreakdownItem) => accumulatedAmount + costBreakdownItem.amount, 0)
}

const CCAA_OPTIONS = [
  { value: 'madrid', label: 'Madrid' },
  { value: 'cataluna', label: 'Cataluña' },
  { value: 'valencia', label: 'Comunidad Valenciana' },
  { value: 'andalucia', label: 'Andalucía' },
  { value: 'pais_vasco', label: 'País Vasco' },
  { value: 'galicia', label: 'Galicia' },
  { value: 'castilla_leon', label: 'Castilla y León' },
  { value: 'castilla_mancha', label: 'Castilla-La Mancha' },
  { value: 'canarias', label: 'Canarias' },
  { value: 'aragon', label: 'Aragón' },
  { value: 'murcia', label: 'Murcia' },
  { value: 'extremadura', label: 'Extremadura' },
  { value: 'baleares', label: 'Baleares' },
  { value: 'asturias', label: 'Asturias' },
  { value: 'navarra', label: 'Navarra' },
  { value: 'cantabria', label: 'Cantabria' },
  { value: 'la_rioja', label: 'La Rioja' },
  { value: 'ceuta', label: 'Ceuta' },
  { value: 'melilla', label: 'Melilla' },
]

const PROPERTY_TYPE_OPTIONS = [
  { value: 'segunda_mano', label: 'Segunda mano' },
  { value: 'nueva', label: 'Obra nueva' },
]

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatPercent(value: number): string {
  return `${value}%`
}

interface ResultsPanelProps {
  mortgageFormData: MortgageFormData
  mortgageCalculationResult: MortgageCalculationResult | null
  mortgageCalculationError: MortgageCalculationError | null
}

function ResultsPanel({
  mortgageFormData,
  mortgageCalculationResult,
  mortgageCalculationError,
}: ResultsPanelProps) {
  const downPaymentAmount = Math.round(
    mortgageFormData.propertyPrice * (mortgageFormData.downPaymentPercent / 100),
  )

  if (mortgageCalculationError !== null) {
    return (
      <aside className="calculator-results" aria-live="polite">
        <div role="alert" className="results-error">
          <p>{mortgageCalculationError.message}</p>
          <p className="form-hint">
            Prueba a aumentar la aportación o activar la financiación de impuestos.
          </p>
        </div>
      </aside>
    )
  }

  if (mortgageCalculationResult === null) {
    return null
  }

  const taxesAndFeesTotal = getUpfrontTaxesAndFees(mortgageCalculationResult)

  return (
    <aside className="calculator-results" aria-live="polite" aria-atomic="true">
      <p className="calculator-results__eyebrow">Tu cuota estimada</p>
      <p className="calculator-results__monthly">
        {formatCurrency(mortgageCalculationResult.monthlyPayment)}
        <span className="calculator-results__period">/mes</span>
      </p>

      <dl className="calculator-results__stats">
        <div>
          <dt>A pagar al firmar</dt>
          <dd>{formatCurrency(mortgageCalculationResult.upfrontCash)}</dd>
        </div>
        <div>
          <dt>Entrada ({formatPercent(mortgageFormData.downPaymentPercent)})</dt>
          <dd>{formatCurrency(downPaymentAmount)}</dd>
        </div>
        <div>
          <dt>Impuestos y gastos</dt>
          <dd>{formatCurrency(taxesAndFeesTotal)}</dd>
        </div>
        <div>
          <dt>Capital prestado</dt>
          <dd>{formatCurrency(mortgageCalculationResult.loanPrincipal)}</dd>
        </div>
      </dl>

      {!mortgageFormData.financeTaxesInLoan && (
        <p className="calculator-results__note">
          Los impuestos y gastos se pagan al firmar, no forman parte de la cuota.
        </p>
      )}

      {mortgageFormData.financeTaxesInLoan && (
        <p className="calculator-results__note">
          Impuestos y gastos incluidos en el capital prestado.
        </p>
      )}

      <details className="calculator-results__details">
        <summary>Ver desglose</summary>
        <table className="results-breakdown">
          <tbody>
            {mortgageCalculationResult.costBreakdownItems.map((costBreakdownItem) => (
              <tr key={costBreakdownItem.label}>
                <td>{costBreakdownItem.label}</td>
                <td>{formatCurrency(costBreakdownItem.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </aside>
  )
}

export function MortgageCalculator() {
  const {
    mortgageFormData,
    updateMortgageFormData,
    mortgageCalculationResult,
    mortgageCalculationError,
  } = useMortgageCalculator()

  return (
    <div className="calculator-layout">
      <section className="calculator-form" aria-labelledby="calculator-title">
        <header className="calculator-form__header">
          <h1 id="calculator-title">Calculadora de hipoteca</h1>
          <p className="form-hint">
            Introduce los datos de la vivienda y la financiación. El resultado se actualiza al
            instante.
          </p>
        </header>

        <div className="calculator-form__fields">
          <Input
            label="Precio de la vivienda"
            type="number"
            inputMode="decimal"
            min={0}
            step={1000}
            value={mortgageFormData.propertyPrice}
            onChange={(event) =>
              updateMortgageFormData({ propertyPrice: Number(event.target.value) || 0 })
            }
          />

          <div className="calculator-form__row">
            <Input
              label="Aportación inicial (%)"
              suffix="%"
              type="number"
              inputMode="decimal"
              min={0}
              max={100}
              step={1}
              value={mortgageFormData.downPaymentPercent}
              onChange={(event) =>
                updateMortgageFormData({ downPaymentPercent: Number(event.target.value) || 0 })
              }
              hint={`${formatCurrency(
                mortgageFormData.propertyPrice * (mortgageFormData.downPaymentPercent / 100),
              )} de entrada`}
            />
            <Input
              label="Plazo"
              type="number"
              inputMode="numeric"
              min={1}
              max={40}
              step={1}
              value={mortgageFormData.termYears}
              onChange={(event) =>
                updateMortgageFormData({ termYears: Number(event.target.value) || 1 })
              }
              hint="años"
            />
          </div>

          <Input
            label="Tipo de interés (TIN)"
            type="number"
            inputMode="decimal"
            min={0}
            max={20}
            step={0.1}
            value={mortgageFormData.interestRate}
            onChange={(event) =>
              updateMortgageFormData({ interestRate: Number(event.target.value) || 0 })
            }
            hint="% anual"
          />

          <div className="calculator-form__row">
            <Select
              label="Tipo de vivienda"
              options={PROPERTY_TYPE_OPTIONS}
              value={mortgageFormData.propertyType}
              onChange={(event) =>
                updateMortgageFormData({
                  propertyType: event.target.value as MortgageFormData['propertyType'],
                })
              }
            />
            <Select
              label="Comunidad autónoma"
              options={CCAA_OPTIONS}
              value={mortgageFormData.ccaa}
              onChange={(event) => updateMortgageFormData({ ccaa: event.target.value })}
            />
          </div>

          <fieldset className="calculator-form__taxes">
            <legend className="form-label">Impuestos de compra</legend>
            <Toggle
              label="Incluir impuestos en la hipoteca"
              description="Desactivado: los pagas al firmar junto a la entrada. Activado: se suman al capital prestado."
              checked={mortgageFormData.financeTaxesInLoan}
              onChange={(event) =>
                updateMortgageFormData({ financeTaxesInLoan: event.target.checked })
              }
            />
          </fieldset>

          {!mortgageFormData.financeTaxesInLoan && mortgageCalculationResult !== null && (
            <div className="calculator-form__upfront">
              <Input
                label="Impuestos y gastos al firmar"
                type="text"
                readOnly
                tabIndex={-1}
                value={formatCurrency(getUpfrontTaxesAndFees(mortgageCalculationResult))}
                hint="Se pagan junto a la entrada, además del capital de la hipoteca."
                aria-readonly="true"
              />
              <Input
                label="Total desembolso inicial"
                type="text"
                readOnly
                tabIndex={-1}
                value={formatCurrency(mortgageCalculationResult.upfrontCash)}
                hint="Entrada + impuestos y gastos de la compra."
                aria-readonly="true"
              />
            </div>
          )}
        </div>
      </section>

      <ResultsPanel
        mortgageFormData={mortgageFormData}
        mortgageCalculationResult={mortgageCalculationResult}
        mortgageCalculationError={mortgageCalculationError}
      />
    </div>
  )
}
