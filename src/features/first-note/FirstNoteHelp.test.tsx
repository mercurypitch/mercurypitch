// First note's "?" sheet: what a round is, and what a song needs, with the
// rules' own numbers. The sheet says them in words, so the rules stay out of
// the room's load; this holds the two together.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { untranslatedText } from '@/lib/i18n/testing'
import { ENTRY_GAP_SEC, SHORT_BREATH_SEC } from './entry-rules'
import { OWN_SONG_MIN_ENTRIES } from './first-note-rules'
import { FirstNoteHelp } from './FirstNoteHelp'

afterEach(cleanup)

describe("First note's help", () => {
  it('says what a round is, in its order', () => {
    render(() => <FirstNoteHelp isOpen close={() => undefined} />)
    const sheet = screen.getByTestId('first-note-help-sheet')
    const steps = [...sheet.querySelectorAll('ol li')].map((step) =>
      step.textContent?.replace(/^\d/u, ''),
    )
    expect(steps).toEqual([
      'The band plays a song, without its singer.',
      'It counts in and stops where the singer comes in.',
      "Sing the singer's first note. Any octave counts.",
      'Hold it until it lands in the light, and the song carries on.',
    ])
  })

  it("says what a song needs, with the rules' own numbers", () => {
    render(() => <FirstNoteHelp isOpen close={() => undefined} />)
    const sheet = screen.getByTestId('first-note-help-sheet')
    expect(sheet.textContent).toContain(`${ENTRY_GAP_SEC} seconds or more`)
    expect(screen.getByTestId('first-note-help-few').textContent).toContain(
      `at least ${OWN_SONG_MIN_ENTRIES} such places`,
    )
    expect(screen.getByTestId('first-note-help-few').textContent).toContain(
      `${SHORT_BREATH_SEC} seconds or more`,
    )
  })

  it('closes from its close button', () => {
    const close = vi.fn()
    render(() => <FirstNoteHelp isOpen close={close} />)
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(close).toHaveBeenCalledTimes(1)
  })

  it('plays the demo from "See how it works", where the room has one', () => {
    const watch = vi.fn()
    render(() => (
      <FirstNoteHelp isOpen close={() => undefined} onWatch={watch} />
    ))
    const button = screen.getByTestId('first-note-help-watch')
    expect(button.textContent).toBe('See how it works')
    fireEvent.click(button)
    expect(watch).toHaveBeenCalledTimes(1)
  })

  it('offers no demo where the room has none', () => {
    render(() => <FirstNoteHelp isOpen close={() => undefined} />)
    expect(screen.queryByTestId('first-note-help-watch')).toBeNull()
  })

  it('says its own words through the language layer, as the pseudo-language shows', () => {
    setAppLocale('en-XA')
    render(() => (
      <FirstNoteHelp isOpen close={() => undefined} onWatch={() => undefined} />
    ))
    const sheet = screen.getByTestId('first-note-help-sheet')
    expect(sheet.querySelector('h2')?.textContent).toMatch(/^⟦.*⟧$/su)
    expect(screen.getByTestId('first-note-help-few').textContent).toMatch(
      new RegExp(`^⟦\\D*${OWN_SONG_MIN_ENTRIES}\\D.*⟧$`, 'su'),
    )
    // The demo's button is the demo kit's words (demo-words.messages.ts),
    // in the layer too.
    expect(screen.getByTestId('first-note-help-watch').textContent).toMatch(
      /^⟦.*⟧$/su,
    )
    expect(untranslatedText(document.body)).toEqual([])
  })
})
