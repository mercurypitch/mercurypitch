// ============================================================
// A singer's voiceprints in Settings, in the pseudo-language
// ============================================================
//
// Every state voice-section-english.test.tsx holds to its words, opened in
// English and then turned with the section open: a word read once, as the
// section or the portrait was made, would stay in English and show.
//
// The walk is held to every message of the section's module.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as VoiceprintShare from '@/features/mirror/voiceprint-share'
import type * as Defaults from '@/lib/defaults'
import { formatDate } from '@/lib/i18n/format'
import { setAppLocale } from '@/lib/i18n/locale'
import { VOICEPRINT } from '@/lib/voiceprint.messages'
import { closeAccountPage, toasts } from '@/tests/helpers/account-server'
import { inPseudo, leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { openVoicePage, PORTRAIT, TWIN, UNDRAWN, VOICE, VOICE_DONE, } from '@/tests/helpers/voice-section-states'
import { VOICE_SECTION } from './voice-section.messages'
import { VoiceSection } from './VoiceSection'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))
vi.mock('@/features/mirror/voiceprint-share', async (importOriginal) => ({
  ...(await importOriginal<typeof VoiceprintShare>()),
  ...(await import('@/tests/helpers/voice-section-states')).CARD,
}))
vi.mock('./voice-section.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:voice-section',
    'VOICE_SECTION',
    original,
  ),
)

beforeEach(openVoicePage)
afterEach(() => {
  cleanup()
  closeAccountPage()
})

const draw = (signedIn: boolean): void => {
  render(() => <VoiceSection signedIn={signedIn} />)
}

const dayOf = (date: string): string =>
  formatDate(new Date(`${date}T12:00:00.000Z`), {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

/** The famous singers and the days, and a sentence that stays in English until
 *  it is worded without a dash (lib/i18n/catalog-rules.ts). */
const GIVEN = [
  TWIN,
  UNDRAWN,
  ...['2026-08-01', '2026-08-03', '2026-08-05'].map(dayOf),
  'Kept on your account — every one, on every device you sing on.',
]

describe('the voice in Settings, turned', () => {
  it.each(Object.entries(VOICE))('%s', async (_, reach) => {
    await reach(draw)

    const at = '[data-tour="settings.voice-constellation"]'
    expect(leftBehind(document.querySelector(at) as Element, GIVEN)).toEqual(
      NOTHING,
    )
  })

  it.each(Object.entries(PORTRAIT))(
    'at its full size: %s',
    async (_, reach) => {
      await reach(draw)

      expect(leftBehind(screen.getByRole('dialog'), GIVEN)).toEqual(NOTHING)
    },
  )

  it.each<[keyof typeof VOICE_DONE, () => string]>([
    ['one kept', () => VOICE_SECTION.keptOne],
    ['several kept', () => VOICE_SECTION.kept(2)],
    ['a card there is none of', () => VOICE_SECTION.noCard],
    ['a card saved, and its link copied', () => VOICE_SECTION.cardSaved],
    // Its dash keeps this one out of the messages, so it stays in English.
    [
      'a card saved, its link not copied',
      () => 'Card saved. The link did not copy here — use Copy link for that.',
    ],
    ['the link copied', () => VOICEPRINT.linkCopied],
    ['the link not copied', () => VOICEPRINT.linkNotCopied],
  ])('the word after it: %s', async (what, message) => {
    setAppLocale('en-XA')

    await VOICE_DONE[what](draw)

    expect(await toasts()).toEqual([inPseudo(message)])
  })
})

describe('the walk', () => {
  it('asked for every message', () => {
    expect(neverAsked('i18n:voice-section')).toEqual([])
  })
})
