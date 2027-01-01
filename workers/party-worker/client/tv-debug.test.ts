// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://dev.example/tv?debug=1"}
// ============================================================
// Party TV page with ?debug=1 — a song, its numbers, and the thanks
// ============================================================

import { afterAll, afterEach, beforeAll, describe, expect, it, vi, } from 'vitest'
import { click, cutFor, endSong, failSong, foot, heard, lines, openTvPage, pass, pauseFor, press, screenNow, singNext, skipSong, standFor, } from './testing/tv-page'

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
    // What the page did for the singer counts to the press, 36 ms of it.
    expect(lines().filter((line) => /^(singer|pace)/.test(line))).toEqual([
      expect.stringMatching(/^pace \|.* singer 0\.0 \|/),
      'singer heard after 336 ms',
      expect.stringMatching(/^pace after singer on \|.* singer 0\.3 \|/),
    ])
    endSong()
  })

  it('says when the song’s sound had a gap, and nothing in a pause', async () => {
    await singNext('gap')
    await pass(4000)
    lines()
    await standFor(300)
    await pass(1700)
    const paces = (): string[] =>
      lines().filter((line) => line.startsWith('pace'))
    expect(paces()).toEqual([expect.stringMatching(/sound lost 300 ms$/)])
    await pass(1000)
    await pauseFor(7000)
    // What came before the pause, and no more.
    expect(paces()).toHaveLength(1)
    await pass(4100)
    expect(paces()).toEqual([
      expect.stringMatching(/sound lost 0 ms$/),
      expect.stringMatching(/sound lost 0 ms$/),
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
      expect.stringMatching(/^song \| singer on 1x: .*, page busy 36 ms, /),
    ])
    expect(screenNow()).toBe('score')
    expect(foot()).toMatchObject({ text: '' })
    await pass(200)
    expect(foot()).toEqual({ text: THANKS, isThanks: true, hasButtons: false })
    await pass(5000)
    expect(lines()).toEqual([])
    // The one who sings next needs the buttons.
    await singNext('c')
    expect(foot()).toMatchObject({ text: '', hasButtons: true })
    endSong()
  })

  it('has its numbers through after a break of the line at the end', async () => {
    await singNext('d')
    await pass(3000)
    lines()
    // Longer than the page goes on trying.
    await cutFor(70_000, endSong)
    expect(lines().filter((line) => line.startsWith('song |'))).toHaveLength(2)
    expect(foot().text).toBe(THANKS)
  })

  it('counts nothing of a song that failed, and waits for the room', async () => {
    await singNext('fails')
    await pass(3000)
    await pauseFor(2000)
    await pass(3000)
    lines()
    await cutFor(9000, failSong)
    expect(lines().filter((line) => line.startsWith('song |'))).toEqual([
      expect.stringContaining(' | sound lost 0 ms | '),
      expect.stringMatching(/ sound lost 0 ms$/),
    ])
  })

  it('says thank you in the lobby too, after a song somebody skipped', async () => {
    await singNext('skipped')
    await pass(3000)
    skipSong()
    await pass(900)
    expect(screenNow()).toBe('idle')
    expect(foot()).toEqual({ text: THANKS, isThanks: true, hasButtons: false })
  })

  it('leaves the party its words when the singer goes on and off, on and off', async () => {
    await singNext('e')
    await pass(1000)
    click('off')
    await pass(6000)
    heard.length = 0
    // On, and with Back off again. All that is in the log too, and so much the
    // room wouldn't take.
    for (let n = 0; n < 30; n += 1) {
      press(n % 2 === 0 ? 'ArrowLeft' : 'Escape')
      await pass(400)
    }
    endSong()
    await pass(15_000)
    const sent = heard.map(({ message }) => message.t)
    expect(sent.filter((t) => t === 'original')).toHaveLength(30)
    expect(sent).toContain('ended')
    expect(heard.filter(({ isRefused }) => isRefused)).toEqual([])
    expect(lines().filter((line) => line.startsWith('song |'))).toHaveLength(2)
  })
})
