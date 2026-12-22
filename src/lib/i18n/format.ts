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
// Dates and lists keep the device's region where the device speaks the
// app's language: a day is "15 Dec" on a phone set to British English and
// "Dec 15" on an American one, as `Intl` writes it with no language named.
// Numbers take the language alone, whose decimal mark the messages around
// them are written with.
//
// A message does not format the numbers it is given (copy.ts fills a
// placeholder with plain digits), so a caller that wants a number grouped
// passes `formatNumber(value)` as the placeholder's value.
//
// Moving an existing call here can change what English singers see (on a
// device in another language, its own formatting gives way to English), so
// each call site moves in a change that says so. Nothing here uses
// `Intl.DurationFormat`: it is newer than the oldest iOS the app runs on.
// Time left in words is a plural message, not a format.
//
// The web build keeps this file in a chunk of its own (`language-format` in
// vite.config.ts), so a page that writes no date does not load it.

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
  tag: string,
  options: object,
  build: () => T,
): T {
  const key = `${kind}:${tag}:${JSON.stringify(options)}`
  let found = formatters.get(key) as T | undefined
  if (found === undefined) {
    found = build()
    formatters.set(key, found)
  }
  return found
}

/** The tag the device's own `Intl` writes with, asked once. */
let device: string | undefined

/** The app language's tag, with the device's region where it speaks it. */
function regionTag(): string {
  const language = intlTag(appLocale())
  device ??= new Intl.DateTimeFormat().resolvedOptions().locale
  return device.split('-')[0] === language ? device : language
}

function numberFormatter(options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const tag = intlTag(appLocale())
  return formatter(
    'number',
    tag,
    options,
    () => new Intl.NumberFormat(tag, options),
  )
}

function dateFormatter(
  tag: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  return formatter(
    'date',
    tag,
    options,
    () => new Intl.DateTimeFormat(tag, options),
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
  return dateFormatter(regionTag(), options).format(date)
}

/**
 * A day as a sentence says it, "21 September 2026". English puts the day
 * before the month here on every device: it is how the rooms write one.
 */
export function formatDay(
  date: Date | number,
  options: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  },
): string {
  const tag = intlTag(appLocale()) === 'en' ? 'en-GB' : regionTag()
  return dateFormatter(tag, options).format(date)
}

/** A list in words: "Do, Re, and Mi", or with `type: 'disjunction'`, "or". */
export function formatList(
  items: readonly string[],
  options: Intl.ListFormatOptions = {},
): string {
  const tag = regionTag()
  return formatter(
    'list',
    tag,
    options,
    () => new Intl.ListFormat(tag, options),
  ).format(items)
}
