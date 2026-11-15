# Investulator

A browser-based React app for compound interest, property growth, and mortgage repayment scenarios, with charts, annual breakdowns, and CSV exports. Calculations run locally in the browser; there is no application backend. The existing Google Analytics tag and Google Fonts request remain in place.

## Setup

Use Node.js 24 LTS (the tested version is pinned in `.nvmrc`). The older Node 22.7 installation cannot run the current build/lint tools.

```sh
nvm install
nvm use
npm ci
npm run dev
```

The Git repository, `package.json`, and `src/` now live directly in the `investulator` directory. The former `Investment Calculator/reactjs-Investment` wrapper directories are unnecessary. When cloning, use `git clone https://github.com/Sakshamg16/Investment-Calculator.git investulator`.

## Commands

- `npm run dev`: start the Vite development server.
- `npm run check`: lint with zero warnings, run calculation tests, and build production assets.
- `npm run build`: write the production app to `dist/`.
- `npm run preview`: serve the production build locally.
- `npm test`: run the calculation regression tests with Node's built-in test runner.
- `npx playwright install chromium`: install the browser used by smoke tests.
- `npm run test:e2e`: test the production build on desktop and mobile Chromium (run `npm run build` first). The test runner starts its own preview server.

Deploy `dist/` to a static host configured to fall back to `index.html` for browser routes, including `/compound-interest-calculator`, `/property-growth-calculator`, `/mortgage-repayment-calculator`, and `/tos`.

## Structure

- `src/components/`: calculator pages and shared inputs, charts, tables, and layout.
- `src/scripts/compoundInterest.js`: investment calculations and output formatting.
- `src/scripts/propertyCalculations.js`: mortgage schedules, property projections, and output formatting.
- `src/data/`: existing default results, FAQ content, terms, and planning notes.
- `tests/`: calculation regressions and Playwright interaction tests.

## Dependency maintenance

Direct dependencies were updated to current stable npm releases on 15 November 2026. Vite 8 uses the Tailwind 4 Vite plugin; the old PostCSS/Autoprefixer setup was removed. The existing Tailwind theme and visual styles are retained through the compatibility config and renamed utilities. Tailwind 4 requires modern browsers (Safari 16.4+, Chrome 111+, Firefox 128+).

ESLint 10 uses `@eslint-react/eslint-plugin`, replacing `eslint-plugin-react`, whose peer requirements exclude ESLint 10. React Hooks and Fast Refresh checks remain enabled. A scoped override updates `@typescript-eslint/typescript-estree`'s `minimatch` dependency to patched 11.0.8 or later (GHSA-g3hv-75wg-m249); remove it once upstream adopts the fixed version. Commit `package-lock.json` with dependency changes and verify with a clean `npm ci`.

## Calculation behavior

Default investment and mortgage results are covered by regression tests. Deposits at a compounding boundary are applied before interest. Different frequencies use evenly spaced periods within a year rather than actual calendar dates. Mortgage offset contributions are spread proportionally across repayment periods. Submitting a new mortgage/property scenario resets the repayment slider to that scenario's minimum, preventing a monthly custom payment from being reused as a weekly payment.

The upgrade also fixes zero-interest loans, invalid or fractional terms, property offset argument order, partial-year indexing, mixed compound/deposit period counts, and stale slider values. The tests cover these cases; they are not an exhaustive validation of every financial assumption.

## Recommended next improvements

1. **Define typed calculation contracts.** Replace the nine positional mortgage arguments with a named options object and use TypeScript or checked JSDoc for inputs/results. The offset argument bug demonstrates the value of this change.
2. **Keep one source of default inputs.** `initialData.js` contains over 1,000 lines, mostly hard-coded calculation results. Generate those results from shared defaults, and move historical examples into test fixtures so initial displays cannot drift from the engine.
3. **Separate calculation, formatting, and browser operations.** Extract currency/table formatting and CSV download code from the calculation modules. Consolidate form validation and handle errors next to the relevant fields; optional malformed or extreme numeric inputs need broader coverage.
4. **Document and test the financial model.** Specify nominal versus effective rates, deposit timing, calendar conventions, inflation, and partial-year costs. Property cashflow currently excludes principal repayments, and projections stop at loan payoff; review those semantics before changing formulas or labels.
5. **Load calculator routes on demand.** All routes and Chart.js currently load together, producing a JavaScript bundle above Vite's 500 kB warning threshold. Lazy route imports would reduce the landing page's initial download.
6. **Automate checks and finish accessibility coverage.** Run the existing check/browser commands in CI, add Firefox/WebKit coverage, and audit the advanced-section toggle, chart alternatives, focus handling, and responsive widths.
