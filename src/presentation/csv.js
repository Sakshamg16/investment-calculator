/** @param {unknown} value */
function escapeCell(value) {
  let text = value == null ? '' : String(value);
  // Keep user-provided text from becoming a spreadsheet formula when opened.
  if (typeof value === 'string' && /^\s*[=+@-]/.test(text)) text = "'" + text;
  return /[,"\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** @param {readonly unknown[]} headers @param {readonly (readonly unknown[])[]} rows */
export function serializeCsv(headers, rows) {
  return [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\r\n');
}
