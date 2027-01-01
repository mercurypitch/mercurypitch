import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// maff, 1 January 2027: a page of questions came up over One song, which
// played on behind it. The browser test (onboarding-one-song.spec.ts) opens
// what it can; these come up only after a sign-in with practice of its own, or
// with a second tab, so the line that holds them back is read here.
const APP = readFileSync('src/App.tsx', 'utf8')

describe('while One song is open', () => {
  it.each([
    'LocalProgressNotice',
    'DatabaseLifecycleNotice',
    'MicHandoffPrompt',
  ])('the app holds back %s', (name) => {
    const drawn = APP.match(new RegExp(`<${name} />`, 'g')) ?? []
    const held = new RegExp(
      `<Show when=\\{!oneSongOpen\\(\\)\\}>\\s*<${name} />\\s*</Show>`,
    )
    expect(drawn).toHaveLength(1)
    expect(APP).toMatch(held)
  })
})
