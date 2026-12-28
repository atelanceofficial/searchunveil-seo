/**
 * Writes RFC 4180 CSV that spreadsheet applications open safely.
 *
 * Text cells that begin with a formula trigger are prefixed with an apostrophe, following
 * the OWASP guidance on CSV injection: a log of observations someone pasted from the web
 * must never execute as a formula when it is opened in a spreadsheet. Many languages' Excel
 * splits cells at semicolons, inside a quoted cell too, so a formula that calls anything right
 * after a semicolon, tab or line break gets the apostrophe as well.
 */

export type CsvCell = string | number | null;

export interface CsvFormatOptions {
  readonly delimiter?: ',' | ';' | '\t';
  /** Prefix a UTF-8 byte order mark so that Excel detects the encoding. Defaults to true. */
  readonly byteOrderMark?: boolean;
}

/** Text a spreadsheet would run as a formula, made plain text with an apostrophe. */
export function withoutFormulas(text: string): string {
  return text
    .replace(/^(?=[=+\-@\t\r\n＝＋－＠])/u, "'")
    .replace(/([;\t\r\n][ "']*)(?=[=+\-@＝＋－＠][^;\r\n]*[(!|])/gu, "$1'");
}

export function formatCsv(
  rows: readonly (readonly CsvCell[])[],
  options: CsvFormatOptions = {},
): string {
  const delimiter = options.delimiter ?? ',';
  const body = rows
    .map((row) => row.map((cell) => formatCell(cell, delimiter)).join(delimiter))
    .join('\r\n');
  return (options.byteOrderMark ?? true) ? `\uFEFF${body}\r\n` : `${body}\r\n`;
}

function formatCell(cell: CsvCell, delimiter: string): string {
  if (cell === null) return '';
  if (typeof cell === 'number') return Number.isFinite(cell) ? String(cell) : '';
  const guarded = withoutFormulas(cell);
  const needsQuotes =
    guarded.includes(delimiter) ||
    guarded.includes('"') ||
    guarded.includes('\n') ||
    guarded.includes('\r') ||
    guarded !== guarded.trim();
  return needsQuotes ? `"${guarded.replaceAll('"', '""')}"` : guarded;
}
