function escapeCell(value: unknown) {
  let text = value == null ? '' : String(value);
  // Some spreadsheets strip leading controls or recognize full-width operators.
  // Treat those strings as text too, while preserving actual numeric cells.
  if (typeof value === 'string' && /^(?:[\s\p{Cc}]*[=+@＝＋－＠-]|[\t\r\n])/u.test(text)) {
    text = "'" + text;
  }
  return /[,"\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function serializeCsv(headers: readonly unknown[], rows: readonly (readonly unknown[])[]) {
  return [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\r\n');
}
