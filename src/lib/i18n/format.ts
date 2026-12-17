// ============================================================
// Formatting: numbers, dates, units and lists in the app language
// ============================================================
//
// One place that asks `Intl` to format, always in the language the app is
// showing rather than the device's: a Spanish phone showing the app in
// English gets "Dec 15", not "15 dic" inside an English sentence. Each
// function reads `appLocale()`, so a caller inside a memo or JSX follows a
// language change.
//
// A message does not format the numbers it is given (copy.ts fills a
// placeholder with plain digits), so a caller that wants a number grouped
// passes `formatNumber(value)` as the placeholder's value.
//
// Moving an existing call here can change what English singers see (the
// device's own formatting gives way to the app language's), so each call
// site moves in a change that says so. Nothing here uses
// `Intl.DurationFormat`: it is newer than the oldest iOS the app runs on.
// Time left in words is a plural message, not a format.

import { appLocale, intlTag } from './locale'

/** The units `formatUnit` writes. Each is one `Intl` knows on every device. */
export type FormatUnit = 'second' | 'minute' | 'hour' | 'day' | 'week'

/**
 * Formatters are costly to build and are asked for the same few shapes over
 * and over, so each shape is built once per language.
 */
const formatters = new Map<string, unknown>()

function formatter<T>(
  kind: string,
  options: object,
  build: (tag: string) => T,
): T {
  const tag = intlTag(appLocale())
  const key = `${kind}:${tag}:${JSON.stringify(options)}`
  let found = formatters.get(key) as T | undefined
  if (found === undefined) {
    found = build(tag)
    formatters.set(key, found)
  }
  return found
}

function numberFormatter(options: Intl.NumberFormatOptions): Intl.NumberFormat {
  return formatter(
    'number',
    options,
    (tag) => new Intl.NumberFormat(tag, options),
  )
}

/** A number, grouped and with the decimal mark of the app language. */
export function formatNumber(
  value: number,
  options: Intl.NumberFormatOptions = {},
): string {
  return numberFormatter(options).format(value)
}

/** A share of one as a percentage: 0.456 is "46%" in English. */
export function formatPercent(
  value: number,
  options: Intl.NumberFormatOptions = {},
): string {
  return numberFormatter({ ...options, style: 'percent' }).format(value)
}

/**
 * A count of a unit: "5 min", or "5 minutes" with `unitDisplay: 'long'`.
 * For a duration inside a sentence, where the unit takes a case, use a
 * plural message instead.
 */
export function formatUnit(
  value: number,
  unit: FormatUnit,
  options: Intl.NumberFormatOptions = {},
): string {
  return numberFormatter({ ...options, style: 'unit', unit }).format(value)
}

/** A date or a time, in the shape `options` asks for. */
export function formatDate(
  date: Date | number,
  options: Intl.DateTimeFormatOptions = {},
): string {
  return formatter(
    'date',
    options,
    (tag) => new Intl.DateTimeFormat(tag, options),
  ).format(date)
}

/** A list in words: "Do, Re, and Mi", or with `type: 'disjunction'`, "or". */
export function formatList(
  items: readonly string[],
  options: Intl.ListFormatOptions = {},
): string {
  return formatter(
    'list',
    options,
    (tag) => new Intl.ListFormat(tag, options),
  ).format(items)
}
