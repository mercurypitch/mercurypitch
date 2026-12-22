// ============================================================
// Copy: typed messages that read the app language, English when in doubt
// ============================================================
//
// A surface keeps its English beside itself, in `<surface>.messages.ts`:
//
//   const EN = {
//     holding: 'Holding your rung',
//     upTo: 'On course to move up to {rung}',
//     points: plural({ one: '{n} point', other: '{n} points' }),
//   } as const
//   export type LeagueMessages = typeof EN
//   export const LEAGUE = /* @__PURE__ */ defineCopy('i18n:league', EN)
//
// and reads it as `LEAGUE.holding`, `LEAGUE.upTo({ rung })` and
// `LEAGUE.points(120)`. A translation is one more object of the same shape,
// `{ ... } satisfies Translation<LeagueMessages>`, so a missing key, an extra
// key or a string where a plural belongs fails typecheck.
//
// EVERY READ LOOKS THE LANGUAGE UP AGAIN. A plain message is a getter and the
// rest are functions; each reads `appLocale()` when it runs. So a message
// read in JSX or inside a memo follows a language change, and a plain
// function that builds a line stays a plain function. The one thing that
// breaks this is reading a message at module scope
// (`const ITEMS = [{ label: SHELL.rooms }]`): that runs once, before any
// translation has loaded, and stays in English.
//
// ENGLISH IS THE FALLBACK, KEY BY KEY. A language with no catalog for a
// surface, a catalog without a key, a key whose message is the wrong kind,
// and a key the catalog marks stale (its English changed since) all read in
// English. A missing translation is never a crash.
//
// A NUMBER GOES IN AS PLAIN DIGITS. `{size}` filled with 1234 reads "1234",
// and so does a count's `{n}`, in every language. Nothing is grouped unless
// the caller asks: `LEAGUE.place({ size: formatNumber(1234) })`, or
// `LEAGUE.points(1234, { n: formatNumber(1234) })`, with `formatNumber` from
// format.ts.
//
// AN ID IS ITS OWN BUNDLE MARKER. `defineCopy` takes `i18n:<name>` and
// `registerCatalog` takes `i18n:<name>.<language>`, each spelled in full at
// the call, so the string is in the built JavaScript wherever the messages
// are. A check on the bundle can then say which surfaces a build carries and
// in which languages, and that Cloud's are gone from a build without Cloud.
// An id put together at run time would leave nothing to find.
//
// `/* @__PURE__ */` on each `defineCopy` call lets the bundler drop a
// surface's messages along with the surface.

import { createSignal } from 'solid-js'
import type { Locale, TranslationLocale } from './locale'
import { appLocale, intlTag, PSEUDO_LOCALE } from './locale'
import { PSEUDO_LANGUAGE } from './pseudo'

// ------------------------------------------------------------
// What a message can be
// ------------------------------------------------------------

/**
 * The forms of a counted message, by CLDR plural category. `other` is the
 * one every language has. English uses `one` and `other`; Croatian adds
 * `few`; French counts 0 as `one`.
 */
export type PluralForms = { readonly other: string } & {
  readonly [Category in Exclude<Intl.LDMLPluralRule, 'other'>]?: string
}

export interface PluralMessage<Forms extends PluralForms = PluralForms> {
  readonly kind: 'plural'
  readonly forms: Forms
}

export interface OrdinalMessage<Forms extends PluralForms = PluralForms> {
  readonly kind: 'ordinal'
  readonly forms: Forms
}

export type SelectCases = Readonly<Record<string, string>>

export interface SelectMessage<Cases extends SelectCases = SelectCases> {
  readonly kind: 'select'
  readonly cases: Cases
}

/**
 * Grammar no table covers, written as a function of its own arguments. Each
 * language supplies one with the same signature. Use it rarely.
 */
export type FunctionMessage = (...args: never[]) => string

export type Message =
  | string
  | PluralMessage
  | OrdinalMessage
  | SelectMessage
  | FunctionMessage

/** One surface's messages: a flat object, a message under each key. */
export type Messages = { readonly [key: string]: Message }

export type MessageKind = 'text' | 'function' | 'plural' | 'ordinal' | 'select'

/** A count in words: "1 point", "120 points". `{n}` is the count. */
export function plural<const Forms extends PluralForms>(
  forms: Forms,
): PluralMessage<Forms> {
  return { kind: 'plural', forms }
}

/** A place in a row: "1st", "2nd", "4th". `{n}` is the place. */
export function ordinal<const Forms extends PluralForms>(
  forms: Forms,
): OrdinalMessage<Forms> {
  return { kind: 'ordinal', forms }
}

/**
 * One whole sentence per case, for a word whose form the sentence decides:
 * "Keep it on this phone", "Keep it on this iPad". Never a noun pasted into
 * a sentence, which only works in English. A case may have placeholders,
 * filled as a text's are: `heard: select({ a: "That's a {note}.", an:
 * "That's an {note}." })` is read as `COPY.heard('an', { note: 'E4' })`.
 */
export function select<const Cases extends SelectCases>(
  cases: Cases,
): SelectMessage<Cases> {
  return { kind: 'select', cases }
}

/** Which kind a message is, or nothing for a value that is no message. */
export function messageKind(message: unknown): MessageKind | undefined {
  if (typeof message === 'string') return 'text'
  if (typeof message === 'function') return 'function'
  if (typeof message !== 'object' || message === null) return undefined
  return (message as { readonly kind?: MessageKind }).kind
}

// ------------------------------------------------------------
// What a translation must be, and what a call site gets
// ------------------------------------------------------------

type TranslationOf<M extends Message> = M extends string
  ? string
  : M extends PluralMessage
    ? PluralMessage
    : M extends OrdinalMessage
      ? OrdinalMessage
      : M extends SelectMessage<infer Cases>
        ? SelectMessage<{ readonly [Case in keyof Cases]: string }>
        : M

/**
 * The shape a translation of `T` has: the same keys, the same kind of
 * message under each, any text. Check a translation with
 * `satisfies Translation<typeof EN>`.
 */
export type Translation<T extends Messages> = {
  readonly [Key in keyof T]: TranslationOf<T[Key]>
}

/**
 * A value for a placeholder. A number goes in as plain digits, 1234 as
 * "1234", so a year or a code is never grouped. To group one, pass
 * `formatNumber(value)` from format.ts.
 */
export type PlaceholderValue = string | number

/** The `{name}`s in a message, read from its literal type. */
type PlaceholderNames<Text extends string> =
  Text extends `${string}{${infer Name}}${infer Rest}`
    ? Name | PlaceholderNames<Rest>
    : never

type Values<Name extends string> = {
  readonly [Each in Name]: PlaceholderValue
}

/** What a message declared without its literal type reads as: an error. */
interface NotLiteral {
  readonly error: 'Declare the English messages `as const`, so that their placeholders are typed'
}

type TextCopy<Text extends string> = string extends Text
  ? NotLiteral
  : [PlaceholderNames<Text>] extends [never]
    ? string
    : (values: Values<PlaceholderNames<Text>>) => string

type OtherNames<Forms> = Exclude<
  PlaceholderNames<Extract<Forms[keyof Forms], string>>,
  'n'
>

/**
 * `{n}` is filled with the count in plain digits ("1250"). A caller that
 * wants it written another way passes `n` itself, `{ n: formatNumber(count) }`
 * to group it in the app language: the count still picks the form, and the
 * value given is what shows.
 */
type CountValues<Forms> = Values<OtherNames<Forms>> & {
  readonly n?: PlaceholderValue
}

type CountCopy<Forms> = [OtherNames<Forms>] extends [never]
  ? (n: number, values?: CountValues<Forms>) => string
  : (n: number, values: CountValues<Forms>) => string

/** The `{name}`s in any case of a select. */
type CaseNames<Cases> = PlaceholderNames<Extract<Cases[keyof Cases], string>>

/** A select is read by its case, and by its placeholders' values if it has any. */
type SelectCopy<Cases> = [CaseNames<Cases>] extends [never]
  ? (name: keyof Cases & string) => string
  : (name: keyof Cases & string, values: Values<CaseNames<Cases>>) => string

type CopyOf<M extends Message> = M extends string
  ? TextCopy<M>
  : M extends PluralMessage<infer Forms>
    ? CountCopy<Forms>
    : M extends OrdinalMessage<infer Forms>
      ? CountCopy<Forms>
      : M extends SelectMessage<infer Cases>
        ? SelectCopy<Cases>
        : M

/**
 * What a surface reads its messages through. Text with no placeholder is a
 * string property; text with placeholders is a function of their values,
 * named as the English names them; a plural or an ordinal is a function of
 * the count; a select is a function of the case, and of its placeholders'
 * values when its cases have any; a function message keeps its signature.
 */
export type Copy<T extends Messages> = {
  readonly [Key in keyof T]: CopyOf<T[Key]>
}

/** A surface's id, written as the marker a bundle check looks for. */
export type CopyId = `i18n:${string}`

/** A catalog's key: its surface's id, a dot, its language. */
export type CatalogId = `${CopyId}.${TranslationLocale}`

/** What a translation file exports. */
export interface CatalogModule<T extends Messages> {
  readonly MESSAGES: Translation<T> | undefined
}

/**
 * How a surface's translations load, a dynamic import per language. Typed
 * against the English, so a file of another shape cannot be wired in.
 */
export type Loaders<T extends Messages> = {
  readonly [Language in TranslationLocale]?: () => Promise<CatalogModule<T>>
}

/**
 * The most characters a message may hold, by key, for the keys shown in a
 * tight slot: a rail label, a More sheet row, a button, a chip. A budget is
 * the longest text that fits the slot at 390 px in its font, counted as
 * written (`{n}` is three characters), in every form and case.
 */
export type Budgets<T extends Messages> = { readonly [Key in keyof T]?: number }

/** What a surface says about its messages beyond the English. */
export interface CopyOptions<T extends Messages> {
  /** Character budgets of the keys in tight slots, held by `checkCatalogs`. */
  readonly budgets?: Budgets<T>
}

/** What a translation says about itself beyond its messages. */
export interface CatalogOptions<M extends Messages> {
  /**
   * Keys translated as the English on purpose: a name, or a word the
   * language uses as it is ("Karaoke", and "Piano" in Spanish). Any other
   * key that reads as its English fails `checkCatalogs`.
   */
  readonly sameAsEnglish?: readonly (keyof M & string)[]
  /**
   * Keys whose English changed after this translation was made. Each reads
   * in English until it is translated again, and `checkCatalogs` fails a
   * language a build ships while any is left.
   */
  readonly stale?: readonly (keyof M & string)[]
}

// ------------------------------------------------------------
// The registry
// ------------------------------------------------------------

/** A defined copy object, as the registry keeps it. */
export interface DefinedCopy {
  readonly english: Messages
  readonly loaders: {
    readonly [Language in TranslationLocale]?: () => Promise<unknown>
  }
  readonly budgets: Readonly<Record<string, number | undefined>>
}

/** A catalog's own lists, as the registry keeps them. */
export interface CatalogLists {
  readonly sameAsEnglish?: readonly string[]
  readonly stale?: readonly string[]
}

const defined = new Map<string, DefinedCopy>()
const catalogs = new Map<string, Messages>()
const catalogLists = new Map<string, CatalogLists>()

/** Changes whenever a catalog registers, so that a read made early re-runs. */
const [catalogVersion, setCatalogVersion] = createSignal(0)

/**
 * Whether this build can show the pseudo-language: a test build, or a unit
 * test. Both sides are build constants, so a store build folds this to
 * false and drops pseudo.ts with the branch that reaches it.
 *
 * Plain Node has no `import.meta.env`, and Playwright loads tables that
 * carry messages there (the store shots' fixtures read the Ear Lab's
 * drills), so the first line asks for it before the others read it. The
 * `?.` belongs on that line alone: Vite drops a key that a build leaves
 * undefined only where a plain dot reads it, and the web build leaves
 * VITE_PORTABLE_CONSOLE undefined.
 */
const PSEUDO_AVAILABLE =
  import.meta.env?.MODE !== undefined &&
  (import.meta.env.VITE_PORTABLE_CONSOLE === 'true' ||
    import.meta.env.MODE === 'test')

const PLACEHOLDER = /\{(\w+)\}/gu
const HAS_PLACEHOLDER = /\{\w+\}/u

type Filling = Readonly<Record<string, PlaceholderValue | undefined>>

/** `template` with each `{name}` it has a value for filled in. */
function fill(template: string, values: Filling): string {
  return template.replace(PLACEHOLDER, (written: string, name: string) => {
    const value = values[name]
    if (typeof value === 'number') return String(value)
    return typeof value === 'string' ? value : written
  })
}

/** The message to show for a key now: the app language's, else English. */
function current<M extends Message>(
  id: string,
  key: string,
  english: M,
  locale: Locale,
): M {
  if (locale === 'en' || locale === PSEUDO_LOCALE) return english
  catalogVersion()
  const catalog = `${id}.${locale}`
  if (catalogLists.get(catalog)?.stale?.includes(key) === true) {
    return english
  }
  const translated = catalogs.get(catalog)?.[key]
  return messageKind(translated) === messageKind(english)
    ? (translated as M)
    : english
}

/** The text as the app language shows it: itself, or the pseudo-language's. */
function shown(text: string, locale: Locale): string {
  return PSEUDO_AVAILABLE && locale === PSEUDO_LOCALE
    ? PSEUDO_LANGUAGE.localize(text)
    : text
}

const rules = new Map<string, Intl.PluralRules>()

/** The form of `forms` that `n` takes in a language. */
function formFor(
  forms: PluralForms,
  locale: Locale,
  type: Intl.PluralRuleType,
  n: number,
): string | undefined {
  const tag = intlTag(locale)
  let rule = rules.get(`${type}:${tag}`)
  if (rule === undefined) {
    rule = new Intl.PluralRules(tag, { type })
    rules.set(`${type}:${tag}`, rule)
  }
  return forms[rule.select(n)] ?? forms.other
}

// Each reader looks the language up when it is called, so whatever calls it
// tracks it: a memo, JSX, or nothing at all. The lint rule reads a function
// that is handed back like this as a subscription nobody keeps.
/* eslint-disable solid/reactivity */

function textReader(id: string, key: string, english: string) {
  return (values: Filling = {}): string => {
    const locale = appLocale()
    return fill(shown(current(id, key, english, locale), locale), values)
  }
}

function countReader(
  id: string,
  key: string,
  english: PluralMessage | OrdinalMessage,
) {
  const type = english.kind === 'plural' ? 'cardinal' : 'ordinal'
  return (n: number, values: Filling = {}): string => {
    const locale = appLocale()
    const message = current(id, key, english, locale)
    // English forms are picked by English rules, also when they stand in
    // for a missing translation: Spanish has one ordinal form, and its rule
    // would turn the English fallback for 2 into "2th".
    const form =
      formFor(message.forms, message === english ? 'en' : locale, type, n) ??
      formFor(english.forms, 'en', type, n)
    return fill(shown(form ?? '', locale), { n, ...values })
  }
}

function selectReader(id: string, key: string, english: SelectMessage) {
  return (name: string, values: Filling = {}): string => {
    const locale = appLocale()
    const { cases } = current(id, key, english, locale)
    return fill(shown(cases[name] ?? english.cases[name] ?? '', locale), values)
  }
}

function functionReader(id: string, key: string, english: FunctionMessage) {
  return (...args: never[]): string => {
    const locale = appLocale()
    return shown(current(id, key, english, locale)(...args), locale)
  }
}

/* eslint-enable solid/reactivity */

function reader(id: string, key: string, english: Message) {
  if (typeof english === 'string') return textReader(id, key, english)
  if (typeof english === 'function') return functionReader(id, key, english)
  if (english.kind === 'select') return selectReader(id, key, english)
  return countReader(id, key, english)
}

/**
 * A surface's messages, as the object the surface reads them through.
 *
 * @param id `i18n:<name>`, unique to the surface and spelled out here
 * @param english the English messages: the source text and the fallback
 * @param loaders a dynamic import per language that has a translation
 * @param options the character budgets of the keys in tight slots
 */
export function defineCopy<const T extends Messages>(
  id: CopyId,
  english: T,
  loaders: Loaders<T> = {},
  options: CopyOptions<T> = {},
): Copy<T> {
  defined.set(id, { english, loaders, budgets: options.budgets ?? {} })
  const copy = {}
  for (const [key, message] of Object.entries(english)) {
    const read = reader(id, key, message)
    const plain = typeof message === 'string' && !HAS_PLACEHOLDER.test(message)
    Object.defineProperty(
      copy,
      key,
      plain
        ? { enumerable: true, get: read as () => string }
        : { enumerable: true, value: read },
    )
  }
  return copy as Copy<T>
}

/**
 * Register one surface's messages in one language. A translation file calls
 * this at its top level, so loading the file is what registers it:
 *
 *   export const MESSAGES = registerCatalog('i18n:league.es', {
 *     ...
 *   } satisfies Translation<LeagueMessages>)
 *
 * @param key `i18n:<name>.<language>`, spelled out, as `defineCopy`'s id is
 * @param options the keys kept as the English on purpose, and the keys
 *   whose English changed since they were translated
 */
export function registerCatalog<const M extends Messages>(
  key: CatalogId,
  messages: M,
  options: CatalogOptions<M> = {},
): M {
  catalogs.set(key, messages)
  catalogLists.set(key, {
    sameAsEnglish: options.sameAsEnglish,
    stale: options.stale,
  })
  setCatalogVersion((version) => version + 1)
  return messages
}

/**
 * Load a language: every translation the copy objects defined so far have a
 * loader for. Resolves once each has loaded or failed. It never rejects: a
 * catalog that does not arrive leaves its surface in English, and says so
 * once.
 */
export async function loadLocale(locale: Locale): Promise<void> {
  if (locale === 'en' || locale === PSEUDO_LOCALE) return
  const loading: Promise<unknown>[] = []
  for (const { loaders } of defined.values()) {
    const load = loaders[locale]
    if (load !== undefined) loading.push(Promise.resolve().then(load))
  }
  const results = await Promise.allSettled(loading)
  const failed = results.filter(
    (result): result is PromiseRejectedResult => result.status === 'rejected',
  )
  if (failed.length > 0) {
    console.warn(
      `[i18n] ${failed.length} of ${results.length} "${locale}" catalogs did not load; those surfaces stay in English`,
      failed[0].reason,
    )
  }
}

// ------------------------------------------------------------
// For the checks in testing.ts
// ------------------------------------------------------------

/** Every copy object defined so far, by id: its English and its loaders. */
export function definedCopies(): ReadonlyMap<string, DefinedCopy> {
  return defined
}

/** The catalog registered under a key, if one is. */
export function registeredCatalog(key: string): Messages | undefined {
  return catalogs.get(key)
}

/** The lists of the catalog registered under a key, if one is. */
export function registeredCatalogLists(key: string): CatalogLists | undefined {
  return catalogLists.get(key)
}

/** Forget every registered catalog, so that one test cannot reach the next. */
export function forgetCatalogs(): void {
  catalogs.clear()
  catalogLists.clear()
  setCatalogVersion((version) => version + 1)
}
