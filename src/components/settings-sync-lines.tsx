// ============================================================
// Settings, Sync: the sizes and the counts in its lines
// ============================================================

import type { JSX } from 'solid-js'
import { formatFixed, formatPlain, withSizeUnit } from '@/lib/i18n/format'
import { appLocale } from '@/lib/i18n/locale'
import { slots, withSlots } from '@/lib/i18n/rich-text'

/** English keeps the plain space this page has always had before the unit.
 *  Every other language has its own sign and a space that does not break. */
function sized(figure: string, unit: 'MB' | 'GB'): string {
  return appLocale() === 'en' ? `${figure} ${unit}` : withSizeUnit(figure, unit)
}

/** A size in megabytes, or in gigabytes from the first one on: "9.4 MB". */
export function megabytes(bytes: number): string {
  const mb = bytes / (1024 * 1024)
  if (mb >= 1024) return sized(formatFixed(mb / 1024, 2), 'GB')
  return sized(
    mb >= 10 ? formatPlain(Math.round(mb)) : formatFixed(mb, 1),
    'MB',
  )
}

/** A line about `n` of something with the count in bold: "3 songs in Drive". */
export function countInBold(
  line: (n: number, values: Readonly<Record<'n', string>>) => string,
  n: number,
): JSX.Element {
  return withSlots(line(n, slots('n')), { n: () => <strong>{n}</strong> })
}
