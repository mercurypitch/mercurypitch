// ============================================================
// One song's sound and microphone, stood in for
// ============================================================
//
// Nothing plays and nothing listens in a test: what the rooms ask of the
// sound is written down in `heard`, and `mic` says how the microphone
// behaves. `shop` has what the server says of prices. Each test file mocks the
// modules with these. The component is not imported here, and must not be: it
// imports the modules, whose stand-ins would then wait for themselves.

import type { Pricing, PricingPlan } from '@/db/services/billing-service'
import type { Levels } from '../one-song/rooms'
import type { SoundState } from '../one-song/song-sound'
import type { VoiceLine } from '../one-song/sung-line'
import type { Trouble } from '../one-song/visitor-voice'

export const heard = {
  levels: {} as Record<string, number>,
  shots: [] as string[],
  left: 0,
  muted: false,
  /** The picture's clock stands still. */
  held: false,
  /** How often a tap asked for the song. */
  starts: 0,
  /** What the song says of itself from its first tap on. */
  says: 'awake' as SoundState,
  tell: (_state: SoundState): void => undefined,
}

export const mic = {
  opens: true,
  isOpen: false,
  asked: 0,
  allowed: false,
  /** What the microphone hears in every frame from now on. */
  hears: { singing: false, level: 0 },
  /** What a microphone is that does not open. */
  says: 'refused' as Trouble,
  /** How loud the page said its song was, moment by moment; null for none. */
  beds: [] as Array<number | null>,
  /** The pitch it puts on the line, where there is one. */
  midi: null as number | null,
  /** The browser still asks: the answer comes with `answer`. */
  asks: false,
  answer: (): void => undefined,
}

const pack = (id: string, amount: number, credits: number): PricingPlan => ({
  id,
  kind: 'pack',
  label: id,
  description: null,
  unit: null,
  amount,
  currency: 'eur',
  credits,
  badge: null,
  purchasable: true,
})

/** Made-up prices, none of them ours, from the dearest down. */
export const PRICES: Pricing = {
  currency: 'eur',
  tiers: [],
  packs: [pack('large', 900, 70), pack('small', 200, 10)],
  uvrModelCredits: { roformer: 2, 'demucs-6s': 5 },
  stripeConfigured: true,
}

export const shop = {
  /** What the server answers; null where there is none. */
  prices: PRICES as Pricing | null,
  /** It does not answer. */
  isDown: false,
  asked: 0,
}

export const billingStandIn = async (original: () => Promise<object>) => ({
  ...(await original()),
  fetchPricing: async () => {
    shop.asked += 1
    if (shop.isDown) throw new Error('no answer')
    return shop.prices
  },
})

export const songSoundStandIn = () => ({
  createSongSound: (onState: (state: SoundState) => void) => ({
    load: () => {
      heard.tell = onState
    },
    start: () => {
      heard.starts += 1
      onState(heard.says)
    },
    now: () => performance.now() / 1000,
    setLevels: (levels: Levels) => {
      heard.levels = { ...levels }
    },
    setMuted: (muted: boolean) => {
      heard.muted = muted
    },
    hold: (on: boolean) => {
      heard.held = on
    },
    play: (shot: string) => heard.shots.push(shot),
    playKey: (midi: number) => heard.shots.push(`key ${midi}`),
    playPluck: () => undefined,
    isPlaying: () => true,
    leave: () => {
      heard.left += 1
    },
  }),
})

export const visitorVoiceStandIn = () => ({
  microphoneAllowed: async () => mic.allowed,
  createVisitorVoice: () => ({
    open: async () => {
      mic.asked += 1
      if (mic.asks) {
        await new Promise<void>((resolve) => {
          mic.answer = resolve
        })
      }
      mic.isOpen = mic.opens
      return mic.opens ? 'open' : mic.says
    },
    isOpen: () => mic.isOpen,
    hear: (line: VoiceLine, clock: number, bed: number | null) => {
      mic.beds.push(bed)
      if (mic.midi !== null) line.add(clock, mic.midi)
      return mic.hears
    },
    close: () => {
      mic.isOpen = false
    },
  }),
})
