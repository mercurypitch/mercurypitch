// ============================================================
// Licenses and credits: the app's own notice, and what it changed
// ============================================================
//
// The list opens on the app itself: its name, whose it is, the GNU short
// notice for the AGPL in the license's own words, and where its source is,
// as words with no link in them. The row under the notice opens the whole
// license, which the build stores with the other texts. A song the app
// changed says what was changed, under its credit. The shell's stack and
// screens are real; the read is a stand-in at fetch, the platform at
// Capacitor and the build's commit at its constant.

import type * as CapacitorCore from '@capacitor/core'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TAB_SINGING } from '@/features/tabs/constants'
import type * as DefaultsModule from '@/lib/defaults'
import { setActiveTab } from '@/stores/ui-store'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { pushScreen, pushSettingsScreen, resetRunShell, } from '../run-shell-store'
import { ShellScreens } from '../ShellScreens'
import type * as DeviceFactsModule from './device-facts'
import { resetNoticesForTests } from './licenses-list'

vi.mock('./device-facts', async (importOriginal) => ({
  ...(await importOriginal<typeof DeviceFactsModule>()),
  loadDeviceFacts: vi.fn(async () => ({
    model: 'iPhone17,3',
    system: 'iOS 26.0',
    version: '0.6.0 (380)',
  })),
}))

vi.mock('@capacitor/core', async (importOriginal) => {
  const actual = await importOriginal<typeof CapacitorCore>()
  return {
    ...actual,
    Capacitor: { ...actual.Capacitor, getPlatform: () => 'ios' },
  }
})

/** The commit the build compiled in: a short hash, or "unknown" without git. */
const build = vi.hoisted(() => ({ commit: '1a2b3c4' }))
vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof DefaultsModule>()),
  get COMMIT_SHA() {
    return build.commit
  },
}))

/** The repository's own LICENSE: the text the build stores for the app. */
const AGPL = readFileSync(
  resolve(import.meta.dirname, '../../../../../LICENSE'),
  'utf8',
)

/** Words with their line breaks and runs of spaces made single spaces. */
const words = (text: string): string => text.replace(/\s+/g, ' ').trim()

/**
 * The GNU short notice as the license's "How to Apply" gives it: the three
 * paragraphs from "This program is free software" to the address.
 */
function shortNotice(): string[] {
  const start = AGPL.indexOf('    This program is free software')
  const end = AGPL.indexOf('<https://www.gnu.org/licenses/>.', start)
  return AGPL.slice(start, end + '<https://www.gnu.org/licenses/>.'.length)
    .split(/\n\s*\n/)
    .map(words)
}

const NOTICES = {
  version: 1,
  app: {
    name: 'Mercury Pitch',
    holder: 'Irchiinnuss',
    years: '2026',
    license: 'AGPL-3.0-or-later',
    source: 'github.com/mercurypitch/mercurypitch',
    text: 't-agpl',
  },
  entries: [
    {
      id: 'npm:example-lib@1.2.3',
      group: 'libraries',
      name: 'example-lib',
      version: '1.2.3',
      license: 'MIT',
      texts: ['t-mit'],
    },
    {
      id: 'song:2',
      group: 'songs',
      name: 'An Example Song',
      by: 'An Example Artist',
      license: 'CC-BY-4.0',
      licenseName: 'CC BY 4.0',
      url: 'https://example.com/song',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      changes:
        'Split into a vocal and a backing track, mixed down to mono and encoded as AAC.',
      texts: ['t-mit'],
    },
  ],
  texts: {
    't-mit': 'MIT License\n\nCopyright (c) An Example Author\n',
    't-agpl': AGPL,
  },
}

let view: RenderedShell | null = null

async function settle(): Promise<void> {
  for (let i = 0; i < 6; i += 1) {
    await new Promise((done) => {
      setTimeout(done, 0)
    })
  }
}

function q<T extends Element = HTMLElement>(selector: string): T | null {
  return document.querySelector<T>(selector)
}

function notice(): HTMLElement | null {
  return q('[data-testid="licenses-app"]')
}

async function openList(): Promise<void> {
  pushSettingsScreen()
  pushScreen('licenses')
  await settle()
}

beforeEach(() => {
  build.commit = '1a2b3c4'
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>(
      async () =>
        new Response(JSON.stringify(NOTICES), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    ),
  )
  // A long text draws its first stretch with the screen, the rest a frame
  // at a time; these tests read only the first.
  vi.stubGlobal('requestAnimationFrame', () => 0)
  vi.stubGlobal('cancelAnimationFrame', () => undefined)
  setActiveTab(TAB_SINGING)
  resetRunShell()
  resetNoticesForTests()
  view = renderShell(() => <ShellScreens />)
})

afterEach(() => {
  view?.unmount()
  view = null
  resetRunShell()
  resetNoticesForTests()
  vi.unstubAllGlobals()
})

describe("Licenses and credits: the app's own notice", () => {
  it('opens on the app and whose it is, before anything it ships from others', async () => {
    // Act
    await openList()

    // Assert
    const screen = q('[data-testid="licenses-screen"]')
    expect(screen?.firstElementChild).toBe(notice())
    expect(notice()?.querySelector('h2')?.textContent).toBe('Mercury Pitch')
    expect(notice()?.textContent).toContain('Copyright © 2026 Irchiinnuss')
  })

  it("gives the GNU short notice in the license's own words, warranty and all", async () => {
    // Act
    await openList()

    // Assert
    const paragraphs = [...(notice()?.querySelectorAll('p') ?? [])].map(
      (paragraph) => words(paragraph.textContent ?? ''),
    )
    expect(shortNotice()).toHaveLength(3)
    for (const paragraph of shortNotice()) {
      expect(paragraphs).toContain(paragraph)
    }
    expect(words(notice()?.textContent ?? '')).toContain(
      'either version 3 of the License, or (at your option) any later version.',
    )
    expect(words(notice()?.textContent ?? '')).toContain(
      'but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY',
    )
  })

  it('names its source and the build’s commit in words, with no link to tap', async () => {
    // Act
    await openList()

    // Assert
    expect(q('[data-testid="licenses-app-source"]')?.textContent).toBe(
      'Source code: github.com/mercurypitch/mercurypitch, commit 1a2b3c4',
    )
    expect(notice()?.querySelectorAll('a, [href]')).toHaveLength(0)
    expect(document.querySelectorAll('[href*="github"]')).toHaveLength(0)
  })

  it('leaves the commit out of the source line of a build that had none', async () => {
    // Arrange
    build.commit = 'unknown'

    // Act
    await openList()

    // Assert
    expect(q('[data-testid="licenses-app-source"]')?.textContent).toBe(
      'Source code: github.com/mercurypitch/mercurypitch',
    )
  })

  it('opens the whole AGPL from the row under the notice, under its name', async () => {
    // Arrange
    await openList()
    const row = q('[data-settings-row="app:license"]')
    expect(row?.textContent).toContain('GNU Affero General Public License')
    expect(row?.textContent).toContain('AGPL-3.0-or-later')

    // Act
    row?.click()
    await settle()

    // Assert
    expect(q('[data-testid="shell-pushed"]')?.getAttribute('aria-label')).toBe(
      'GNU Affero General Public License',
    )
    expect(q('[data-testid="license-text"]')?.textContent).toContain(
      'GNU AFFERO GENERAL PUBLIC LICENSE',
    )
  })

  it('draws no notice for a list whose notice lacks a part', async () => {
    // Arrange
    const { holder: _holder, ...partial } = NOTICES.app
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>(
        async () =>
          new Response(JSON.stringify({ ...NOTICES, app: partial }), {
            status: 200,
          }),
      ),
    )

    // Act
    await openList()

    // Assert
    expect(notice()).toBeNull()
    expect(q('[data-settings-row="npm:example-lib@1.2.3"]')).not.toBeNull()
  })
})

describe('Licenses and credits: what was changed in a song', () => {
  it('says what was changed under the credit, in words with no link', async () => {
    // Arrange
    await openList()

    // Act
    q('[data-settings-row="song:2"]')?.click()
    await settle()

    // Assert
    const credit = q('[data-testid="license-song-line"]')
    const changes = q('[data-testid="license-song-changes"]')
    expect(credit?.textContent).toBe(
      'An Example Song by An Example Artist, CC BY 4.0.',
    )
    expect(changes?.textContent).toBe(
      'Split into a vocal and a backing track, mixed down to mono and encoded as AAC.',
    )
    expect(credit?.nextElementSibling).toBe(changes)
    expect(changes?.querySelectorAll('a')).toHaveLength(0)
  })
})
