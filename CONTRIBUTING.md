# Contributing to Investulator

Thank you for helping improve the calculators, documentation, and developer experience. Small, focused contributions are easiest to review.

## Getting started

1. Fork the repository and clone your fork.
2. Use Node.js 24 LTS; with nvm, run `nvm install` followed by `nvm use`.
3. Install dependencies with `npm ci`.
4. Create a branch for your change, for example `git switch -c fix/mortgage-rounding`.
5. Run `npm run dev` and follow the local URL.

For larger features or changes to financial assumptions, open an issue describing the problem and proposed behavior before implementing them.

## Making changes

- Keep calculation engines independent of React, DOM APIs, display formatting, and downloads.
- Write application code in TypeScript (`.ts` for logic, `.tsx` for React components). Keep strict checks passing without `any` or suppressed type errors.
- Update input contracts in `src/types/calculations.ts` when inputs change; result types are inferred from the engines. Keep runtime validation in `src/validation/` aligned with those contracts.
- Use `src/data/defaults.ts` for default inputs; initial results are calculated from them.
- Preserve the existing visual design in maintenance changes. Discuss intentional design changes in the issue or pull request.
- Keep commits focused and include `package-lock.json` when changing dependencies. Never commit generated builds, test reports, credentials, or real financial information.

### Responsive layouts

- Start with an unprefixed layout that works at 320px. Use Tailwind's standard breakpoints; `compact` (30rem) and `wide` (85rem) are the only custom thresholds.
- Reuse `.page-container`, `.calculator-layout`, and the form layout rules in `src/index.css`. Prefer fluid widths with a maximum width over a fixed width for every device size.
- Keep sizing in the layout, not in input props. Input/frequency pairs respond to their form container with CSS; avoid viewport listeners or separate mobile and desktop copies of a control.
- Let grid/flex children shrink with `min-width: 0`. Keep horizontal scrolling inside the table region, and allow labels, validation messages, and long result values to wrap.
- For layout changes, check a narrow phone, a tablet, and a desktop. Keep permanent browser tests focused on user behavior and previously observed regressions.

### Calculation changes

Read [docs/CALCULATIONS.md](docs/CALCULATIONS.md) first. State what changes for a concrete input and why. Add a regression test whose expected answer comes from an independent formula or worked example, rather than copying the implementation into the test.

Include relevant edge cases: zero rates, payoff in a partial year, mixed frequencies, offsets, invalid input, and inflation units. Update the model document when assumptions change. Round for presentation; avoid repeatedly rounding intermediate calculations.

### UI and accessibility changes

Use shared inputs and presentation components where appropriate. Verify labels, keyboard navigation, error messages, collapsed controls, narrow layouts, and chart/table consistency. Add a browser regression test for changed interactions. Automated accessibility checks cover a subset of issues and do not replace manual inspection.

## Before opening a pull request

```sh
npm run format
npm run check
npx playwright install chromium
npm run test:e2e
```

The check command also enforces unit coverage before building the production assets needed by the browser tests. See [docs/TESTING.md](docs/TESTING.md) for the coverage map and failure diagnostics. On Linux, add `--with-deps` to the browser installation command. If a test cannot run locally, explain the environment limitation and inspect the CI result; do not silently remove coverage.

For dependency changes, first run a clean `npm ci`, then the checks above. Review `npm audit` findings and compatibility requirements.

In the pull request, describe:

- The problem and resulting behavior.
- Any changed assumptions or tradeoffs.
- The tests run and their results.
- Screenshots when the visible UI intentionally changes.

Link related issues and keep the description focused on the final change. CI must pass before merging.

## Reporting bugs

Open a [GitHub issue](https://github.com/Sakshamg16/Investment-Calculator/issues) with reproduction steps, browser/version, input values, and expected versus actual results. For numerical issues, show how you derived the expected value. Use made-up financial details and remove personal data from screenshots or CSV files.

## License

By submitting a contribution, you agree that it may be distributed under the repository's [MIT License](LICENSE). Only contribute code and assets you have the right to share, and preserve required third-party notices.
