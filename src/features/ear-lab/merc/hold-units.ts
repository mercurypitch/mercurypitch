/**
 * A line as Merc's bubble draws it, a number and its unit on one row. On a
 * small phone "250" stood at the end of a row, and "Hz" began the next.
 */
export function holdUnits(line: string): string {
  return line.replace(/(\d) (?=(?:k?Hz|dB|ms)\b)/gu, '$1\u00a0')
}
