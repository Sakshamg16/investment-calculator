# Calculation model

Investulator is a deterministic scenario calculator, not a lender quote or a forecast. The engines use floating-point numbers internally and round displayed money to cents. They reject malformed inputs, unsupported frequencies, and results above the reliable cent-precision range. Input amounts are limited to $1 trillion, interest rates to 0–100%, and terms to 100 years for savings or 30 years for loans/property.

## Compound interest

- A **Yearly** rate is a nominal annual percentage divided by the number of compounding periods.
- Other quoted rate frequencies are effective periodic rates, converted directly to the selected compounding interval: `(1 + quotedRate)^(quotedPeriods / compoundPeriods) - 1`.
- Deposits and interest use evenly spaced year fractions, not calendar dates. When both occur on the same boundary, the deposit is applied before interest. Deposits between boundaries receive interest at the next compounding event; there is no daily pro-rating within that interval.
- The deposit increase applies at the start of each subsequent year.
- Inflation is 3% annually when enabled at the API level. Every reported balance and annual flow is divided by that year's inflation factor, including principal and deposits. The final total uses the same units as the final row. The current savings form does not expose the inflation option.

## Mortgage

- There are 12 monthly, 26 fortnightly, or 52 weekly repayment periods per year. The annual rate is divided by that count.
- The annuity formula determines the minimum principal-and-interest repayment for the term remaining after any interest-only period. A numerically stable formula also supports extremely small positive rates; a zero rate divides principal evenly across periods.
- During interest-only years, only interest is paid. The displayed minimum is the subsequent principal-and-interest repayment, not an average over the entire loan. Custom principal repayments apply after the interest-only period.
- Offset contributions are spread proportionally across repayment periods and added before interest is assessed. Interest applies to `max(loan balance - offset balance, 0)`; offset funds do not themselves repay principal.
- A custom payment cannot be below the calculated minimum. The last installment is capped at the remaining debt plus interest. `repaymentAmount` is the scheduled payment; `finalRepayment` is the last installment.
- Extra repayment interest savings compare against minimum repayments with the same loan terms and offset settings.
- Offset savings compare the same custom payment with and without the offset. Duration and time saved are rounded to the nearest month and normalized to 0–11 months. `periodsUsed` retains the unrounded repayment-period count.
- There are no lender fees, rate changes, actual-date interest accrual, redraws, or taxes. Switching repayment frequency recalculates the minimum; it does not assume an extra annual payment.

## Property

- Borrowed amount is the difference between price and deposit in cents. A cash purchase skips the interest-only period check. A zero deposit and an entirely cash-funded purchase are supported.
- The selected loan term doubles as the projection horizon. Property appreciation, rent, and ownership costs continue after early loan payoff. Every row represents a full year, even when the loan is repaid midway through that year.
- **Equity** = property value minus remaining debt.
- **Annual cost** = recurring ownership costs plus loan interest, with acquisition costs included in year one. Principal repayments purchase equity and are excluded from economic costs. Cumulative costs use cumulative interest to avoid adding up rounded annual amounts.
- **Average monthly cashflow** divides the selected year’s cashflow by 12. Upfront costs are included in year one and can make its average unusually low.
- **Cashflow** = annual rental income minus annual costs minus principal repayments. Offset-account contributions remain the owner's cash and are not property expenses; a household liquidity budget would need to show those transfers separately.
- **Net profit** = property appreciation plus cumulative rent minus cumulative economic costs. It excludes sale costs and tax. This is not an annualized investment return.
- Rent, maintenance, rates, and other entered expenses remain constant. Appreciation may range from −100% to +100% annually. Owner-occupied properties ignore rent, rentvesting, land tax, and property-management fields; houses ignore strata fees.
- Inflation converts all annual and cumulative monetary outputs to today's dollars at that year's factor. The quoted contractual minimum repayment stays nominal. Deflating a cumulative total at the current year's factor is a display convention, not a discounted cash-flow valuation.

## Verification and limitations

Unit tests cover analytical compound/annuity examples, zero and tiny rates, offsets, interest-only periods, early payoff, mixed frequencies, invalid input, inflation identities, cash purchases, and continuing ownership. Browser tests cover input validation, sliders, charts, navigation, and exports. These checks do not make assumptions such as future appreciation or rental income certain. Model changes should include independent expected results and update this document.
