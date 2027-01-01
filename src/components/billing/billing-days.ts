// ============================================================
// The days Settings › Credits names, as its page writes them
// ============================================================
//
// When a pack was bought and until when it can be canceled, when a code was
// claimed, and the last day of a supporter. A page in English writes a day as
// the visitor's own browser does, "23 October 2026" or "October 23, 2026";
// one in another language writes it as that language does.

import { formatDay } from '@/lib/i18n/format'
import { appLocale } from '@/lib/i18n/locale'

function written(day: Date, options: Intl.DateTimeFormatOptions): string {
  return appLocale() === 'en'
    ? day.toLocaleDateString(undefined, options)
    : formatDay(day, options)
}

/** "3 November 2026", for an ISO time or a YYYY-MM-DD day. */
export function longDay(value: string): string {
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00Z` : value
  return written(new Date(iso), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

/** "9 Oct", or "9 Oct 2025" for a day of another year than now. */
export function shortDay(day: Date, now: Date = new Date()): string {
  return written(day, {
    day: 'numeric',
    month: 'short',
    ...(day.getFullYear() !== now.getFullYear()
      ? { year: 'numeric' }
      : undefined),
  })
}

/** The last day of a supporter grant, or nothing for one without an end. The
 *  year is there whenever it is not this one: a bare "23 Jul" on a grant that
 *  runs into next year reads as if it had ended. */
export function formatSupporterExpiry(
  iso: string | null,
  now: Date = new Date(),
): string {
  if (iso == null || iso === '') return ''
  const ms = Date.parse(iso)
  return Number.isFinite(ms) ? shortDay(new Date(ms), now) : ''
}

/**
 * A day that a sentence ends in: "until 23 October 2026." Some browsers write
 * a day with a stop of its own, "23. listopada 2026.", and a page in English
 * has drawn the sentence's stop behind it, too, since these lines were
 * written. A message leaves its stop out behind a value that ends in one
 * (copy.ts `fill`), so here the value brings both. In a language that writes
 * its days so, one is right.
 */
export function dayThatEnds(day: string): string {
  return appLocale() === 'en' && day.endsWith('.') ? `${day}.` : day
}
