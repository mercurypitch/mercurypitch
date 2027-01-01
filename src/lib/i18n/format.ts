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
// placeholder with plain digits), so the caller passes a number with a
// decimal, a percentage or a count that can pass 9,999 as text, from here.
//
// WHERE CODE ROUNDS A NUMBER, THE ROUNDING STAYS THE CODE'S. `formatFixed`,
// `formatPlain` and `formatHundredths` take the digits `toFixed` or `String`
// writes and change only the marks around them: the decimal mark, the
// grouping, the percent sign with the space it asks for. In English each is
// what the code wrote by hand, to the character. Never hand `Intl` a number
// that is still to be rounded in place of one of them: it rounds a half
// another way ("0.3" by `toFixed`, "0.4" by `Intl`, for 0.35), and it groups
// a thousand that English writes plain.
//
// Moving an existing call here can change what English singers see (on a
// device in another language, its own formatting gives way to English), so
// each call site moves in a change that says so. Nothing here uses
// `Intl.DurationFormat`: it is newer than the oldest iOS the app runs on.
// Time left in words is a plural message, not a format.
//
// The web build keeps this file in a chunk of its own (`language-format` in
// vite.config.ts), so a page that writes no date does not load it.

import type { Locale } from './locale'
import { appLocale, intlTag, PSEUDO_LOCALE } from './locale'
import { PSEUDO_AVAILABLE, pseudoNumber } from './pseudo'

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

/**
 * German, French, Italian and Croatian keep four digits together, "1240"
 * beside "12.400" and "12 400", as Spanish does by itself. `Intl` writes
 * "1.240" in German and Croatian, which reads as a little more than one, and
 * "1 000" in French, beside texts that write "1000". In Italian it depends on
 * the device: the newest locale data write "1240", those up to CLDR 45
 * "1.240".
 */
const FOUR_TOGETHER: readonly string[] = ['de', 'fr', 'it', 'hr']

/**
 * Croatian parts its thousands with a space, "12 400": its orthography keeps
 * the full stop that `Intl` writes there for bookkeeping.
 */
const SPACE_BETWEEN_GROUPS: readonly string[] = ['hr']

function numberFormatter(options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const tag = intlTag(appLocale())
  return formatter(
    'number',
    tag,
    options,
    () =>
      new Intl.NumberFormat(
        tag,
        FOUR_TOGETHER.includes(tag)
          ? { useGrouping: 'min2', ...options }
          : options,
      ),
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

/**
 * What `Intl` wrote, in characters the app's fonts have. It groups a French
 * number with a narrow no-break space (U+202F), and puts one before some
 * units and marks. No font of the app has that one, so a phone would draw it
 * from another; the plain no-break space keeps the line whole just as well.
 */
function inOurFonts(written: string): string {
  return written.replaceAll('\u202f', '\u00a0')
}

/** A number, grouped and with the decimal mark of the app language. */
export function formatNumber(
  value: number,
  options: Intl.NumberFormatOptions = {},
): string {
  const format = numberFormatter(options)
  if (PSEUDO_AVAILABLE && appLocale() === PSEUDO_LOCALE) {
    return pseudoNumber(format.formatToParts(value))
  }
  if (!SPACE_BETWEEN_GROUPS.includes(appLocale())) {
    return inOurFonts(format.format(value))
  }
  // The sign between the groups alone: a unit can end in a full stop too.
  return format
    .formatToParts(value)
    .map((part) => (part.type === 'group' ? '\u00a0' : part.value))
    .join('')
}

/** A share of one as a percentage: 0.456 is "46%" in English. */
export function formatPercent(
  value: number,
  options: Intl.NumberFormatOptions = {},
): string {
  return formatNumber(value, { ...options, style: 'percent' })
}

/** A figure as code writes it: digits, and a point before its decimals. */
const FIGURE = /(\d+)(?:\.(\d+))?/gu

/**
 * Every figure of a text that code wrote, in the app language's own marks;
 * in English, the text itself. For a text that is kept and holds its numbers
 * as words ("9.4 ¢"), as it is drawn: what is kept stays as it was written.
 * A clock time, a version and a bar with its beat are no figures, so never
 * hand it one.
 */
export function localizeFigures(text: string): string {
  if (appLocale() === 'en') return text
  const mark = formatNumber(0.5).slice(1, -1)
  return text.replace(FIGURE, (_, whole: string, decimals?: string) => {
    const shown = whole.length > 3 ? formatNumber(Number(whole)) : whole
    return decimals === undefined ? shown : `${shown}${mark}${decimals}`
  })
}

/**
 * A number with `digits` decimals, rounded as `toFixed` rounds it: "0.9" in
 * English and "0,9" in Spanish. For one that can be below zero there is
 * `formatSigned`: a minus stays the hyphen `toFixed` writes here.
 */
export function formatFixed(value: number, digits: number): string {
  return localizeFigures(value.toFixed(digits))
}

/**
 * A number as `String` writes it: a count that can pass 9,999 above all,
 * "10000" in English and "10.000" in Spanish, and one with as many decimals
 * as it has ("0.5", "0,5").
 */
export function formatPlain(value: number): string {
  return localizeFigures(String(value))
}

/**
 * A change or an offset with its sign: "+2", and "−2" with the minus sign,
 * which the app's typeface draws as wide as the plus; the hyphen `toFixed`
 * writes is narrower. The figure is `formatPlain`'s, or with `digits` given
 * `formatFixed`'s; one that rounds to nothing has no sign.
 */
export function formatSigned(value: number, digits?: number): string {
  const size = Math.abs(value)
  const figure =
    digits === undefined ? formatPlain(size) : formatFixed(size, digits)
  if (!/[1-9]/u.test(figure)) return figure
  return `${value < 0 ? '\u2212' : '+'}${figure}`
}

/**
 * The app language's percent sign as it follows a figure, with the space it
 * asks for: "%" in English, a no-break space and "%" in Spanish. For a sign
 * drawn apart from its figure, in a span of its own or as `{score}%` in a
 * page's markup; `formatHundredths` writes the two together.
 */
export function percentSign(): string {
  return appLocale() === 'en' ? '%' : formatPercent(0).slice(1)
}

/**
 * A number of hundredths as a percentage: 45 is "45%" in English and "45 %"
 * in Spanish. The figure is `formatPlain`'s, or with `digits` given
 * `formatFixed`'s: 2.4 is "2.4%" and "2,4 %". `formatPercent` takes a share
 * of one, and rounds it itself.
 */
export function formatHundredths(value: number, digits?: number): string {
  const figure =
    digits === undefined ? formatPlain(value) : formatFixed(value, digits)
  return `${figure}${percentSign()}`
}

/**
 * The sign for cents, a hundredth of a semitone each, as it follows a
 * figure: "¢" in English, a no-break space and "¢" in every other language.
 */
export function centSign(): string {
  return appLocale() === 'en' ? '¢' : '\u00a0¢'
}

/**
 * A figure and its unit ("48 kHz", "9,4 s"), with a no-break space between
 * them: a line never ends in the figure and leaves its unit to the next. A
 * figure without one, as a rating is, stays as it is. Italian sets its
 * percent sign against the figure, also where a word follows ("6,2% di
 * deriva").
 */
export function withUnit(figure: string, unit: string): string {
  if (unit === '') return figure
  const against =
    unit.startsWith('%') && appLocale() !== 'en' && percentSign() === '%'
  return `${figure}${against ? '' : '\u00a0'}${unit}`
}

/** What a file's size, or a transfer's speed, is counted in. */
export type SizeUnit = 'B' | 'KB' | 'MB' | 'GB' | 'MB/s'

/**
 * What a language writes in place of the English signs. French counts in
 * octets: "14,3 Mo" is "14.3 MB". Croatian has the small "k" of the
 * international sign: "325 kB".
 */
const SIZE_UNIT: Partial<
  Record<Locale, Readonly<Partial<Record<SizeUnit, string>>>>
> = {
  fr: { B: 'o', KB: 'ko', MB: 'Mo', GB: 'Go', 'MB/s': 'Mo/s' },
  hr: { KB: 'kB' },
}

/** A figure and the size it counts: "14.3 MB", and "14,3 Mo" in French. */
export function withSizeUnit(figure: string, unit: SizeUnit): string {
  return withUnit(figure, SIZE_UNIT[appLocale()]?.[unit] ?? unit)
}

/**
 * The signs German writes these units with. The short forms `Intl` has for
 * it end in a full stop ("12 Sek."), which doubles at a sentence's end.
 */
const GERMAN_SIGN: Partial<Record<FormatUnit, string>> = {
  second: 's',
  minute: 'min',
  hour: 'h',
}

/** The plain space `Intl` leaves between a figure and its unit. */
const BEFORE_UNIT = /(?<=\d) (?=\p{L})/u

/**
 * A count of a unit: "5 min", or "5 minutes" with `unitDisplay: 'long'`,
 * with a no-break space between the two, as in `withUnit`. For a duration
 * inside a sentence, where the unit takes a case, use a plural message
 * instead.
 */
export function formatUnit(
  value: number,
  unit: FormatUnit,
  options: Intl.NumberFormatOptions = {},
): string {
  const sign =
    appLocale() === 'de' && options.unitDisplay === undefined
      ? GERMAN_SIGN[unit]
      : undefined
  if (sign !== undefined) {
    return `${formatNumber(value, options)}\u00a0${sign}`
  }
  return formatNumber(value, { ...options, style: 'unit', unit }).replace(
    BEFORE_UNIT,
    '\u00a0',
  )
}

/**
 * The first of a month, where a language counts that day and no other:
 * "1er janvier" in French and "1º gennaio" in Italian, beside "2 janvier"
 * and "2 gennaio". `Intl` writes "1 janvier" and "1 gennaio".
 */
const FIRST_OF_MONTH: Partial<Record<Locale, string>> = {
  fr: '1er',
  it: '1º',
}

/**
 * A day that ends in a full stop, and the month behind it: "22. September" in
 * German, and Croatian writes one so too. At the end of a line "22." reads as
 * the end of a sentence, so the two stay on one.
 */
const DAY_THEN_MONTH = /(\b\d{1,2}\.) (?=\p{L})/gu

/** A date as the app's language writes it. */
function writtenDate(
  tag: string,
  options: Intl.DateTimeFormatOptions,
  date: Date | number,
): string {
  const format = dateFormatter(tag, options)
  const first = FIRST_OF_MONTH[appLocale()]
  if (first === undefined) {
    return format.format(date).replace(DAY_THEN_MONTH, '$1\u00a0')
  }
  const parts = format.formatToParts(date)
  // Beside a month in words only: "1/2" is a date in figures.
  const inWords = parts.some(
    ({ type, value }) => type === 'month' && /\p{L}/u.test(value),
  )
  return parts
    .map(({ type, value }, at) => {
      if (!inWords) return value
      if (type === 'day' && value === '1') return first
      // A day and its month stay on one line, as printers keep them:
      // "10 août", "10 agosto".
      return value === ' ' && parts[at - 1]?.type === 'day' ? '\u00a0' : value
    })
    .join('')
}

/** A date or a time, in the shape `options` asks for. */
export function formatDate(
  date: Date | number,
  options: Intl.DateTimeFormatOptions = {},
): string {
  return writtenDate(regionTag(), options, date)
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
  return writtenDate(tag, options, date)
}

/** A list in words: "Do, Re, and Mi", or with `type: 'disjunction'`, "or". */
export function formatList(
  items: readonly string[],
  options: Intl.ListFormatOptions = {},
): string {
  return writtenList(regionTag(), options, items)
}

/**
 * A list as a label or a line says it, "Do, Re and Mi". English writes no
 * comma before "and" here on every device; `formatList` does on one set to
 * American English.
 */
export function formatPlainList(items: readonly string[]): string {
  const tag = intlTag(appLocale()) === 'en' ? 'en-GB' : regionTag()
  return writtenList(tag, {}, items)
}

/** A list the way `tag` writes it. */
function writtenList(
  tag: string,
  options: Intl.ListFormatOptions,
  items: readonly string[],
): string {
  return formatter(
    'list',
    tag,
    options,
    () => new Intl.ListFormat(tag, options),
  ).format(items)
}
