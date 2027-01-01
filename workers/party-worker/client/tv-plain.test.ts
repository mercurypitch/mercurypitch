// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://dev.example/tv"}
// ============================================================
// Party TV page as everybody opens it — not a word about itself
// ============================================================

import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import { endSong, foot, heard, openTvPage, pass, screenNow, singNext, } from './testing/tv-page'

beforeAll(openTvPage)
afterAll(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('sends no log and no numbers', async () => {
  await singNext('a')
  await pass(5000)
  endSong()
  await pass(5000)
  expect(screenNow()).toBe('score')
  expect(heard.map(({ message }) => message.t)).toContain('ended')
  expect(heard.map(({ message }) => message.t)).not.toContain('log')
  expect(foot().text).toBe('')
})
