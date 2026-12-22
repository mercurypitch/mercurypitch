// ============================================================
// A drill's reading, as a screen draws it
// ============================================================
//
// `formatThresholdReading` (lib/ear/drills.ts) has the one rounding every
// place shares, in the marks code writes, "9.4": what a day's moves keep in
// storage, and what the shots and the lessons read outside the app. A screen
// draws it from here, in the app language's marks: "9,4" in Spanish.

import { formatThresholdReading } from '@/lib/ear/drills'
import { localizeFigures } from '@/lib/i18n/format'

/** A threshold reading without its unit. Read it where it is drawn. */
export function readingText(drillId: string, value: number): string {
  return localizeFigures(formatThresholdReading(drillId, value))
}
