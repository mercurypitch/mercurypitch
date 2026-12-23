// ============================================================
// The song list's and the track picker's Close: named, and a finger wide
// ============================================================
//
// Both drew a bare 14 px cross in a 22 px button with no name: a screen
// reader said "button", and on a phone it was half the 44 px a press needs.
// jsdom lays nothing out, so the size is held as the stylesheet writes it.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { SavedMidiSong } from '@/stores/saved-midi-songs-store'
import { MidiSongSelectModal } from './MidiSongSelectModal'
import { MidiTrackPickerModal } from './MidiTrackPickerModal'

afterEach(cleanup)

describe("the pickers' Close", () => {
  it('is named, and closes the list of songs', () => {
    const onClose = vi.fn()
    render(() => (
      <MidiSongSelectModal
        prefix="fn"
        melodies={() => []}
        savedSongs={() => []}
        selectedId={() => null}
        onClose={onClose}
        onPickMelody={() => undefined}
        onPickSaved={() => undefined}
        onOpenTracks={() => undefined}
        onDeleteSaved={() => undefined}
      />
    ))

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('is named, and closes the track picker', () => {
    const onClose = vi.fn()
    const song = { name: 'Canon in D', tracks: [] } as unknown as SavedMidiSong
    render(() => (
      <MidiTrackPickerModal
        song={() => song}
        prefix="fn"
        radioName="score-track"
        pendingScoreId={() => ''}
        setPendingScoreId={() => undefined}
        pendingBackingIds={() => new Set<string>()}
        setPendingBackingIds={() => undefined}
        onApply={() => undefined}
        onClose={onClose}
      />
    ))

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

describe('on a touch screen', () => {
  const css = readFileSync(
    resolve('src/components/shared/MidiTrackPickerModal.module.css'),
    'utf8',
  ).replace(/\/\*[\s\S]*?\*\//gu, '')
  const coarse = css.slice(css.indexOf('@media (pointer: coarse)'))
  /** The body of the rule whose selectors include `selector`. */
  const bodyFor = (selector: string): string =>
    [...coarse.matchAll(/([^{}]+)\{([^{}]*)\}/gu)]
      .filter(([, head]) => head!.includes(`:global(${selector})`))
      .map(([, , body]) => body)
      .join('\n')

  it.each(['.fn-modal-close', '.gp-modal-close'])(
    'gives %s a 44 px press',
    (selector) => {
      expect(css).toContain('@media (pointer: coarse)')
      expect(bodyFor(selector)).toMatch(/\smin-width: 44px;/u)
      expect(bodyFor(selector)).toMatch(/\smin-height: 44px;/u)
    },
  )

  it("gives an imported song's Tracks one too", () => {
    expect(bodyFor('.gp-track-btn')).toMatch(/\smin-height: 44px;/u)
  })
})
