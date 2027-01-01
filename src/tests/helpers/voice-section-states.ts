// ============================================================
// Every state of Settings' voice section, for the tests that read them all
// ============================================================
//
// Each by the way a person comes to it: what this device keeps, what the
// account keeps, and what is pressed. voice-section-english.test.tsx holds
// each one to its words and voice-section-pseudo.test.tsx turns the language
// under it, and both go by these lists, so neither can leave out a state the
// other has.
//
// The voiceprints and the account are the real ones. Drawing the card and
// sending it need a canvas and a share sheet, which jsdom has none of, so
// `CARD` stands in for those three calls and `how` says how each one goes.

import { fireEvent, screen, within } from '@solidjs/testing-library'
import type { VoiceprintRecord } from '@/db/services/voiceprint-service'
import type { ShareOutcome } from '@/lib/card-share'
import type { Answer } from './account-server'
import { json, openAccountPage, pending, press, routes, seen, signedIn, until, } from './account-server'

/** Puts the section on the page, for an account or for this device alone. */
type DrawVoice = (signedIn: boolean) => void
type VoiceState = (draw: DrawVoice) => Promise<void>

// ------------------------------------------------------------
// The card
// ------------------------------------------------------------

const canvas = (src: string): HTMLCanvasElement =>
  ({ toDataURL: () => src }) as unknown as HTMLCanvasElement

type Drawn = () => Promise<HTMLCanvasElement | null>

const NOT_YET: Drawn = () => new Promise(() => undefined)

const how = {
  drawn: NOT_YET,
  sent: 'shared' as ShareOutcome | 'unavailable',
  link: 'copied' as 'copied' | 'failed',
}

export const CARD = {
  renderVoiceprintCard: () => how.drawn(),
  shareVoiceprintRecord: async () => how.sent,
  copyVoiceprintRecordLink: async () => how.link,
}

/** Before each test. */
export function openVoicePage(): void {
  openAccountPage()
  Object.assign(how, { drawn: NOT_YET, sent: 'shared', link: 'copied' })
}

// ------------------------------------------------------------
// The voiceprints
// ------------------------------------------------------------

export const TWIN = 'Freddie Mercury'
/** One that nobody has drawn a picture of. */
export const UNDRAWN = 'Nobody Yet'

const taken = (
  day: number,
  readings: object = {},
  twin: string | null = TWIN,
): VoiceprintRecord => ({
  id: `v-${day}`,
  twin,
  source: 'mirror',
  takenAt: `2026-08-0${day}T12:00:00.000Z`,
  summary: {
    lowMidi: 48,
    highMidi: 72,
    semitones: 24,
    accuracy: 88,
    steadiness: 91,
    ...readings,
  },
})

const HISTORY = [
  taken(5),
  taken(3, { semitones: 23 }),
  taken(1, { semitones: 20, steadiness: 93 }),
]

const keepHere = (takes: readonly VoiceprintRecord[]): void =>
  localStorage.setItem('mercurypitch.voiceprints.v1', JSON.stringify(takes))

/** The section, once it has looked: what it says as it looks has gone. */
async function looked(draw: () => void): Promise<void> {
  draw()
  const looking = document.body.textContent
  await until('it has looked', () => document.body.textContent !== looking)
}

const onDevice =
  (...takes: VoiceprintRecord[]): VoiceState =>
  async (draw) => {
    keepHere(takes)
    await looked(() => draw(false))
  }

const inAccount =
  (...takes: VoiceprintRecord[]): VoiceState =>
  async (draw) => {
    signedIn()
    routes.set('GET /api/voiceprints', json(takes))
    await looked(() => draw(true))
  }

/** Takes made on this device before anybody signed in on it. */
const madeBefore =
  (...takes: VoiceprintRecord[]): VoiceState =>
  async (draw) => {
    keepHere(takes)
    await inAccount()(draw)
    await seen('voiceprint-adopt-notice')
  }

/** The offer to keep them, taken. */
async function keep(
  draw: DrawVoice,
  takes: VoiceprintRecord[],
  answer: Answer,
): Promise<void> {
  await madeBefore(...takes)(draw)
  routes.set('POST /api/voiceprints', answer)
  const offer = within(screen.getByTestId('voiceprint-adopt-notice'))
  fireEvent.click(offer.getAllByRole('button')[0])
}

/** The way to each state of the section. */
export const VOICE = {
  'nothing yet': onDevice(),
  'being looked up': async (draw) => {
    signedIn()
    routes.set('GET /api/voiceprints', pending)
    draw(true)
  },
  'one on this device': onDevice(taken(5)),
  'one in the account': inAccount(taken(5)),
  'one whose twin has no portrait': inAccount(taken(5, {}, UNDRAWN)),
  'one with no twin and no scores': inAccount(
    taken(
      5,
      { lowMidi: null, highMidi: null, accuracy: null, steadiness: null },
      null,
    ),
  ),
  'several, and what has moved': inAccount(...HISTORY),
  'several, holding steady': inAccount(taken(5), taken(1)),
  'one made before signing in': madeBefore(taken(1)),
  'several made before signing in': madeBefore(taken(3), taken(1)),
  'those being kept': async (draw) => {
    await keep(draw, [taken(3), taken(1)], pending)
    await until(
      'they are on their way',
      () => (screen.getAllByRole('button')[0] as HTMLButtonElement).disabled,
    )
  },
} satisfies Record<string, VoiceState>

/** The portrait at its full size. */
async function openPortrait(draw: DrawVoice, drawn: Drawn): Promise<void> {
  how.drawn = drawn
  await inAccount(taken(5))(draw)
  fireEvent.click(await screen.findByTitle(`See ${TWIN} full size`))
}

/** The portrait, turned to the numbers of its voiceprint. */
async function turnOver(draw: DrawVoice, drawn: Drawn): Promise<void> {
  await openPortrait(draw, drawn)
  const card = screen.getByRole('figure')
  const front = card.textContent
  fireEvent.click(card)
  await until('it turns', () => card.textContent !== front)
}

const isFlipped = (): Promise<void> =>
  until(
    'it has turned',
    () => screen.getByRole('figure').getAttribute('aria-busy') === 'false',
  )

/** The way to each state of the portrait, at its full size. */
export const PORTRAIT = {
  'the portrait': (draw) => openPortrait(draw, NOT_YET),
  'its card being drawn': (draw) => turnOver(draw, NOT_YET),
  'its card': async (draw) => {
    how.drawn = async () => canvas('data:image/png;base64,AAAA')
    await openPortrait(draw, how.drawn)
    fireEvent.click(screen.getByRole('figure'))
    await screen.findByAltText(/voiceprint card/u)
    await isFlipped()
  },
  'its card, with no picture of it': async (draw) => {
    await openPortrait(draw, async () => canvas(''))
    fireEvent.click(screen.getByRole('figure'))
    await screen.findByText(/24 semitones/u, {
      selector: '[role="dialog"] *',
    })
    await isFlipped()
  },
} satisfies Record<string, VoiceState>

const share = (sent: typeof how.sent): VoiceState => {
  return async (draw) => {
    how.sent = sent
    await inAccount(taken(5))(draw)
    // It stands before the one that copies the link.
    const link = await screen.findByTestId('voiceprint-copy-link')
    fireEvent.click(link.previousElementSibling as Element)
  }
}

const copyLink = (link: typeof how.link): VoiceState => {
  return async (draw) => {
    how.link = link
    await inAccount(taken(5))(draw)
    await press('voiceprint-copy-link')
  }
}

const stored = json({ id: 'stored' })

/** What is pressed, up to the word that says what came of it. */
export const VOICE_DONE = {
  'one kept': (draw) => keep(draw, [taken(1)], stored),
  'several kept': (draw) => keep(draw, [taken(3), taken(1)], stored),
  'a card there is none of': share('unavailable'),
  'a card saved, and its link copied': share('downloaded-link-copied'),
  'a card saved, its link not copied': share('downloaded'),
  'the link copied': copyLink('copied'),
  'the link not copied': copyLink('failed'),
} satisfies Record<string, VoiceState>
