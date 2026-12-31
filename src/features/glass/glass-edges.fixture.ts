// ============================================================
// The glass room's edges, by hand, for its tests
// ============================================================
//
// GlassApp opens a microphone, listens to it, records what it hears, plays it
// back through the room and breaks a pane of glass. It keeps a take on the
// device and hands a card on. These are those edges: what is sung and how
// loud, what the microphone is called and whether the browser allows it, what
// the device says to a kept take, and what becomes of a card.
//
// A fixture cannot register a file's mocks for it (vi.mock is hoisted within
// the file that writes it), so each test file keeps its own and hands each a
// factory from `fake`, loaded from inside it:
//
//   vi.mock('@/lib/pitch-f0-stream', async () =>
//     (await import('./glass-edges.fixture')).fake.stream(),
//   )
//
// Nothing here imports the room, only its types: the factories run while the
// room's own imports are still loading.

import type { SaveVoiceTakeResult, VoiceTakeDraft, } from '@/db/services/voice-take-service'
import type * as CardShareModule from '@/lib/card-share'
import type { F0Stream, PitchFrame } from '@/lib/pitch-f0-stream'
import type { TakeRecorder } from '@/lib/voice-capture'
import type * as FxRackModule from './fx-rack'
import type { GlassRenderer } from './renderer/GlassRenderer'

/** What is sung `t` seconds into a take, in cents (6000 is C4), or nothing. */
export type Sung = (t: number) => number | null

export const SILENCE: Sung = () => null

/** One note held, `off` cents beside it. */
export const held =
  (midi: number, off = 0): Sung =>
  () =>
    midi * 100 + off

/** A siren that stands on its top note from the fourth second on. */
export const siren =
  (low: number, top: number): Sung =>
  (t) =>
    Math.min(top, low + ((top - low) * t) / 4) * 100

interface Singer {
  sings: Sung
  /** How loud: at 0.004 and under, the room says it hears little. */
  level: number
}

interface Mic {
  /** The name of the one in use; none before the browser tells. */
  label: string
  /** The microphones the browser lists. */
  inputs: readonly { deviceId: string; label: string }[]
  /** The browser's answer to being asked for it. */
  open: () => Promise<void>
  /** What comes of asking for another one. */
  prefer: () => Promise<void>
}

const HEARD: Singer = { sings: SILENCE, level: 0.08 }
const ALLOWED: Mic = {
  label: '',
  inputs: [],
  open: async () => undefined,
  prefer: async () => undefined,
}

/** The singer and the microphone of the test that runs. */
export const singer: Singer = { ...HEARD }
export const mic: Mic = { ...ALLOWED }

const KEPT = { ok: true, roomAvailable: true } as SaveVoiceTakeResult

/** What the device says to a take it is asked to keep, and what it was asked. */
export const device = {
  answer: async (): Promise<SaveVoiceTakeResult> => KEPT,
  asked: [] as VoiceTakeDraft[],
}

/** What becomes of a card, and the title and text each went out with. */
export const cards = {
  outcome: 'shared' as Exclude<
    CardShareModule.ShareOutcome,
    'downloaded-link-copied'
  >,
  copied: 'copied' as CardShareModule.CopyOutcome,
  sent: [] as { title: string; text: string }[],
}

/** The edges as a test finds them. */
export function freshEdges(): void {
  Object.assign(singer, HEARD)
  Object.assign(mic, ALLOWED)
  device.answer = async () => KEPT
  device.asked.length = 0
  cards.outcome = 'shared'
  cards.copied = 'copied'
  cards.sent.length = 0
}

const inUse = () => ({
  getAudioTracks: () => [
    { label: mic.label, getSettings: () => ({ deviceId: 'in-use' }) },
  ],
})

function frameAt(t: number): PitchFrame {
  const cents = singer.sings(t)
  return cents === null
    ? { t, f0: 0, conf: 0, rms: singer.level }
    : {
        t,
        f0: 440 * 2 ** ((cents / 100 - 69) / 12),
        conf: 1,
        rms: singer.level,
      }
}

/** The microphone's pitch, fifty readings a second. */
function heardStream(): F0Stream {
  let began = 0
  const now = (): number => (performance.now() - began) / 1000
  const frames = (): PitchFrame[] =>
    Array.from({ length: Math.floor(now() * 50) }, (_, index) =>
      frameAt(index / 50),
    )
  return {
    startTask: () => {
      began = performance.now()
    },
    takeFrames: frames,
    peekFrames: frames,
    latest: () => frameAt(now()),
    latestSmoothed: () => frameAt(now()),
    latestLevel: () => singer.level,
    maxLevel: () => singer.level,
    dispose: () => undefined,
  }
}

/** jsdom's Blob cannot be read, and the room decodes what it recorded. */
const recorded = (): Blob =>
  Object.assign(new Blob(['a take']), {
    arrayBuffer: async () => new ArrayBuffer(8),
  })

const recorder: TakeRecorder = {
  start: () => true,
  pause: async () => true,
  resume: async () => true,
  stop: async () => recorded(),
  discard: () => undefined,
  dispose: () => undefined,
}

const pane: GlassRenderer = {
  backend: 'canvas2d',
  mount: () => undefined,
  update: () => undefined,
  beginTake: () => undefined,
  shatter: () => undefined,
  dispose: () => undefined,
}

const silent = () => ({ stop: () => undefined })

/** One factory per module faked; each is the body of a `vi.mock`. */
export const fake = {
  stream: () => ({ createF0Stream: heardStream }),
  manager: () => ({
    listAudioInputs: async () => mic.inputs,
    micManager: {
      acquire: async () => {
        await mic.open()
        return inUse()
      },
      release: () => undefined,
      getStream: () => inUse(),
      setPreferredDevice: () => mic.prefer(),
    },
  }),
  recorder: () => ({ createTakeRecorder: () => recorder }),
  /** The room's sound; its presets and settings stay the real ones. */
  effects: async (original: () => Promise<typeof FxRackModule>) => ({
    ...(await original()),
    createFxRack: () => ({
      input: {},
      wetInput: {},
      setSettings: () => undefined,
      dispose: () => undefined,
    }),
  }),
  demos: () => ({
    playSirenSweep: silent,
    playTargetHum: silent,
    playApproachAndLock: silent,
  }),
  breaking: () => ({
    prepareGlassShatter: async () => undefined,
    playGlassShatter: () => undefined,
    disposeGlassShatter: () => undefined,
  }),
  pane: () => ({ createGlassRenderer: async () => pane }),
  vault: () => ({
    saveVoiceTake: (draft: VoiceTakeDraft) => {
      device.asked.push(draft)
      return device.answer()
    },
  }),
  cards: async (original: () => Promise<typeof CardShareModule>) => ({
    ...(await original()),
    cardToPngBlob: async () => new Blob(),
    shareCard: async (
      _card: Blob,
      _name: string,
      { title, text }: CardShareModule.ShareCardMeta,
    ) => {
      cards.sent.push({ title, text })
      return cards.outcome
    },
    supportsImageClipboard: () => true,
    copyCardToClipboard: async () => cards.copied,
  }),
}
