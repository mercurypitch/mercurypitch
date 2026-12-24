// ============================================================
// What two devices say to each other, each in its own language
// ============================================================
//
// One device finds out why a song did not cross, and both say it. The two
// may speak different languages, and one may run an older app. So a frame
// carries the sentence in English, as every app has sent it and drawn it, and
// beside it `why`: the code of that very sentence, with its values (sizes as
// numbers of bytes, a device by its kind). The sentence's own sizes are
// written as English writes them ("1.5 MB"). An app that knows the code writes
// the sentence of its own language (sync-reason.messages.ts, keyed by code).
// One that does not know it, or gets none, draws the English as it came if it
// speaks English, and otherwise a general sentence of its own.
//
// `SyncFailure` is that pair inside the app. `message` is the English: what
// is sent and what English draws. `why` is what any other language is written
// from: the sentence's own code, or the general one's where it has none. It
// is kept and not the drawn line, so a row on the screen follows a change of
// language.
//
// A song's title goes in English too when it has none: "Untitled song" is
// read back as the words of the reader's language.

import { bytesInEnglish, formatBytes } from '@/lib/fetch-progress'
import type { Copy, PlaceholderValue } from '@/lib/i18n/copy'
import { appLocale } from '@/lib/i18n/locale'
import { shownSongName } from '@/lib/saved-names'
import type { SyncDevice } from './device-label'
import { syncDeviceName } from './device-label'
import type { SyncReasonMessages } from './sync-reason.messages'
import { SYNC_REASON, SYNC_REASON_ENGLISH } from './sync-reason.messages'
import { SYNC_SESSION, SYNC_SESSION_ENGLISH } from './sync-session.messages'

/** The codes of the lines that have no value to fill in. */
export type PlainReason = {
  [Key in keyof SyncReasonMessages]: SyncReasonMessages[Key] extends string
    ? SyncReasonMessages[Key] extends `${string}{${string}`
      ? never
      : Key
    : never
}[keyof SyncReasonMessages]

/** A stem, by its part's name in the bundle. */
type StemPart = keyof SyncReasonMessages['noRoomForPart']['cases']

/** Why a song did not cross, as it goes over the wire. Sizes are in bytes. */
export type SyncReason =
  | { readonly code: PlainReason }
  | {
      readonly code: 'noRoomHere'
      readonly free: number
      readonly quota: number
      readonly needs: number
    }
  | {
      readonly code: 'noRoomThere' | 'noRoomThereRoughly'
      /** Not there for a device that gave no name. */
      readonly device?: SyncDevice
      readonly free: number
      readonly needs: number
    }
  | {
      readonly code: 'noRoomForPart'
      readonly part: StemPart
      /** The two together, or neither where the browser does not say. */
      readonly quota?: number
      readonly used?: number
    }
  | {
      readonly code: 'partNotSaved'
      readonly part: StemPart
      /** What the browser said. */
      readonly detail?: string
    }
  | {
      readonly code: 'partNotIntact'
      readonly part: keyof SyncReasonMessages['partNotIntact']['cases']
    }

/** How a frame says it: the sentence, and its code from an app that has one. */
export interface WireReason {
  message: string
  why?: SyncReason
}

export interface SyncFailure {
  /** The sentence in English, ours or as it came. */
  readonly message: string
  /** What any other language says. */
  readonly why: SyncReason
}

// ------------------------------------------------------------
// A reason in words
// ------------------------------------------------------------

type Values = Readonly<Record<string, PlaceholderValue>>

function filled(text: string, values: Values = {}): string {
  return text.replace(/\{(\w+)\}/gu, (_, name: string) => String(values[name]))
}

/** The lines as `SYNC_REASON` hands them out, in English always. */
const ENGLISH = Object.fromEntries(
  Object.entries(SYNC_REASON_ENGLISH).map(([key, line]) => {
    if (typeof line !== 'string') {
      const cases: Readonly<Record<string, string>> = line.cases
      return [
        key,
        (name: string, values?: Values) => filled(cases[name], values),
      ]
    }
    return [
      key,
      line.includes('{') ? (values: Values) => filled(line, values) : line,
    ]
  }),
) as Copy<SyncReasonMessages>

/** A language a sentence is said in: its lines, a device's name, a size. */
interface Tongue {
  readonly words: Copy<SyncReasonMessages>
  readonly nameOf: (device: SyncDevice) => string
  readonly sizeOf: (bytes: number) => string
}

function sentence({ words, nameOf, sizeOf }: Tongue, why: SyncReason): string {
  switch (why.code) {
    case 'noRoomHere':
      return words.noRoomHere({
        free: sizeOf(why.free),
        quota: sizeOf(why.quota),
        needs: sizeOf(why.needs),
      })
    case 'noRoomThere':
    case 'noRoomThereRoughly': {
      const sizes = { free: sizeOf(why.free), needs: sizeOf(why.needs) }
      return why.device === undefined
        ? words[`${why.code}Unnamed`](sizes)
        : words[why.code]({ ...sizes, device: nameOf(why.device) })
    }
    case 'noRoomForPart':
      return why.quota === undefined || why.used === undefined
        ? words.noRoomForPartUnsized(why.part)
        : words.noRoomForPart(why.part, {
            quota: sizeOf(why.quota),
            used: sizeOf(why.used),
          })
    case 'partNotSaved':
      return why.detail === undefined
        ? words.partNotSavedUnsaid(why.part)
        : words.partNotSaved(why.part, { detail: why.detail })
    case 'partNotIntact':
      return words.partNotIntact(why.part)
    default:
      return words[why.code]
  }
}

const inEnglish = (why: SyncReason): string =>
  sentence(
    {
      words: ENGLISH,
      nameOf: (device) => device.label,
      sizeOf: bytesInEnglish,
    },
    why,
  )

// ------------------------------------------------------------
// A reason from outside
// ------------------------------------------------------------

type Loose = Readonly<Record<string, unknown>>

const isLoose = (value: unknown): value is Loose =>
  typeof value === 'object' && value !== null

const isSize = (value: unknown): boolean =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0

const isMaybe = (value: unknown, is: (value: unknown) => boolean): boolean =>
  value === undefined || is(value)

const isDevice = (value: unknown): boolean =>
  isLoose(value) && typeof value['label'] === 'string'

const isCase = (line: { readonly cases: object }, name: unknown): boolean =>
  typeof name === 'string' && Object.hasOwn(line.cases, name)

/** The values each code brings, for what a frame says is not taken on trust. */
const BRINGS: {
  readonly [Code in Exclude<SyncReason['code'], PlainReason>]: (
    why: Loose,
  ) => boolean
} = {
  noRoomHere: ({ free, quota, needs }) =>
    isSize(free) && isSize(quota) && isSize(needs),
  noRoomThere: ({ device, free, needs }) =>
    isMaybe(device, isDevice) && isSize(free) && isSize(needs),
  noRoomThereRoughly: ({ device, free, needs }) =>
    isMaybe(device, isDevice) && isSize(free) && isSize(needs),
  noRoomForPart: ({ part, quota, used }) =>
    isCase(SYNC_REASON_ENGLISH.noRoomForPart, part) &&
    isMaybe(quota, isSize) &&
    isMaybe(used, isSize),
  partNotSaved: ({ part, detail }) =>
    isCase(SYNC_REASON_ENGLISH.partNotSaved, part) &&
    isMaybe(detail, (said) => typeof said === 'string'),
  partNotIntact: ({ part }) => isCase(SYNC_REASON_ENGLISH.partNotIntact, part),
}

/** Whether a frame or an error names a reason that this app knows. */
function isReason(why: unknown): why is SyncReason {
  if (!isLoose(why) || typeof why['code'] !== 'string') return false
  const code = why['code']
  if (Object.hasOwn(BRINGS, code)) {
    return BRINGS[code as keyof typeof BRINGS](why)
  }
  // A line with nothing to fill in is a string as it stands. The lines that
  // stand in for one without its value are not, and are nobody's code.
  return (
    Object.hasOwn(ENGLISH, code) &&
    typeof ENGLISH[code as keyof typeof ENGLISH] === 'string'
  )
}

// ------------------------------------------------------------
// A failure: made, read, sent and drawn
// ------------------------------------------------------------

/** What this device says went wrong. */
export function syncFailure(why: PlainReason | SyncReason): SyncFailure {
  const reason = typeof why === 'string' ? { code: why } : why
  return { message: inEnglish(reason), why: reason }
}

/**
 * What a frame, or an error from below, says went wrong. `general` is what
 * any language but English says where it brings no reason this app knows.
 */
export function failureFrom(
  source: unknown,
  general: PlainReason,
): SyncFailure {
  const { message, why } = isLoose(source) ? source : {}
  if (isReason(why)) return syncFailure(why)
  const unsaid = syncFailure(general)
  return typeof message === 'string' ? { ...unsaid, message } : unsaid
}

/**
 * A failure that the device a song goes to found out, as the one that sends
 * it says it. The sentence that came speaks of its own device as "this
 * device", which is the wrong one here. So where there is no room, the line
 * names the other device; where a part would not go in, the details stay on
 * that device's screen, where they can be acted on.
 */
export function saidOfTheOther(
  failure: SyncFailure,
  device?: SyncDevice,
): SyncFailure {
  const { why } = failure
  switch (why.code) {
    case 'noRoomHere': {
      const { free, needs } = why
      return syncFailure({ code: 'noRoomThere', device, free, needs })
    }
    // Without numbers: the browser there had said that it would fit.
    case 'noRoomForPart':
      return syncFailure('ranOutThere')
    case 'partNotSaved':
    case 'noAudio':
    case 'notReadableBack':
      return syncFailure('notSavedThere')
    default:
      return failure
  }
}

/**
 * A failure as a frame says it: the English, and its code where the code
 * says the same. An error of the browser's own has none, and goes as it is.
 */
export function failureOnWire({ message, why }: SyncFailure): WireReason {
  return inEnglish(why) === message ? { message, why } : { message }
}

/** A failure in the language this app speaks, or nothing where there is none. */
export function syncFailureLine({
  message,
  why = { code: 'transferUnfinished' },
}: Partial<SyncFailure>): string {
  if (message === undefined || appLocale() === 'en') return message ?? ''
  return sentence(
    { words: SYNC_REASON, nameOf: syncDeviceName, sizeOf: formatBytes },
    why,
  )
}

/** An error whose message is a reason's English, for what throws below. */
export class SyncReasonError extends Error {
  readonly why: SyncReason
  constructor(why: PlainReason | SyncReason) {
    const failure = syncFailure(why)
    super(failure.message)
    this.why = failure.why
  }
}

/** A song's title in the language this app speaks: its own, if it has one. */
export function syncTitle({ title }: { readonly title: string }): string {
  return title === SYNC_SESSION_ENGLISH.untitled
    ? SYNC_SESSION.untitled
    : shownSongName(title)
}
