// ============================================================
// The empty Analysis page, and where its one way out goes
// ============================================================
//
// With nothing recorded, the picker names where a full vocal comes from and
// offers a way there. On the web a phone is sent to Karaoke Night, a page of
// its own, and a wider screen to the Karaoke tab. A native build ships no
// Karaoke Night page: its link left the app for a page that is not in it. So
// a native build goes to the Karaoke tab at every width, and draws no link
// out at all.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TAB_ANALYSIS, TAB_KARAOKE } from '@/features/tabs/constants'
import { KARAOKE_NIGHT_PATH } from '@/lib/karaoke-night-link'
import type * as NativeBuild from '@/lib/native-build'
import { activeTab, setActiveTab } from '@/stores'
import { TakePicker } from './TakePicker'
import type { AnalysisTake } from './takes'

/** The build and the width: the web on a desk, until a case says otherwise. */
const env = vi.hoisted(() => ({ native: false, narrow: false }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  get IS_NATIVE_BUILD() {
    return env.native
  },
}))
vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isNarrow: () => env.narrow,
}))

/** The one take a new singer has: the microphone, now. */
const LIVE: AnalysisTake = {
  id: 'live',
  source: 'live',
  capability: 'audio',
  title: 'Sing now',
  subtitle: 'Live microphone',
  createdAt: Number.MAX_SAFE_INTEGER,
}

/** A song already separated, so the picker has something real to offer. */
const SONG: AnalysisTake = {
  id: 'uvr:one',
  source: 'uvr',
  capability: 'audio',
  title: 'One song',
  subtitle: 'Server',
  createdAt: 1,
}

function picker(
  build: { native: boolean; narrow: boolean },
  takes: AnalysisTake[] = [LIVE],
): void {
  env.native = build.native
  env.narrow = build.narrow
  render(() => (
    <TakePicker takes={takes} selectedId="live" onSelect={() => undefined} />
  ))
}

/** Every link on the page that leaves it for another document. */
function linksOut(): string[] {
  return [...document.querySelectorAll('a[href]')]
    .map((link) => link.getAttribute('href') ?? '')
    .filter((href) => !href.startsWith('#'))
}

const emptyLine = (): string =>
  (document.querySelector('p')?.textContent ?? '').replace(/\s+/gu, ' ').trim()

beforeEach(() => {
  setActiveTab(TAB_ANALYSIS)
})

afterEach(() => {
  cleanup()
  env.native = false
  env.narrow = false
})

describe('the empty Analysis page on the web', () => {
  it('sends a phone to Karaoke Night, a page of its own', () => {
    picker({ native: false, narrow: true })

    const link = screen.getByRole('link', { name: 'Open Karaoke Night' })
    expect(link.getAttribute('href')).toBe(KARAOKE_NIGHT_PATH)
    expect(emptyLine()).toContain('separate a song in Karaoke Night to')
    expect(screen.queryByRole('button', { name: 'Open Karaoke' })).toBeNull()
  })

  it('sends a wider screen to the Karaoke tab', () => {
    picker({ native: false, narrow: false })

    fireEvent.click(screen.getByRole('button', { name: 'Open Karaoke' }))

    expect(activeTab()).toBe(TAB_KARAOKE)
    expect(emptyLine()).toContain('separate a song in Karaoke to')
    expect(linksOut()).toEqual([])
  })
})

describe('the empty Analysis page in a native build', () => {
  it.each([
    { width: 'a phone', narrow: true },
    { width: 'a tablet', narrow: false },
  ])('opens the Karaoke tab from $width', ({ narrow }) => {
    picker({ native: true, narrow })

    fireEvent.click(screen.getByRole('button', { name: 'Open Karaoke' }))

    expect(activeTab()).toBe(TAB_KARAOKE)
  })

  it('draws no link out of the app, and never names Karaoke Night', () => {
    picker({ native: true, narrow: true })

    expect(linksOut()).toEqual([])
    expect(screen.queryByRole('link')).toBeNull()
    expect(document.body.textContent).not.toMatch(/Karaoke Night/u)
    expect(emptyLine()).toContain('separate a song in Karaoke to')
  })
})

describe('with a take to analyze', () => {
  it.each([
    { build: 'the web', native: false },
    { build: 'a native build', native: true },
  ])('offers no way out in $build', ({ native }) => {
    picker({ native, narrow: true }, [LIVE, SONG])

    expect(screen.queryByText(/Nothing recorded yet/u)).toBeNull()
    expect(screen.queryByRole('button', { name: 'Open Karaoke' })).toBeNull()
    expect(linksOut()).toEqual([])
  })
})
