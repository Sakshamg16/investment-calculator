# Testing Investulator

Keep numerical tests thorough and browser checks small. Most of the app's risk is in its financial calculations, so the fast unit suite does the detailed work. Browser smoke tests verify that the main user flows remain connected and usable.

## Running checks

Use the Node version in `.nvmrc`, then run:

```sh
npm ci
npx playwright install chromium
npm run check
npm run test:e2e
```

On Linux, use `npx playwright install --with-deps chromium`. The check command runs formatting, lint, type checks, unit coverage, and a production build. Browser tests start a fresh preview server on port 4173. If that port is busy, set `PREVIEW_PORT` to a free port before running the tests.

Useful focused commands:

```sh
npm test
npm run test:coverage
node --test --test-name-pattern="hand-worked" tests/financial-model.test.js
npm run test:e2e -- --project=desktop
```

Build first with `npm run build` when running browser tests independently.

## What is covered

| Area                       | Checks                                                                                                                                                                                        |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Compound interest          | All rate/compounding and deposit/compounding combinations; independently valued deposits; escalation and boundary timing; zero rates; inflation.                                              |
| Mortgages                  | Closed-form payments and balances; repayment frequencies; interest-only periods; offsets; final payments; early payoff; conservation of principal.                                            |
| Property                   | Every expense category and frequency; one-time acquisition costs; cashflow versus economic costs; cash purchases; appreciation and depreciation; inflation; continued ownership after payoff. |
| Validation                 | Numeric fields and supported choices; boundaries; malformed, missing, and non-finite input; fractional terms; related-field constraints; ignored expenses; input immutability.                |
| Presentation and utilities | Table columns and chart series; currency precision; CSV quoting and formula-text handling; download bytes, filenames, and cleanup; favicons.                                                  |
| Browser smoke tests        | Navigation, recalculation, validation recovery, repayment/timeframe controls, advanced property fields, CSV download, keyboard entry, and basic accessibility on each route.                  |

The unit tests are in `tests/*.test.js` and import the TypeScript modules directly using Node 24's built-in type stripping; no test transpiler is needed. Tests stay in JavaScript so invalid-input cases can exercise runtime validation. `npm run typecheck` checks all application `.ts` and `.tsx` files, and the production build also requires it to pass. The browser tests are in `tests/e2e/` and run in desktop and mobile Chromium. They intentionally avoid exhaustive browser/viewport combinations, artificial network failures, and detailed visual snapshots.

## Coverage and assertions

`npm run test:coverage` measures `src/scripts/`, `src/validation/`, `src/presentation/`, and `src/browser/`. The aggregate minimums are 95% lines, 90% branches, and 100% functions; the current suite exercises 100% of all three in these modules.

This is not a whole-app coverage score. React components and hooks are checked through the small browser suite. Execution coverage also does not prove correctness: expected financial answers should come from independent formulas, worked examples, or invariants, not another production function. Allow a cent for rounded money, and explain larger tolerances when combining rounded values.

## CI and debugging

CI runs the same commands after a clean install. The workflow runs on pushes to main and pull requests from maintainers or automation. It does not deploy the app. Browser tests use local assets and fail on unexpected browser errors. A focused responsive check verifies that resizing preserves input focus and caret position, and that narrow layouts contain large results, validation messages, and scrollable tables. A compact security check verifies the production policy, response headers, absence of inline scripts and third-party requests, and removal of footer feedback text. CI also rejects high or critical dependency advisories. A single retry helps diagnose failures; a retry-only pass still fails CI so flaky tests remain visible.

Failures retain screenshots and traces in `test-results/`, and CI uploads them with its HTML report. Inspect a trace with:

```sh
npx playwright show-trace test-results/<failed-test>/trace.zip
```

Add a focused regression for a meaningful bug. Prefer labels, roles, and user-visible results; avoid private chart internals, broad snapshots, or a separate test for every visual detail. Keep UI tests proportional to the size of the app.

## Limits

The accessibility checks cover selected WCAG A rules and keyboard interactions, not a full AA or screen-reader audit. Mobile Chromium emulation is not a real-device test. Firefox, WebKit, visual design review, and production routing are outside the routine smoke suite. Financial tests verify the documented model, not future returns, lender-specific daily accrual, or tax rules. Update [CALCULATIONS.md](CALCULATIONS.md) when model assumptions change.
