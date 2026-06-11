# Calculadora de hipoteca España

Calculadora hipotecaria en español que estima la cuota mensual, el desembolso inicial y el desglose de impuestos y gastos de compra de vivienda en España.

La aplicación funciona íntegramente en el navegador: no requiere backend ni registro. Los resultados se actualizan al instante mientras introduces los datos.

## Características

- **Cuota mensual** con amortización francesa (cuota fija).
- **Impuestos por comunidad autónoma**: ITP en segunda mano, IVA + AJD en obra nueva.
- **Gastos estimados**: notaría, registro, gestoría y tasación.
- **Dos modos de impuestos**:
  - Pagar al firmar (por defecto): impuestos y gastos fuera del capital prestado.
  - Incluir en la hipoteca: se suman al préstamo y afectan a la cuota.
- **Desglose visual del desembolso inicial** cuando los impuestos no se financian: muestra impuestos/gastos y el total real a pagar (entrada + impuestos).
- **Modo claro y modo oscuro**, con preferencia guardada en el navegador.
- **Accesibilidad**: etiquetas en formularios, navegación por teclado, `aria-live` en resultados.
- **SEO básico**: meta tags, Open Graph y datos estructurados.

## Stack tecnológico

| Área | Tecnología |
|------|------------|
| UI | React 19 + TypeScript |
| Build | Vite 8 |
| Tests | Vitest |
| Estilos | CSS con variables (sin librería UI) |
| Tipografías | Fraunces + IBM Plex Sans |

## Requisitos

- Node.js 20 o superior
- npm 10 o superior

## Instalación y uso

```bash
# Clonar e instalar dependencias
npm install

# Servidor de desarrollo
npm run dev

# Tests
npm test

# Build de producción
npm run build

# Previsualizar el build
npm run preview
```

Tras `npm run dev`, abre la URL que indique Vite (normalmente `http://localhost:5173`).

## Scripts disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Arranca el servidor de desarrollo con recarga en caliente |
| `npm run build` | Compila TypeScript y genera la carpeta `dist/` |
| `npm run preview` | Sirve el build de producción localmente |
| `npm test` | Ejecuta los tests unitarios con Vitest |
| `npm run deploy:ftp` | Build de producción y subida a SiteGround por FTP |

## Estructura del proyecto

```
src/
├── components/
│   ├── calculator/
│   │   └── MortgageCalculator.tsx   # Interfaz principal
│   └── ui/                          # Input, Select, Toggle, ThemeToggle
├── data/
│   └── taxRates.ts                  # ITP / IVA / AJD por CCAA
├── hooks/
│   ├── useMortgageCalculator.ts     # Estado del formulario + cálculo
│   └── useTheme.ts                  # Modo claro / oscuro
├── lib/
│   ├── mortgage/
│   │   ├── calculateMortgage.ts     # Motor de cálculo
│   │   ├── createMortgageCalculationInput.ts
│   │   └── mapFormDataToMortgageCalculationInput.ts
│   ├── fees/
│   │   └── estimateFees.ts          # Estimación de gastos de compra
│   └── errors/
│       └── MortgageCalculationError.ts
├── types/                           # Tipos del dominio
└── test/
    └── calculateMortgage.test.ts
```

## Cómo funciona el cálculo

### Entrada del formulario

| Campo | Descripción |
|-------|-------------|
| Precio de la vivienda | Base para impuestos y financiación |
| Aportación inicial | Porcentaje sobre el precio |
| Plazo | Años de amortización |
| Tipo de interés (TIN) | Tipo fijo anual |
| Tipo de vivienda | Segunda mano u obra nueva |
| Comunidad autónoma | Determina el tipo impositivo |
| Incluir impuestos en la hipoteca | Toggle de financiación fiscal |

### Capital prestado

```
Capital base = Precio − Aportación

Si impuestos financiados:
  Capital = Capital base + Impuestos + Gastos estimados
Si no:
  Capital = Capital base
```

### Cuota mensual

Amortización francesa:

```
cuota = C × (r × (1 + r)^n) / ((1 + r)^n − 1)

C = capital prestado
r = TIN anual / 12
n = plazo en meses
```

### Desembolso inicial

```
Si impuestos NO financiados:
  Al firmar = Aportación + Impuestos + Gastos

Si impuestos financiados:
  Al firmar = Aportación
```

## Impuestos y gastos incluidos

### Impuestos

- **Segunda mano**: ITP según comunidad autónoma (tipo general).
- **Obra nueva**: IVA 10 % + AJD según comunidad autónoma.

### Gastos estimados (compraventa)

- Notaría
- Registro de la Propiedad
- Gestoría
- Tasación (obligatoria con hipoteca; la paga el comprador según LCCI)

Los gastos de la escritura hipotecaria (notaría, registro y AJD de la hipoteca) los asume el banco desde la Ley 5/2019; esta calculadora se centra en los costes de la compraventa.

## Caso de referencia

| Parámetro | Valor |
|-----------|-------|
| Vivienda | Segunda mano, Madrid |
| Precio | 250.000 € |
| Aportación | 20 % |
| Plazo | 30 años |
| TIN | 3,5 % |
| Impuestos financiados | No |

| Resultado | Valor orientativo |
|-----------|-------------------|
| ITP (6 %) | 15.000 € |
| Capital prestado | 200.000 € |
| Cuota mensual | ~898 € |
| Al firmar | ~67.000–68.000 € |

## Tests

Los tests siguen el patrón Given-When-Then:

```bash
npm test
```

Caso principal: `execute_whenGrossPriceMadrid250k_thenMonthlyPaymentCloseTo898`.

## Despliegue

### Producción (breimato.es)

La app está publicada en **https://breimato.es/hipoteca/**

### FTP (SiteGround)

1. Copia `.env.deploy.example` → `.env.deploy.local` y rellena las credenciales FTP (no commitear).
2. Despliega:

```bash
npm run deploy:ftp
```

Variables relevantes:

| Variable | Valor en producción |
|----------|---------------------|
| `FTP_REMOTE_DIR` | `breimato.es/public_html/hipoteca` |
| `VITE_BASE_PATH` | `/hipoteca/` |

El script hace `npm run build` con `VITE_BASE_PATH` y sube `dist/` por FTP con `basic-ftp`.

### Build manual

```bash
VITE_BASE_PATH=/hipoteca/ npm run build
```

## Accesibilidad y calidad web

- Contraste de color en modo claro y oscuro
- `lang="es"` en el documento
- Skip link al contenido principal
- Resultados anunciados con `aria-live`
- `prefers-reduced-motion` respetado en transiciones
- Bundle JS ~65 KB gzip (build de referencia)

## Aviso legal

Esta calculadora ofrece **cifras orientativas**. Los tipos impositivos, bonificaciones y gastos reales pueden variar según normativa autonómica, perfil del comprador y condiciones del banco. Confirma siempre los importes con tu asesor o entidad financiera antes de firmar.

## Licencia

Proyecto privado. Todos los derechos reservados.
