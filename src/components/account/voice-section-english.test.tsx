// ============================================================
// What Settings says of a singer's voiceprints, in English, word for word
// ============================================================
//
// The voice section in every state it can be in, the portrait at its full
// size, and the word after each thing that is pressed: every line, and every
// name, tip and picture, in order. How each state is reached is
// src/tests/helpers/voice-section-states.ts's.
//
// Written before this English moved into messages, and left as it was by the
// move.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as VoiceprintShare from '@/features/mirror/voiceprint-share'
import type * as Defaults from '@/lib/defaults'
import { formatDate } from '@/lib/i18n/format'
import { closeAccountPage, toasts } from '@/tests/helpers/account-server'
import { saidIn } from '@/tests/helpers/said-in'
import { openVoicePage, PORTRAIT, VOICE, VOICE_DONE, } from '@/tests/helpers/voice-section-states'
import { VoiceSection } from './VoiceSection'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))
vi.mock('@/features/mirror/voiceprint-share', async (importOriginal) => ({
  ...(await importOriginal<typeof VoiceprintShare>()),
  ...(await import('@/tests/helpers/voice-section-states')).CARD,
}))

beforeEach(openVoicePage)
afterEach(() => {
  cleanup()
  closeAccountPage()
})

const draw = (signedIn: boolean): void => {
  render(() => <VoiceSection signedIn={signedIn} />)
}
const section = (): Element => {
  const at = '[data-tour="settings.voice-constellation"]'
  return document.querySelector(at) as Element
}

/** A day in the order of the machine's own country. */
const day = (
  date: string,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  },
): string => formatDate(new Date(`${date}T12:00:00.000Z`), options)

const NOTHING_YET =
  'No voiceprint yet. Take the guided voice map from the home screen and your range, steadiness and twin will show up here.'
const IN_ACCOUNT =
  'Kept on your account — every one, on every device you sing on.'
const ON_DEVICE =
  'These are saved on this device. Create an account above to make as many as you like, keep them all, and have them follow you to any device you sing on.'

const FULL_SIZE = [
  'name: See Freddie Mercury full size',
  'tip: See Freddie Mercury full size',
  'picture: ',
]
const COPY_LINK = [
  'tip: Copy a link that opens this voiceprint',
  'Copy link',
  'Explore constellation',
]
const SCORES = ['C3–C5 range', '91 steadiness', '88 accuracy']

const latest = ({
  portrait = FULL_SIZE,
  twin = 'Freddie Mercury',
  moved = [] as string[],
  note = IN_ACCOUNT,
} = {}): string[] => [
  'Your voice',
  ...portrait,
  twin,
  'tip: Share this voiceprint card (twin + your numbers)',
  'Share',
  ...COPY_LINK,
  ...SCORES,
  ...moved,
  note,
]

const row = (date: string, span: string): string[] => [
  'picture: ',
  day(date),
  span,
]

const offer = (question: string, button = 'Keep on this account') => [
  'Your voice',
  question,
  button,
  'Not now',
  NOTHING_YET,
]

const SAYS: Record<keyof typeof VOICE, string[]> = {
  'nothing yet': ['Your voice', NOTHING_YET],
  'being looked up': ['Your voice', 'Checking your saved voiceprints…'],
  'one on this device': latest({ note: ON_DEVICE }),
  'one in the account': latest(),
  'one whose twin has no portrait': latest({
    portrait: ['name: Constellation portrait of Nobody Yet'],
    twin: 'Nobody Yet',
  }),
  'one with no twin and no scores': ['Your voice', ...COPY_LINK, IN_ACCOUNT],
  'several, and what has moved': latest({
    moved: [
      `Since ${day('2026-08-01')}: +4 semitones, −2 steadiness`,
      ...row('2026-08-05', '24 semitones'),
      ...row('2026-08-03', '23 semitones'),
      ...row('2026-08-01', '20 semitones'),
    ],
  }),
  'several, holding steady': latest({
    moved: [
      `Since ${day('2026-08-01')}: holding steady`,
      ...row('2026-08-05', '24 semitones'),
      ...row('2026-08-01', '24 semitones'),
    ],
  }),
  'one made before signing in': offer(
    'A voiceprint made on this device before signing in is not part of this account yet. Keep it here?',
  ),
  'several made before signing in': offer(
    '2 voiceprints made on this device before signing in are not part of this account yet. Keep them here?',
  ),
  'those being kept': offer(
    '2 voiceprints made on this device before signing in are not part of this account yet. Keep them here?',
    'Saving…',
  ),
}

const PORTRAIT_SAYS: Record<keyof typeof PORTRAIT, string[]> = {
  'the portrait': [
    'name: Freddie Mercury portrait',
    'picture: Freddie Mercury — your voice twin',
    'Freddie Mercury — click card to flip',
    'tip: Share your twin portrait card',
    'Share',
  ],
  'its card being drawn': [
    'name: Freddie Mercury portrait',
    'picture: Freddie Mercury — your voice twin',
    'Freddie Mercury — preparing card…',
    'tip: Share your twin portrait card',
    'Share',
  ],
  'its card': [
    'name: Freddie Mercury portrait',
    'picture: Freddie Mercury — your voiceprint card',
    'Freddie Mercury — click card to flip',
    'tip: Share this card (twin + your numbers)',
    'Share',
  ],
  'its card, with no picture of it': [
    'name: Freddie Mercury portrait',
    'Freddie Mercury',
    'C3–C5',
    '24 semitones · 91 steadiness · 88 accuracy',
    day('2026-08-05', {}),
    'Freddie Mercury — click card to flip',
    'tip: Share this card (twin + your numbers)',
    'Share',
  ],
}

describe('the voice in Settings, word for word', () => {
  it.each(Object.entries(VOICE))('%s', async (state, reach) => {
    await reach(draw)

    expect(saidIn(section())).toEqual(SAYS[state as keyof typeof VOICE])
  })

  it('sets what was measured and what has moved in bold', async () => {
    await VOICE['several, and what has moved'](draw)

    const bold = [...section().querySelectorAll('b')]
    expect(bold.map((it) => it.textContent)).toEqual([
      'C3–C5',
      '91',
      '88',
      '+4 semitones',
      '−2 steadiness',
    ])
  })

  it.each(Object.entries(PORTRAIT))(
    'at its full size: %s',
    async (state, reach) => {
      await reach(draw)

      expect(saidIn(screen.getByRole('dialog'))).toEqual(
        PORTRAIT_SAYS[state as keyof typeof PORTRAIT],
      )
    },
  )

  it.each([
    ['one kept', 'Voiceprint saved to your account.'],
    ['several kept', '2 voiceprints saved to your account.'],
    ['a card there is none of', 'This voiceprint has no twin card to share.'],
    [
      'a card saved, and its link copied',
      'Card saved, and the link is copied. Paste it beside the picture.',
    ],
    [
      'a card saved, its link not copied',
      'Card saved. The link did not copy here — use Copy link for that.',
    ],
    [
      'the link copied',
      'Link copied. Paste it anywhere and it shows your card.',
    ],
    ['the link not copied', 'The link could not be copied here.'],
  ] as const)('the word after it: %s', async (what, line) => {
    await VOICE_DONE[what](draw)

    expect(await toasts()).toEqual([line])
  })
})
