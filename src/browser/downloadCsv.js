import { serializeCsv } from '../presentation/csv.js';

/** @param {readonly unknown[]} headers @param {readonly (readonly unknown[])[]} rows @param {string} filename */
export function downloadTableAsCSV(headers, rows, filename = 'table_data.csv') {
  const blob = new Blob([serializeCsv(headers, rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Let the browser consume the download URL before releasing it.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
