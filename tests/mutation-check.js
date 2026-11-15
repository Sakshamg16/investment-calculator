import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

// Targeted mutation checks demonstrate that the assertions detect known classes
// of error. They run in an isolated copy and never modify the working source tree.
const mutations = [
  [
    'compound boundary timing',
    'src/scripts/compoundInterest.js',
    'nextDeposit * compoundPeriodsPerYear <= nextCompound * depositPeriodsPerYear',
    'nextDeposit * compoundPeriodsPerYear < nextCompound * depositPeriodsPerYear',
  ],
  [
    'annual rate conversion',
    'src/scripts/compoundInterest.js',
    'interestRate / 100 / targetPeriods',
    'interestRate / 100',
  ],
  [
    'deposit increase timing',
    'src/scripts/compoundInterest.js',
    'Math.pow(1 + annualDepositIncrease / 100, year - 1)',
    'Math.pow(1 + annualDepositIncrease / 100, year)',
  ],
  [
    'offset interest reduction',
    'src/scripts/mortgage.js',
    'Math.max(0, balance - offset) * rate',
    'Math.max(0, balance) * rate',
  ],
  [
    'final repayment cap',
    'src/scripts/mortgage.js',
    'Math.min(balance, scheduledRepayment - interest)',
    '(scheduledRepayment - interest)',
  ],
  [
    'principal in property cashflow',
    'src/scripts/propertyCalculations.js',
    'annualRent - annualCost - principal',
    'annualRent - annualCost',
  ],
  [
    'one-time acquisition costs',
    'src/scripts/propertyCalculations.js',
    'year === 1 ? acquisitionCosts : 0',
    'year >= 1 ? acquisitionCosts : 0',
  ],
  ['input upper bounds', 'src/validation/calculators.js', 'value > max', 'false'],
  ['CSV quote escaping', 'src/presentation/csv.js', `text.replaceAll('"', '""')`, 'text'],
  [
    'chart cumulative principal',
    'src/presentation/property.js',
    "{ label: 'Principal Paid', data: rows.map((row) => row.totalPrincipalPaid) }",
    "{ label: 'Principal Paid', data: rows.map((row) => row.principalPaid) }",
  ],
];
const root = resolve(import.meta.dirname, '..');
const workspace = mkdtempSync(join(tmpdir(), 'investulator-mutations-'));

function runTests() {
  const files = readdirSync(join(workspace, 'tests'))
    .filter((name) => name.endsWith('.test.js'))
    .map((name) => `tests/${name}`);
  const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...files], {
    cwd: workspace,
    encoding: 'utf8',
    timeout: 30000,
  });
  if (result.error || result.signal)
    throw new Error(`Test process did not finish: ${result.error ?? result.signal}`);
  return result;
}

try {
  cpSync(join(root, 'src'), join(workspace, 'src'), { recursive: true });
  cpSync(join(root, 'tests'), join(workspace, 'tests'), { recursive: true });
  writeFileSync(join(workspace, 'package.json'), '{"type":"module"}\n');
  const baseline = runTests();
  if (baseline.status !== 0)
    throw new Error(
      `Unmodified tests must pass before mutation checks.\n${baseline.stdout}\n${baseline.stderr}`
    );
  for (const [name, file, original, replacement] of mutations) {
    const path = join(workspace, file);
    const source = readFileSync(path, 'utf8');
    if (source.split(original).length !== 2)
      throw new Error(
        `Mutation target changed or is ambiguous: ${name}. Update this check alongside the implementation.`
      );
    try {
      writeFileSync(path, source.replace(original, replacement));
      const syntax = spawnSync(process.execPath, ['--check', path], {
        encoding: 'utf8',
        timeout: 10000,
      });
      if (syntax.status !== 0) throw new Error(`Mutation must remain valid JavaScript: ${name}`);
      const result = runTests();
      if (
        result.status !== 1 ||
        !/# fail [1-9]\d*/.test(result.stdout) ||
        !/ERR_ASSERTION/.test(result.stdout)
      )
        throw new Error(
          `Tests did not detect the intended mutation: ${name}\n${result.stdout}\n${result.stderr}`
        );
      console.log(`Detected: ${name}`);
    } finally {
      writeFileSync(path, source);
    }
  }
  console.log(`All ${mutations.length} targeted mutations were detected.`);
} finally {
  rmSync(workspace, { recursive: true, force: true });
}
