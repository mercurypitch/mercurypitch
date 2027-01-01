// ============================================================
// The guide voices and the singer's own, in the pseudo-language
// ============================================================
//
// The nine voices with the box of each open, in English and turned with it
// up: what is said of a voice follows, and its name stays. The dial of notes
// takes the singer's voice type from the language layer, the one word of its
// line that does yet.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('./guide-voices.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:guide-voices',
    'GUIDE_VOICES',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { VOICE_NAMES } from '@/lib/voice-names.messages'
import type { CharacterName } from '@/stores/settings-store'
import { CHARACTER_INFO, setVocalRangePreset } from '@/stores/settings-store'
import { inPseudo, leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { CharacterIcons } from './CharacterIcons'
import { NoteDial } from './NoteDial'

const VOICES = Object.keys(CHARACTER_INFO) as CharacterName[]
const NAMES = VOICES.map((voice) => CHARACTER_INFO[voice].displayName)

/** The nine voices, with the box of one of them open. */
function about(voice: CharacterName): HTMLElement {
  const { container } = render(() => <CharacterIcons />)
  const name = `About ${CHARACTER_INFO[voice].displayName}`
  fireEvent.click(screen.getByRole('button', { name }))
  return container
}

afterEach(() => {
  cleanup()
  setAppLocale('en')
  setVocalRangePreset('tenor')
})

describe('the guide voices, in the pseudo-language', () => {
  it.each(VOICES)('turns what is said of %s', (voice) => {
    expect(leftBehind(about(voice), NAMES)).toEqual(NOTHING)
  })

  it('has no message that none of these shows', () => {
    forgetAsked()
    for (const voice of VOICES) {
      about(voice)
      cleanup()
    }
    expect(neverAsked('i18n:guide-voices')).toEqual([])
  })
})

describe("the dial's line, in the pseudo-language", () => {
  it("names the singer's voice type as the app's language does", () => {
    setVocalRangePreset('baritone')
    render(() => (
      <NoteDial notes={['C3', 'E3', 'G3']} selected="E3" onChange={() => {}} />
    ))
    const line = screen.getByText(/% up your /)
    expect(line.textContent).toContain('% up your baritone range (')

    setAppLocale('en-XA')
    const said = inPseudo(() => VOICE_NAMES.nameInLine('baritone'))
    expect(line.textContent).toContain(`% up your ${said} range (`)
  })
})
