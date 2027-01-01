// ============================================================
// Mic check copy — the words for inputs, holders and changes
// ============================================================
//
// Kept apart from the controller so the timeline, the device list and the
// tests all read one source. The words themselves are in mic-facts.messages.ts
// and mic-changes.messages.ts; here is which of them says what the system
// reported. All of it is read where it is drawn, in the language of that
// moment: a line keeps its input's name, and never its sentence.

import type { InputKind, RosterChange, RosterInput, } from '@/lib/audio-input/mic-roster'
import { formatFixed, formatPlain } from '@/lib/i18n/format'
import { appLocale } from '@/lib/i18n/locale'
import { TAB_NAMES } from '@/lib/tab-names.messages'
import { MIC_CHANGES } from './mic-changes.messages'
import { MIC_FACTS } from './mic-facts.messages'

export type CheckTone = 'info' | 'good' | 'warn' | 'bad'

export interface CheckLine {
  tone: CheckTone
  readonly text: string
}

/**
 * What to know about the kinds that explain a bad check on their own. Shown
 * beside the input being heard, and beside the system default, because those
 * are the two that decide what MercuryPitch hears.
 */
export const INPUT_KIND_HINT: Readonly<Partial<Record<InputKind, string>>> = {
  get bluetooth() {
    return MIC_FACTS.hint('bluetooth')
  },
  get camera() {
    return MIC_FACTS.hint('camera')
  },
  get display() {
    return MIC_FACTS.hint('display')
  },
  get virtual() {
    return MIC_FACTS.hint('virtual')
  },
  get loopback() {
    return MIC_FACTS.hint('loopback')
  },
}

/**
 * Surfaces in this tab that hold the microphone, by consumer id: the shared
 * stream's consumers, and the Studio on an input of its own. A prefix match,
 * because several surfaces add a suffix of their own per run.
 */
const HOLDER_NAMES: ReadonlyArray<
  readonly [prefix: string, name: () => string]
> = [
  ['studio-record', () => TAB_NAMES['studio-night']],
  ['studio-inputs', () => MIC_FACTS.holder('studioInputs')],
  ['practice-engine', () => TAB_NAMES.full('singing')],
  ['audio-engine', () => MIC_FACTS.holder('stage')],
  ['stem-mixer', () => TAB_NAMES.karaoke],
  ['voice-control', () => MIC_FACTS.holder('voiceControl')],
  ['routine', () => MIC_FACTS.holder('routine')],
  ['mic-latency-wizard', () => MIC_FACTS.holder('latency')],
  ['guitar', () => TAB_NAMES.guitar],
  ['voice-history', () => TAB_NAMES['voice-history']],
  ['voice-mirror', () => MIC_FACTS.holder('mirror')],
  ['glass', () => MIC_FACTS.holder('glass')],
  ['first-light', () => MIC_FACTS.holder('firstLight')],
  ['ear', () => TAB_NAMES['ear-lab']],
  ['weekly-legend', () => TAB_NAMES.challenges],
]

/** What may stand between a part's id and the number of its run. */
const RUN_MARK = /^[-#:]/

export function holderName(id: string): string {
  for (const [prefix, name] of HOLDER_NAMES) {
    if (!id.startsWith(prefix)) continue
    const rest = id.slice(prefix.length)
    if (rest === '' || RUN_MARK.test(rest)) return name()
  }
  // An id nobody named still reads as words in English: 'exercise-capture'
  // becomes 'Exercise capture'. In any other language those words say less
  // than that it is a part of this website.
  const words = id.replace(/[-_:#]+/g, ' ').trim()
  return words === '' || appLocale() !== 'en'
    ? MIC_FACTS.holder('other')
    : words.charAt(0).toUpperCase() + words.slice(1)
}

/** Which text of a line to read: with the input's name, or for one the
 *  system has not named. */
export const caseOf = (name: string): 'named' | 'unnamed' =>
  name === '' ? 'unnamed' : 'named'

/** A line of the timeline, its words read each time it is drawn. */
const line = (tone: CheckTone, say: () => string): CheckLine => ({
  tone,
  get text() {
    return say()
  },
})

export function describeRosterChange(change: RosterChange): CheckLine {
  switch (change.type) {
    case 'connected': {
      const { name } = change.input
      return line('info', () => MIC_CHANGES.connected(caseOf(name), { name }))
    }
    case 'disconnected': {
      const { name, isListening } = change.input
      return line(isListening ? 'bad' : 'info', () =>
        MIC_CHANGES.disconnected(caseOf(name), { name }),
      )
    }
    case 'default-changed': {
      const to = change.to.name
      if (change.from === null) {
        return line('warn', () =>
          MIC_CHANGES.nowDefault(caseOf(to), { name: to }),
        )
      }
      const from = change.from.name
      const which =
        from === ''
          ? to === ''
            ? 'unnamed'
            : 'fromUnnamed'
          : to === ''
            ? 'toUnnamed'
            : 'named'
      return line('warn', () => MIC_CHANGES.defaultMoved(which, { from, to }))
    }
    case 'calls-changed': {
      const { name } = change.to
      return line('info', () =>
        MIC_CHANGES.nowCallsDefault(caseOf(name), { name }),
      )
    }
  }
}

/**
 * What a switch of input came to. `asked` is the input that was picked, or
 * null for the system default; `pinned` is whether the check ended up on a
 * particular input, and `hearing` the name of the one it hears now, or ''.
 * An input that will not open sends the shared manager back to the default by
 * itself, and that must not read as success.
 */
export function describeSwitch(
  asked: RosterInput | null,
  pinned: boolean,
  hearing: string,
): CheckLine {
  if (asked === null) {
    return line('info', () =>
      MIC_CHANGES.backOnDefault(caseOf(hearing), { name: hearing }),
    )
  }
  if (!pinned) {
    const which =
      asked.name === ''
        ? hearing === ''
          ? 'unnamed'
          : 'askedUnnamed'
        : hearing === ''
          ? 'defaultUnnamed'
          : 'named'
    return line('warn', () =>
      MIC_CHANGES.wouldNotOpen(which, { asked: asked.name, name: hearing }),
    )
  }
  return line('info', () =>
    MIC_CHANGES.switched(caseOf(hearing), { name: hearing }),
  )
}

/** The voice processing the browser applied although we asked for none. */
export function processingNames(settings: MediaTrackSettings): string[] {
  const on: string[] = []
  if (settings.echoCancellation === true) on.push(MIC_FACTS.processing('echo'))
  if (settings.noiseSuppression === true) on.push(MIC_FACTS.processing('noise'))
  if (settings.autoGainControl === true) on.push(MIC_FACTS.processing('gain'))
  return on
}

/**
 * Below this a capture is a call-grade route — typically a Bluetooth
 * headset in its hands-free mode — not a music microphone.
 */
export const CALL_GRADE_SAMPLE_RATE = 24000

/**
 * What the track's format says against it as a singing input: processing
 * the browser applied, or a call-grade route. Empty when nothing does.
 */
export function formatWarnings(
  settings: MediaTrackSettings | null | undefined,
): string[] {
  if (settings === null || settings === undefined) return []
  const warnings: string[] = []
  const processing = processingNames(settings)
  if (processing.length > 0) {
    warnings.push(MIC_FACTS.processed({ names: processing.join(', ') }))
  }
  if (
    typeof settings.sampleRate === 'number' &&
    settings.sampleRate > 0 &&
    settings.sampleRate < CALL_GRADE_SAMPLE_RATE
  ) {
    warnings.push(MIC_FACTS.callGrade)
  }
  return warnings
}

/** "48 kHz · mono · no processing", from what the track reports. */
export function describeFormat(settings: MediaTrackSettings): string {
  const parts: string[] = []
  if (typeof settings.sampleRate === 'number' && settings.sampleRate > 0) {
    const khz = settings.sampleRate / 1000
    parts.push(
      MIC_FACTS.rate({
        khz: Number.isInteger(khz) ? formatPlain(khz) : formatFixed(khz, 1),
      }),
    )
  }
  if (typeof settings.channelCount === 'number' && settings.channelCount > 0) {
    parts.push(
      settings.channelCount === 1
        ? MIC_FACTS.mono
        : settings.channelCount === 2
          ? MIC_FACTS.stereo
          : MIC_FACTS.channels(settings.channelCount),
    )
  }
  const processing = processingNames(settings)
  parts.push(
    processing.length === 0
      ? MIC_FACTS.unprocessed
      : MIC_FACTS.processedBy({ names: processing.join(', ') }),
  )
  return parts.join(' · ')
}

export const permissionWords = (state: PermissionState | 'unknown'): string =>
  MIC_FACTS.permission(state)
