// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://dev.example/tv?debug=1"}
// ============================================================
// Party TV page with ?debug=1 — a song, its numbers, and the thanks
// ============================================================

import { afterAll, afterEach, beforeAll, describe, expect, it, vi, } from 'vitest'
import { cutFor, endSong, foot, heard, lines, openTvPage, pass, press, screenNow, singNext, } from './testing/tv-page'

const THANKS = 'Thank you, the numbers are here.'

beforeAll(openTvPage)
afterEach(async () => {
  await pass(25_000)
  heard.length = 0
})
afterAll(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('a TV that measures', () => {
  it('says how the song goes, and what the singer costs it', async () => {
    await singNext('a')
    lines()
    await pass(4000)
    const going = lines().filter((line) => line.startsWith('pace'))
    expect(going).toHaveLength(2)
    expect(going[0]).toContain('lane 2.0, browser 4.0')
    press('ArrowLeft')
    await pass(2100)
    expect(lines().filter((line) => /^(singer|pace)/.test(line))).toEqual([
      expect.stringMatching(/^pace \|/),
      'singer heard after 300 ms',
      expect.stringMatching(/^pace after singer on \|/),
    ])
    endSong()
  })

  it('tells the room that the song is over, then the numbers, and then says thank you', async () => {
    await singNext('b')
    await pass(3000)
    lines()
    endSong()
    await pass(560)
    const said = lines()
    expect(said.filter((line) => /^song \||ended/.test(line))).toEqual([
      '(ended)',
      expect.stringMatching(/^song \| \d/),
      // Nobody has turned the singer off since the song before.
      expect.stringMatching(/^song \| singer on 1x/),
    ])
    expect(screenNow()).toBe('score')
    expect(foot()).toMatchObject({ text: '' })
    await pass(200)
    expect(foot()).toEqual({ text: THANKS, isThanks: true, hasButtons: false })
    // The one who sings next needs the buttons.
    await singNext('c')
    expect(foot()).toMatchObject({ text: '', hasButtons: true })
    endSong()
  })

  it('has its numbers through after a break of the line at the end', async () => {
    await singNext('d')
    await pass(3000)
    lines()
    await cutFor(4000, endSong)
    expect(lines().filter((line) => line.startsWith('song |'))).toHaveLength(2)
    expect(foot().text).toBe(THANKS)
  })

  it('leaves the party its words when somebody presses on and on', async () => {
    await singNext('e')
    await pass(3000)
    for (let n = 0; n < 15; n += 1) {
      press(n % 2 === 0 ? 'ArrowLeft' : 'Escape')
      await pass(800)
    }
    endSong()
    await pass(15_000)
    expect(heard.filter(({ isRefused }) => isRefused)).toEqual([])
    expect(lines().filter((line) => line.startsWith('song |'))).toHaveLength(2)
  })
})
