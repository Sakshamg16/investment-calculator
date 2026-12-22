# Investulator

I built Investulator because I couldn’t decide whether to put my savings into ETFs or buy a property. If I invested a little every month, how much could it grow? If I bought a place instead, how much of the mortgage would the rent cover, and how much would I need to pay out of pocket?

I was learning React for the first time, so I turned those questions into a project. I built three calculators to see how changing one assumption at a time affected the numbers. I’ve shared the code so you can check the maths, run your own scenarios and adapt it for yourself.

**[Try Investulator](https://investulator.com)** · [Report an issue](https://github.com/Sakshamg16/investment-calculator/issues/new/choose) · [Read the calculation model](docs/CALCULATIONS.md)

[![CI](https://github.com/Sakshamg16/investment-calculator/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Sakshamg16/investment-calculator/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-13795b)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)](tsconfig.json)

![Investulator’s three calculators](docs/screenshots/home.png)

## What can I explore?

| Calculator                                                                   | Try this                                                                                                                             | Preview                                               |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| [Compound interest](https://investulator.com/compound-interest-calculator)   | Change monthly deposits or the assumed return. See how much of your balance comes from contributions and how much comes from growth. | [Screenshot](docs/screenshots/compound-interest.png)  |
| [Mortgage repayment](https://investulator.com/mortgage-repayment-calculator) | Adjust your repayment or offset balance. Compare interest paid and the time it takes to pay off the loan.                            | [Screenshot](docs/screenshots/mortgage-repayment.png) |
| [Property growth](https://investulator.com/property-growth-calculator)       | Enter a purchase price, rent and costs. Explore cashflow, equity and estimated profit over time.                                     | [Screenshot](docs/screenshots/property-growth.png)    |

Each calculator models its own scenario. To explore ETFs, use compound interest with an assumed return. There is no market data feed or automatic ETF-versus-property comparison. Projections assume constant rates and exclude factors such as income tax, selling costs and vacancies. These are illustrative estimates. They don’t predict returns or provide financial advice.

## Try a comparison

1. Open **Mortgage repayment** and select **Calculate** with the example loan.
2. Select **Save baseline** to keep the calculated scenario.
3. Move the monthly repayment slider up. Watch the interest and payoff time change in **Compare scenarios**.
4. Check the yearly table or download it as a CSV. Use **Replace baseline** or **Delete baseline** when you’re done.

After editing any form, select **Calculate** to apply the new inputs. The sliders update the displayed scenario immediately. The property calculator’s **Advanced Details** includes purchase costs, ongoing expenses and offset settings.

Calculations run in your browser. This build uses no tracking scripts and requires no account or API keys. Saving a baseline stores the applied inputs on this browser, one per calculator. Those inputs survive a reload, while the editable form resets. Delete saved baselines on shared devices. Use one currency throughout, as the app does no currency conversion.

## Run locally

Install Node.js 24 and npm. The exact tested version is in [`.nvmrc`](.nvmrc). If you use nvm, run `nvm install` and `nvm use` in the project directory before installing dependencies.

```sh
git clone https://github.com/Sakshamg16/investment-calculator.git
cd investment-calculator
npm ci
npm run dev
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173). No server setup or environment file is required.

## Check the code

```sh
npm run check
npx playwright install chromium
npm run test:e2e
```

`npm run check` checks formatting, lint, unit coverage and TypeScript, then builds the site. The browser tests use the build and start a local preview. For a quick check of the calculations, run `npm test`. See [testing and troubleshooting](docs/TESTING.md) for Linux setup, coverage and individual commands.

The app uses React, TypeScript, Vite, Tailwind CSS and Chart.js. The [calculation engines](src/scripts/) are separate from [input validation](src/validation/), [display and CSV formatting](src/presentation/) and [React components](src/components/). The [model guide](docs/CALCULATIONS.md) explains timing, rounding and assumptions.

## Host your own copy

Run `npm run build` and publish the contents of `dist/` at the domain root. Serve `index.html` for direct visits to the three calculator routes and `/tos`. Use `npm run preview` for a local check. The [security and hosting notes](docs/SECURITY.md) cover headers and caching, including S3 and CloudFront. GitHub Actions runs checks only. Deployment is manual.

## Issues and maintenance

I maintain Investulator myself. **Please [open an issue](https://github.com/Sakshamg16/investment-calculator/issues/new/choose) for bugs, calculation questions or feature ideas.** I review the reports and write the patches. I’m not accepting external pull requests.

Use fictional figures in reports. Include the steps, what happened and how you worked out the expected result. See the [reporting guide](CONTRIBUTING.md) for an example. For a possible security issue, follow the [private reporting instructions](docs/SECURITY.md).

I’m interested in exploring a shared monthly budget for comparing ETFs with property and a way to model vacancies and changing ownership costs. These are ideas, with no release dates attached.

## License

The source code and current calculator icons are available under the [MIT license](LICENSE). You can fork and adapt the project under those terms. Roboto Mono uses the [SIL Open Font License](public/roboto-mono-license.txt). Each production build includes the project license, the font license and the bundled dependency notices.
