# Testing Investulator

The suite combines independently calculated financial examples, input-contract tests, presentation tests, targeted mutation checks, and browser tests against the production build. It uses Node's built-in test runner and Playwright; no application backend or credentials are needed.

## Run the suite

Use the Node version in `.nvmrc` and install the locked dependencies:

```sh
npm ci
npx playwright install chromium firefox webkit
npm run check
npm run test:e2e
```

On Linux, add `--with-deps` to the Playwright installation command. `check` runs formatting, lint, type checks, unit coverage, mutation checks, and the production build. Browser tests start a preview server on port 4173.

For a focused development cycle:

```sh
npm test
npm run test:coverage
npm run test:mutations
npm run build
npm run test:e2e -- --project=desktop
npm run test:e2e -- tests/e2e/results-and-exports.spec.js --project=desktop
```

You can run a single unit test by name:

```sh
node --test --test-name-pattern="hand-worked" tests/financial-model.test.js
```

## Coverage map

| Area                          | Main checks                                                                                                                                                                                                   | Location                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Compound interest             | All 25 rate/compounding pairs; all 25 deposit/compounding pairs; separately valued cashflows; deposit escalation and boundary timing; zero rates and inflation                                                | `tests/financial-model.test.js`, `tests/calculations.test.js`            |
| Mortgages                     | Closed-form annuity payments and yearly balances; repayment frequencies and terms; all interest-only durations; offset-frequency equivalence; final installment caps; early payoff; conservation of principal | `tests/financial-model.test.js`, `tests/calculations.test.js`            |
| Property                      | Every cost category and frequency; acquisition costs only in year one; cashflow versus economic costs; cash purchases; negative appreciation; inflation; costs and value after payoff                         | `tests/financial-model.test.js`, `tests/calculations.test.js`            |
| Input contracts               | Every numeric field and enum; inclusive bounds; missing/malformed/non-finite values; fractional terms; cross-field constraints; irrelevant costs; caller input immutability                                   | `tests/validation.test.js`                                               |
| Tables, charts, currency, CSV | Exact column/series mapping; annual versus cumulative values; empty results; currency precision; quoted/Unicode/null cells; formula-text neutralization                                                       | `tests/presentation-contracts.test.js`, `tests/presentation.test.js`     |
| Browser utilities             | Download bytes, MIME type, filename, anchor cleanup, delayed URL revocation, and favicon reuse/creation                                                                                                       | `tests/browser-utilities.test.js`                                        |
| Calculator interactions       | Exact worked examples through the UI and entire CSV files; validation recovery; preserved results on overflow; offsets; sliders; advanced fields; conditional charts; responsive form state                   | `tests/e2e/calculators.spec.js`, `tests/e2e/results-and-exports.spec.js` |
| Navigation and resilience     | Direct routes, reloads, history, titles, favicons, FAQ anchors, every FAQ, terms, lazy loading, failed chunk recovery, unknown routes                                                                         | `tests/e2e/navigation.spec.js`, `tests/e2e/calculators.spec.js`          |
| Accessibility and layout      | WCAG A checks on every route and expanded/error states; accessible names and descriptions; unique IDs; keyboard controls; scrollable tables; chart alternatives; viewport widths 360–1440px                   | `tests/e2e/accessibility.spec.js`, `tests/e2e/navigation.spec.js`        |

## What the coverage numbers mean

`npm run test:coverage` measures JavaScript in `src/scripts/`, `src/validation/`, `src/presentation/`, and `src/browser/`. Its aggregate gates are 95% lines, 90% branches, and 100% functions. The expanded suite currently exercises 100% of all three metrics in those modules.

These numbers do **not** represent 100% coverage of the React application. JSX components and hooks are exercised through browser interactions. Static content is checked through its rendered routes. V8 coverage reports execution, not whether every behavior or possible input has been verified; independent numerical assertions and mutation checks provide additional evidence.

## Targeted mutation checks

`npm run test:mutations` first verifies the unit suite in a temporary copy, then introduces ten deliberate errors one at a time. Examples include moving deposits after interest, removing the offset deduction, repeating acquisition costs, omitting principal from cashflow, and breaking CSV quote escaping. Each modified version must fail an assertion. The working source is never modified, and the temporary copy is removed afterward.

This is a curated regression-sensitivity check, not an exhaustive mutation score. If a refactor changes a mutation target, update the target while preserving the intended fault; the command fails rather than silently skipping an unmatched target.

## Browser coverage and failure diagnostics

The same scenarios run in desktop Chromium, Firefox, WebKit, and a mobile Chromium viewport. Layout checks also resize pages through the supported phone, tablet, and desktop breakpoints. Mobile emulation is not testing on a physical phone or native Safari.

Shared fixtures stub only Google Analytics and Google Fonts. Unexpected console errors and page exceptions fail tests. The deliberate route-load failure test allows only the expected network/module errors and verifies that the reload action restores the calculator.

Failed tests retain screenshots and Playwright traces in `test-results/`. Open a trace with:

```sh
npx playwright show-trace test-results/<failed-test>/trace.zip
```

CI also uploads the HTML report and traces on failure. It retries a browser test once for diagnosis but still fails if a test passes only on retry. Do not hide a failure by increasing timeouts or adding unconditional sleeps; inspect the trace and determine whether the failure is in the app, test, or environment.

Some local browser installations can fail before an application page opens. Report that separately from an application failure and run the full matrix in CI. The repository's Linux workflow installs the required browsers and system dependencies.

## Adding useful tests

- For a calculation change, derive expected values independently from a formula or a worked cashflow example. Do not call another production function to manufacture the expected answer.
- Cover relevant edge cases and invariants, including conservation of principal, nonnegative remaining debt, and consistent inflation units. Money assertions normally allow a cent of rounding error; combined rounded values may need a documented extra cent.
- For a UI change, assert the user's result or interaction through labels and roles. Use stable data relationships instead of snapshots of implementation details or private Chart.js internals.
- Keep tests deterministic, isolated, and offline with respect to third-party services. Each browser test starts with its own context; no scenario should depend on an earlier test.
- Update this document and the [calculation model](CALCULATIONS.md) when behavior or assumptions change.

## Limits

Automated accessibility checks currently cover selected WCAG 2 A and 2.1 A rules, plus explicit keyboard checks. They do not establish full AA compliance, color-contrast compliance, or screen-reader usability. The suite also does not validate actual future investment returns, lender-specific daily accrual, tax rules, hosted analytics, real-device rendering, or production hosting configuration. Visual redesigns still need human review; the current checks focus on behavior, data, and layout containment.
