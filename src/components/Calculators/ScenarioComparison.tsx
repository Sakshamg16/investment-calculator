import { useId } from 'react';
import { formatCurrency } from '../../presentation/currency.ts';
import { formatCurrencyChange } from '../../presentation/scenarios.ts';

export interface ComparisonRow {
  label: string;
  baseline: number;
  current: number;
  format?: (value: number) => string;
  formatChange?: (value: number) => string;
}

interface ScenarioComparisonProps {
  onSave: () => void;
  onDelete: () => void;
  status: string;
  comparison?: { description: string; rows: ComparisonRow[] };
}

const buttonStyle =
  'self-start rounded-md border border-[#451e70] px-3 py-2 text-sm font-semibold transition-colors';

export default function ScenarioComparison({
  onSave,
  onDelete,
  status,
  comparison,
}: ScenarioComparisonProps) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="min-w-0 rounded-xl border border-[#d0b3e1] bg-[#f9fafb] p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 id={titleId} className="text-xl font-bold text-[#451e70]">
          Compare scenarios
        </h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={`${buttonStyle} bg-[#451e70] text-white hover:bg-[#5e308b]`}
            onClick={onSave}
          >
            {comparison ? 'Replace baseline' : 'Save baseline'}
          </button>
          {comparison && (
            <button
              type="button"
              className={`${buttonStyle} text-[#451e70] hover:bg-[#eee5f5]`}
              onClick={onDelete}
            >
              Delete baseline
            </button>
          )}
        </div>
      </div>
      <p className="mt-2 text-sm text-gray-700">
        {comparison?.description ??
          'Save the scenario shown here, then change the inputs and calculate again to compare. Your baseline is stored in this browser.'}
      </p>
      {comparison && comparison.rows.length > 0 && (
        <table className="mt-4 w-full table-fixed text-left text-sm wrap-anywhere">
          <thead className="border-b border-[#d0b3e1] text-[#451e70]">
            <tr>
              <th scope="col" className="w-[28%] py-2 pr-2 font-semibold">
                Result
              </th>
              <th scope="col" className="px-1 py-2 text-right font-semibold">
                Baseline
              </th>
              <th scope="col" className="px-1 py-2 text-right font-semibold">
                Current
              </th>
              <th scope="col" className="py-2 pl-1 text-right font-semibold">
                Change
              </th>
            </tr>
          </thead>
          <tbody>
            {comparison.rows.map(
              ({
                label,
                baseline,
                current,
                format = formatCurrency,
                formatChange = formatCurrencyChange,
              }) => (
                <tr key={label} className="border-b border-gray-200 last:border-0">
                  <th scope="row" className="py-2 pr-2 align-top font-medium">
                    {label}
                  </th>
                  <td className="px-1 py-2 text-right align-top tabular-nums">
                    {format(baseline)}
                  </td>
                  <td className="px-1 py-2 text-right align-top tabular-nums">{format(current)}</td>
                  <td className="py-2 pl-1 text-right align-top font-semibold tabular-nums">
                    {formatChange(current - baseline)}
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      )}
      {comparison && comparison.rows.length > 0 && (
        <p className="mt-2 text-xs text-gray-600">Change is current minus baseline.</p>
      )}
      <p role="status" className={status ? 'mt-2 text-sm text-gray-700' : 'sr-only'}>
        {status}
      </p>
    </section>
  );
}
