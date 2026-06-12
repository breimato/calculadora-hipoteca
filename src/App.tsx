import { MortgageCalculator } from './components/calculator/MortgageCalculator.tsx'
import { FinanceNav } from './components/ui/FinanceNav.tsx'
import { ThemeToggle } from './components/ui/ThemeToggle.tsx'

export default function App() {
  return (
    <>
      <a href="#calculator-title" className="skip-link">
        Saltar al contenido principal
      </a>
      <header className="app-header">
        <FinanceNav currentServiceId="hipoteca" />
        <ThemeToggle />
      </header>
      <main id="main-content" className="app-main">
        <MortgageCalculator />
      </main>
    </>
  )
}
