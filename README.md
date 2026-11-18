# Investulator

Explore how savings, mortgage repayments, and property ownership could change over time. Investulator is an MIT-licensed React application with interactive charts, annual breakdowns, and CSV exports.

Calculations run in your browser. No account, application server, database, or API key is required.

## Calculators

| Calculator         | What you can explore                                                                                        |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| Compound interest  | Initial savings, recurring deposits, deposit increases, and different interest and compounding frequencies. |
| Mortgage repayment | Repayment schedules, extra repayments, offset balances and contributions, and interest-only periods.        |
| Property growth    | Property value, equity, rental income, ownership costs, cashflow, and inflation-adjusted results.           |

Results are estimates based on the assumptions you enter, not forecasts or financial advice. Read the [calculation model](docs/CALCULATIONS.md) for formulas, timing conventions, limits, and exclusions.

## Quick start

Install [Node.js](https://nodejs.org/) 24 LTS and npm. The tested Node version is recorded in [`.nvmrc`](.nvmrc).

```sh
git clone https://github.com/Sakshamg16/Investment-Calculator.git investulator
cd investulator
npm ci
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

If you use [nvm](https://github.com/nvm-sh/nvm), run `nvm install` and `nvm use` inside the repository before `npm ci`. No `.env` file is needed. The repository root contains `package.json` and `src/`; there are no intermediate project directories.

## Using the app

1. Choose a calculator from the home page.
2. Enter your scenario, checking the units and frequencies beside each field. Optional blank amounts are treated as zero; invalid entries display an error and prevent calculation.
3. Select **Calculate** to update the results. Property acquisition costs, ongoing expenses, and offset settings are under **Advanced Details**.
4. Explore the available repayment and timeframe sliders, then inspect the charts and annual table. A new mortgage or property calculation resets the repayment slider to that scenario's minimum.
5. Select **Save baseline**, then run a different scenario to compare the results. Use **Replace baseline** or **Delete baseline** to manage the saved comparison.
6. Use the table's CSV download to inspect results in a spreadsheet.

One baseline per calculator is saved in this browser and survives a reload. Your current inputs reset when you reopen a calculator. Savings and property comparisons use a year available in both scenarios. Amounts use a dollar symbol; the app does not convert currencies. Keep all amounts in one currency.

## Development

The app uses TypeScript, React, React Router, Vite, Tailwind CSS, and Chart.js. Strict type checking covers all application code, including components, forms, calculation engines, and browser utilities. Shared input types and inferred result types keep the UI aligned with the engines; runtime validation still checks user input.

| Command                 | Purpose                                                                             |
| ----------------------- | ----------------------------------------------------------------------------------- |
| `npm run dev`           | Start the development server with live updates.                                     |
| `npm run check`         | Check formatting, lint, types, unit coverage, and build.                            |
| `npm run format`        | Apply the shared Prettier style.                                                    |
| `npm run format:check`  | Check formatting without editing files.                                             |
| `npm run lint`          | Run ESLint with zero warnings allowed.                                              |
| `npm run typecheck`     | Check all application TypeScript and React components.                              |
| `npm run test:coverage` | Run unit tests with coverage thresholds for the calculation and supporting modules. |
| `npm test`              | Run calculation and presentation regression tests.                                  |
| `npm run build`         | Type-check and build the production app into `dist/`.                               |
| `npm run preview`       | Preview an existing production build locally.                                       |
| `npm run test:e2e`      | Run browser interaction and accessibility checks against the production build.      |

See the [testing guide](docs/TESTING.md) for the coverage map, numerical checks, debugging, and limits.

### Browser tests

Install Playwright's browsers once, then build and test:

```sh
npx playwright install chromium
npm run build
npm run test:e2e
```

On Linux, use `npx playwright install --with-deps chromium` to also install system dependencies. Tests start their own preview server on port 4173. They cover desktop Chromium and a mobile Chromium viewport; the mobile project is not a real-device Safari test.

Run a single project while developing:

```sh
npm run test:e2e -- --project=desktop
```

Browser tests stub the Google Analytics loader to keep test traffic out of reports. App code, styles, and fonts are served locally. Accessibility checks cover selected WCAG A rules and keyboard interactions; they are not a complete accessibility audit. Failures retain screenshots and traces in `test-results/`.

[GitHub Actions](.github/workflows/ci.yml) runs `npm ci`, a dependency security audit, the complete check command, and all browser projects on pushes to `main` and pull requests. Failed runs upload browser reports and traces.

### Project layout

```text
src/
  components/     Calculator pages, inputs, charts, tables, and layout
  hooks/          Shared form state and validation integration
  validation/     Runtime input parsing, bounds, and supported options
  scripts/        Pure calculation engines and small app utilities
  types/          Shared calculation input and result contracts
  presentation/   Currency, table, chart-data, and CSV formatting
  browser/        Browser-only operations such as file downloads
  data/           Default inputs, derived initial results, and content
tests/           Unit tests and Playwright browser tests
docs/            Calculation assumptions and conventions
```

Calculator routes load on demand. Each calculator computes its defaults only when opened, using shared inputs and the same engines as its form. The property summary timeframe updates without rebuilding the full projection charts and table; chart data updates display immediately without replaying the opening animation.

## Deploying

```sh
npm ci
npm run build
```

Publish the contents of `dist/` to a static host. Configure the host to serve `index.html` for application routes, including:

- `/compound-interest-calculator`
- `/mortgage-repayment-calculator`
- `/property-growth-calculator`
- `/tos`

The default build assumes the site is served at the domain root. A subdirectory deployment also needs matching Vite base and router configuration. `npm run preview` is for local verification, not a production server.

### Security and privacy

Financial calculations run locally. Choosing **Save baseline** stores the applied inputs in this browser. The existing Google Analytics tag remains in `index.html`; it can collect page/interaction metadata and set analytics cookies. Replace its measurement ID for your own deployment. There is no application storage API or third-party font request. Roboto Mono is bundled locally under its [SIL Open Font License](public/roboto-mono-license.txt).

Production builds include a content security policy and generate `dist/_headers` for Netlify and Cloudflare Pages. Other hosts need equivalent response headers, particularly the framing restrictions that cannot be set through HTML. Hashed assets can be cached for a year; keep `index.html` revalidated so users receive new releases. See [security and deployment notes](docs/SECURITY.md) for the policy, verification, and limits.

## Contributing

Bug reports, documentation improvements, tests, and focused pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md) for setup, validation requirements, and guidance on calculation changes.

Use [GitHub Issues](https://github.com/Sakshamg16/Investment-Calculator/issues) to describe a bug or discuss a feature. For calculation bugs, include the input values, expected result and its derivation, and actual result. Use fictional financial details in public reports.

Commit `package-lock.json` with dependency changes and verify with a clean `npm ci`. TypeScript is currently kept on the compatible 6.x line because the ESLint parser depends on its compiler API. A scoped `minimatch` override addresses a transitive dependency; review it when updating the parser.

## Limitations and possible next steps

The calculators use constant rates and evenly spaced periods, not actual calendar dates or changing market conditions. The property horizon follows the loan term. Taxes, selling costs, vacancy, and automatic expense growth are not modeled. See the [model documentation](docs/CALCULATIONS.md) before interpreting results.

Potential contributions include:

- Compare investing, buying, and renting on the same horizon and monthly budget.
- Low, central, and high assumptions for returns, rates, rent, and vacancy.
- More complete ownership costs and an investment horizon independent of the loan term.
- Share scenarios and work backward from a savings or debt-free target.

These are ideas for discussion, not existing features or a committed release schedule.

## License

Investulator is available under the [MIT License](LICENSE). Third-party dependencies and assets retain their respective licenses.
