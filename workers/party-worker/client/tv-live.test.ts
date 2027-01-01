// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://mercurypitch.com/tv?debug=1"}
// ============================================================
// Party TV page with ?debug=1 on the live site — the log, and no numbers
// ============================================================

import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import { endSong, foot, lines, openTvPage, pass, screenNow, singNext, } from './testing/tv-page'

beforeAll(openTvPage)
afterAll(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('sends its log, measures nothing and has nothing to thank for', async () => {
  await singNext('a')
  await pass(5000)
  endSong()
  await pass(3000)
  const said = lines()
  expect(said).toContain('load a, example')
  expect(said.filter((line) => /^(pace|song)/.test(line))).not.toContainEqual(
    expect.stringMatching(/^(pace|song \|)/),
  )
  expect(screenNow()).toBe('score')
  expect(foot().text).toBe('')
})
