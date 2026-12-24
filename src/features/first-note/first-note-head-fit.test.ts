// ============================================================
// First note's head: the chip, the song and the countdown apart
// ============================================================
//
// The chip, the song's name with its credit, and the countdown stand one
// under the other at places of their own, so a line more in one of them
// runs into the next. The longest example title took two lines on every
// phone up to 375 px wide and the countdown's bar ran through its credit;
// at 320 px the Spanish "Came in high" broke in two over the title. jsdom
// lays nothing out, so this works the head out from the two stylesheets,
// with the words' widths as measured in the app's Inter.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FIRST_NOTE_SONGS } from './first-note-songs'

const folder = 'src/features/first-note'
const read = (file: string): string =>
  readFileSync(`${folder}/${file}`, 'utf8').replace(/\/\*[\s\S]*?\*\//gu, '')
const ROOM = read('FirstNoteRoom.module.css')
const STAGE = read('StageScene.module.css')

const SHORT = '@media (max-height: 700px)'
/** Px of Inter 600 at 15 px, each example song's title. */
const TITLE_PX: Record<string, number> = {
  'Goodbye to Spring': 134.9,
  "I'll Be Right Behind You, Josephine": 250,
  'Nothing in the Dark': 139.5,
}
/** "Has entrado por encima" in Inter 600 at 14 px, the chip's widest words. */
const WIDEST_CHIP = 161.4
const CHIP_SIDES = 2 * (15 + 1)

/** The first px length a selector's rule gives a property; on a short phone
 *  the rule in the short phones' query, where it has one. */
function px(css: string, selector: string, property: string, short = false) {
  const [base, query] = css.split(SHORT)
  const from = (part: string): number | undefined => {
    const rule = [...part.matchAll(/([^{}]+)\{([^{}]*)\}/gu)].find(
      ([, written]) => written.trim() === selector,
    )
    const value = new RegExp(`(?:^|;)\\s*${property}:\\s*([^;]+);`, 'u').exec(
      rule?.[2] ?? '',
    )?.[1]
    const lengths = [...(value ?? '').matchAll(/(\d+(?:\.\d+)?)px/gu)]
    return lengths.length === 0 ? undefined : Number(lengths.at(-1)?.[1])
  }
  const found = (short ? from(query) : undefined) ?? from(base)
  if (found === undefined) throw new Error(`no ${property} on ${selector}`)
  return found
}

/** Between the two sides a rule leaves on a phone this wide. */
const roomFor = (selector: string, phone: number): number =>
  phone - px(ROOM, selector, 'left') - px(ROOM, selector, 'right')

describe("First note's head on a small phone", () => {
  it.each([320, 360, 375, 390])(
    "keeps the example songs' titles to one line at %i px",
    (phone) => {
      const titles = FIRST_NOTE_SONGS.map((song) => song.title)
      expect(Object.keys(TITLE_PX).toSorted()).toEqual(titles.toSorted())
      for (const title of titles) {
        expect(TITLE_PX[title], title).toBeLessThanOrEqual(
          roomFor('.song', phone),
        )
      }
    },
  )

  it.each([
    ['tall', false],
    ['short', true],
  ])('starts the countdown under the song on a %s phone', (_, short) => {
    const line = 15 * 1.25
    const credit = px(ROOM, '.song', 'gap') + 12 * 1.25
    const top = px(ROOM, '.song', 'top', short)
    const countdown = px(STAGE, '.countdown', 'top', short)
    // An example song: its title and its credit.
    expect(top + line + credit).toBeLessThanOrEqual(countdown)
    // A singer's own: two lines at most, and no credit.
    expect(ROOM).toMatch(/\.songTitle \{[^}]*-webkit-line-clamp: 2;/u)
    expect(top + 2 * line).toBeLessThanOrEqual(countdown)
  })

  it("keeps the chip's widest words to one line at 320 px", () => {
    expect(WIDEST_CHIP + CHIP_SIDES).toBeLessThanOrEqual(roomFor('.head', 320))
  })
})
