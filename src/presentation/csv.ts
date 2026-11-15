function escapeCell(value: unknown) {
  let text = value == null ? '' : String(value);
  // Keep user-provided text from becoming a spreadsheet formula when opened.
  if (typeof value === 'string' && /^\s*[=+@-]/.test(text)) text = "'" + text;
  return /[,"\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function serializeCsv(headers: readonly unknown[], rows: readonly (readonly unknown[])[]) {
  return [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\r\n');
}
