// ============================================================
// The Voice Mirror's edges, by hand, for its tests
// ============================================================
//
// MirrorApp opens a microphone, checks that it hears something and records
// one take after another; it hands cards to the device, and the launch
// gift's store tells it whether there is a gift. These are those edges:
// whether the browser allows the microphone, what it is called, how loud it
// is and what each take hears; what becomes of a card; and the gift.
//
// A fixture cannot register a file's mocks for it (vi.mock is hoisted within
// the file that writes it), so each test file keeps its own and hands each a
// factory from `fake`, loaded from inside it:
//
//   vi.mock('@/lib/pitch-f0-stream', async () =>
//     (await import('./mirror-edges.fixture')).fake.stream(),
//   )
//
// Nothing here imports the Mirror, only its types: the factories run while
// its own imports are still loading.

import type { FeaturedPromo } from '@/db/services/billing-service'
import type * as CardShareModule from '@/lib/card-share'
import type { F0Frame } from '@/lib/mirror/metrics'

interface Mic {
  /** How loud it is: at 0.004 and under, the Mirror says it hears little. */
  level: number
  /** What the take in progress hears. */
  hears: readonly F0Frame[]
  /** The name of the one in use; none before the browser tells. */
  label: string
  /** The microphones the browser lists. */
  inputs: readonly { deviceId: string; label: string }[]
  /** The browser's answer to being asked for it. */
  open: () => Promise<void>
  /** What comes of asking for another one. */
  prefer: () => Promise<void>
}

/** One that is allowed, has no name and hears a singer. */
const HEARD: Mic = {
  level: 0.05,
  hears: [],
  label: '',
  inputs: [],
  open: async () => undefined,
  prefer: async () => undefined,
}

/** The microphone of the test that runs. */
export const mic: Mic = { ...HEARD }

/** What becomes of a card once it is handed on. */
export const cards = {
  outcome: 'shared' as CardShareModule.ShareOutcome,
  /** The title and the words of each, with what kind of link goes with it in
   *  place of the link, which is made anew every time. */
  words: [] as string[],
  /** What the weekly Check-up's own card came to. */
  checkup: 'shared',
}

/** The launch gift on offer, if there is one. */
export const gift = { offered: null as FeaturedPromo | null }

/** The edges as a test finds them. */
export function freshEdges(): void {
  Object.assign(mic, HEARD)
  cards.outcome = 'shared'
  cards.words.length = 0
  cards.checkup = 'shared'
  gift.offered = null
}

/** Whether a link opens the card it goes with (`?v=` has the numbers) or the
 *  Mirror alone. */
const linkSaid = (link: string): string =>
  new URL(link).searchParams.has('v') ? '(its own link)' : '(link)'

const inUse = () => ({
  getAudioTracks: () => [
    { label: mic.label, getSettings: () => ({ deviceId: 'in-use' }) },
  ],
})

/** One factory per module faked; each is the body of a `vi.mock`. */
export const fake = {
  /** The funnel hears nothing; the names of its events stay. */
  funnel: async (original: () => Promise<object>) => ({
    ...(await original()),
    trackFunnel: () => undefined,
  }),
  promo: () => ({
    loadFeaturedPromo: async () => undefined,
    offeredPromo: () => gift.offered,
  }),
  stream: () => ({
    createF0Stream: () => ({
      startTask: () => undefined,
      takeFrames: () => [...mic.hears],
      peekFrames: () => [],
      latest: () => null,
      latestSmoothed: () => null,
      latestLevel: () => mic.level,
      maxLevel: () => mic.level,
      dispose: () => undefined,
    }),
  }),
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
  cards: async (original: () => Promise<object>) => ({
    ...(await original()),
    cardToPngBlob: async () => new Blob(),
    cardToUnfurlBlob: async () => null,
    shareCard: async (
      _card: Blob,
      _name: string,
      { title, text }: CardShareModule.ShareCardMeta,
    ) => {
      cards.words.push(title, text.replace(/https:\S+/u, linkSaid))
      return cards.outcome
    },
  }),
  /** The weekly Check-up's card, whose own words are its own tests'. */
  checkupCard: () => ({
    renderThenAndNowCard: async () => document.createElement('canvas'),
    shareThenAndNowCard: async () => ({ outcome: cards.checkup }),
  }),
}
