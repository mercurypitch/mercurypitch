// ============================================================
// The TV chooser and its Settings group in the pseudo-language
// ============================================================
//
// Every word the TV's sheet and the TV group in Settings write themselves
// comes through the language layer (tv.messages.ts), so a page in the
// pseudo-language shows none of it in plain English. What they still show
// is the TV's own name, as the TV gives it, named where it is asserted. A
// TV with no name is named by a message, inside the messages that name its
// Forget and its choices, so the sweep is the one that reads a message
// within a message (src/tests/helpers/pseudo-sweep.ts).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { setAudioRouteForTests } from '@/stores/audio-route-store'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import type { FakeTv } from './fake-tv.fixture'
import { fakeTv } from './fake-tv.fixture'
import { installTvChoice, resetTvChoice } from './tv-choice'
import { reloadTvMemoryForTests, rememberTv } from './tv-memory'
import { TvChoiceSheet } from './TvChoiceSheet'
import { TvSettingsGroup } from './TvSettingsGroup'

const PSEUDO = /^⟦.*⟧$/su
const LG = 'LG webOS TV OLED48C24LA'
const WAIT_MS = 500

let view: RenderedShell | null = null
let stop: (() => void) | null = null
let tv: FakeTv

function sheet(): HTMLElement | null {
  return document.body.querySelector<HTMLElement>('[data-testid="tv-choice"]')
}

/** The sheet up for a TV that connects, named or never named. */
async function connect(name: string | null): Promise<void> {
  tv.connect()
  if (name !== null) setAudioRouteForTests('airplay', name)
  await vi.advanceTimersByTimeAsync(name === null ? WAIT_MS : 0)
}

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
  reloadTvMemoryForTests()
  setAudioRouteForTests('speaker', 'Speaker')
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  setAppLocale('en-XA')
  tv = fakeTv({ last: 'stage' })
  stop = installTvChoice(tv.device, { waitMs: WAIT_MS })
})

afterEach(() => {
  view?.unmount()
  view = null
  stop?.()
  stop = null
  resetTvChoice()
  setAudioRouteForTests(null)
  localStorage.clear()
  reloadTvMemoryForTests()
  setAppLocale('en')
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('the TV sheet in the pseudo-language', () => {
  it("asks what a TV by its name shows in the layer's words", async () => {
    view = renderShell(() => <TvChoiceSheet />)
    await connect(LG)

    expect(sheet()?.querySelector('h2')?.textContent).toMatch(PSEUDO)
    expect(sheet()?.querySelector('.mp-keep__fact')?.textContent).toMatch(
      PSEUDO,
    )
    expect(plainEnglish(document.body)).toEqual([])
  })

  it("asks what a TV with no name shows in the layer's words", async () => {
    view = renderShell(() => <TvChoiceSheet />)
    await connect(null)

    expect(sheet()?.querySelector('.mp-keep__fact')?.textContent).toMatch(
      PSEUDO,
    )
    expect(plainEnglish(document.body)).toEqual([])
  })
})

describe('the TV group in Settings in the pseudo-language', () => {
  it("names each remembered TV's answers in the layer's words", async () => {
    rememberTv(LG, 'stage')
    rememberTv(null, 'lyrics')
    view = renderShell(() => <TvSettingsGroup />)
    await vi.advanceTimersByTimeAsync(0)
    const forgets = [
      ...view.container.querySelectorAll('[data-testid="tv-forget"]'),
    ]

    for (const forget of forgets) {
      expect(forget.textContent).toMatch(PSEUDO)
      expect(forget.getAttribute('aria-label')).toMatch(PSEUDO)
    }
    // The TV's own name, as its row's label.
    expect(plainEnglish(view.container)).toEqual([LG])
    expect(plainEnglish(view.container, { names: [LG] })).toEqual([])
  })

  it("says what happens before any TV is remembered in the layer's words", async () => {
    view = renderShell(() => <TvSettingsGroup />)
    await vi.advanceTimersByTimeAsync(0)

    expect(
      view.container.querySelector('[data-settings-row="tv-none"]')
        ?.textContent,
    ).toMatch(PSEUDO)
    expect(plainEnglish(view.container)).toEqual([])
  })
})
