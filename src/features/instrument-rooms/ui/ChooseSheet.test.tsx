// ============================================================
// The sheet that asks which part, before a song plays
// ============================================================
//
// At a sheet's usual 68% of the screen, Play stood half under the edge of a
// phone 320 x 568 with the room's own song of two parts, and out of sight at
// 390 x 844 with a file of six. So the sheet may take the phone's height, and
// Play stays at its foot while the rows scroll. jsdom lays nothing out, so
// the rules are read from the stylesheets as written, and the sheet is drawn
// to see that it has them.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { isPitchedMidiSongTrack } from '@/lib/midi-song'
import { guitarPieces } from '../guitar/guitar-pieces'
import { ChooseSheet, partName } from './ChooseSheet'
import styles from './room-ui.module.css'

const rulesOf = (path: string): string =>
  readFileSync(path, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//gu, '')
    .replace(/\s+/gu, ' ')

const ROOM = rulesOf('src/features/instrument-rooms/ui/room-ui.module.css')
const SHEET = rulesOf('src/components/mobile/Sheet.module.css')

/** What the first rule for `selector` says for `property`. */
const saidOf = (css: string, selector: string, property: string): string => {
  const body = css.split(`${selector} {`)[1]?.split('}')[0] ?? ''
  return (
    body
      .split(';')
      .map((line) => line.trim())
      .find((line) => line.startsWith(`${property}:`))
      ?.slice(property.length + 1)
      .trim() ?? ''
  )
}

beforeEach(() => {
  const [song] = guitarPieces()
  render(() => (
    <ChooseSheet
      isOpen
      close={() => undefined}
      song={song}
      hands={null}
      parts={song.song.tracks.filter(isPitchedMidiSongTrack)}
      onHands={() => undefined}
      onPart={() => undefined}
      onUnderneath={() => undefined}
      onPlay={() => undefined}
    />
  ))
})

afterEach(cleanup)

describe('the sheet that asks which part to play', () => {
  it('may take the height of any phone', () => {
    expect(screen.getByTestId('sheet-panel').classList).toContain(
      styles.choosePanel,
    )
    expect(saidOf(ROOM, '.choosePanel', '--sheet-max-h')).toBe(
      'calc(100dvh - var(--safe-top, 0px) - 8px)',
    )
  })

  it('keeps Play at its foot while the rows scroll, however many there are', () => {
    const foot = screen.getByTestId('room-choose-play').parentElement!
    expect(foot.classList).toContain(styles.sheetFoot)
    // The last thing in the sheet, so nothing comes after it at the end.
    expect(foot.nextElementSibling).toBeNull()
    expect(screen.getByTestId('sheet-panel').contains(foot)).toBe(true)
    expect(saidOf(ROOM, '.sheetFoot', 'position')).toBe('sticky')
  })

  it('covers the rows beneath the foot, down to the edge of the screen', () => {
    // The gutter below is the panel's own, whatever a phone adds to it.
    expect(saidOf(SHEET, '.panel', 'padding')).toBe(
      '8px var(--sheet-gutter-right) var(--sheet-gutter-bottom) var(--sheet-gutter-left)',
    )
    const past = 'calc(-1 * var(--sheet-gutter-bottom, 18px))'
    expect(saidOf(ROOM, '.sheetFoot', 'bottom')).toBe(past)
    expect(saidOf(ROOM, '.sheetFoot', 'margin')).toContain(past)
    expect(saidOf(ROOM, '.sheetFoot', 'padding')).toContain(
      'var(--sheet-gutter-bottom, 18px)',
    )
    expect(saidOf(ROOM, '.sheetFoot', 'background')).toBe(
      saidOf(SHEET, '.panel', 'background'),
    )
  })

  it('says with a line over the foot that rows go on beneath it', () => {
    expect(saidOf(ROOM, '.sheetFoot', 'border-top')).toBe(
      '1px solid var(--sheet-border, var(--glass-border))',
    )
  })

  it('stops a row that takes the focus above the foot', () => {
    expect(saidOf(ROOM, '.choosePanel', 'scroll-padding-bottom')).toBe(
      'calc(65px + var(--sheet-gutter-bottom))',
    )
  })
})

describe('the name of a part', () => {
  it("is the app's word in its own song, and the file's in a player's", async () => {
    const [ours] = guitarPieces()
    const named = (sourceKey: string) =>
      ours.song.tracks.map((track) => partName({ ...ours, sourceKey }, track))
    await loadLocale('fr')
    setAppLocale('fr')
    expect(named(ours.sourceKey)).toEqual(['Guitare', 'Basse', 'Batterie'])
    expect(named('file:0123')).toEqual(['Guitar', 'Bass', 'Drums'])
    setAppLocale('en')
  })
})
