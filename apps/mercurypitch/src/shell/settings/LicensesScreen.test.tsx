// ============================================================
// Licenses and credits: the list, read when it opens, and each text
// ============================================================
//
// W10 P3. About's last row pushes the list; the list is read from the
// bundle's third-party-notices.json only then, grouped as the build wrote
// it, with this phone's frameworks only. Every entry opens its text on a
// screen of its own (Other software opens its terms outside the app), and
// Back closes the text, then the list. The shell's stack and screens are
// real; the read is a stand-in at fetch, and the platform at Capacitor.

import type * as CapacitorCore from '@capacitor/core'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TAB_SINGING } from '@/features/tabs/constants'
import { setActiveTab } from '@/stores/ui-store'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { pushed, pushScreen, pushSettingsScreen, resetRunShell, } from '../run-shell-store'
import { ShellScreens } from '../ShellScreens'
import type * as DeviceFactsModule from './device-facts'
import { stretchesOf } from './license-text'
import { NOTICES_URL, resetNoticesForTests } from './licenses-list'

vi.mock('./device-facts', async (importOriginal) => ({
  ...(await importOriginal<typeof DeviceFactsModule>()),
  loadDeviceFacts: vi.fn(async () => ({
    model: 'iPhone17,3',
    system: 'iOS 26.0',
    version: '0.6.0 (380)',
  })),
}))

const device = vi.hoisted(() => ({ platform: 'ios' }))
vi.mock('@capacitor/core', async (importOriginal) => {
  const actual = await importOriginal<typeof CapacitorCore>()
  return {
    ...actual,
    Capacitor: { ...actual.Capacitor, getPlatform: () => device.platform },
  }
})

/** The largest text, as ORT's notices file is: built only when opened. */
const LARGE = `Third party notices\n${'An example notice line.\n'.repeat(12_000)}`

/** A license laid out for a terminal: a rule, a clause wrapped at 72. */
const MPL = [
  'Example Public License Version 2.0',
  '==================================',
  '',
  '1.1. "Contributor"',
  '    means each person or legal entity that adds to the example work,',
  '    changes it, or owns a part of the work that someone else changed.',
  '',
].join('\n')

const NOTICES = {
  version: 1,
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
      id: 'npm:@example-scope/keep-example-awake@8.0.1',
      group: 'libraries',
      name: '@example-scope/keep-example-awake',
      version: '8.0.1',
      license: 'MIT',
      texts: ['t-mit'],
    },
    {
      id: 'npm:example-mpl@2.0.0',
      group: 'libraries',
      name: 'example-mpl',
      version: '2.0.0',
      license: 'MPL-2.0',
      source: 'https://example.com/example-mpl/source',
      texts: ['t-mpl'],
    },
    {
      id: 'npm:example-runtime@1.0.0',
      group: 'libraries',
      name: 'example-runtime',
      version: '1.0.0',
      license: 'MIT',
      texts: ['t-mit', 't-large'],
    },
    {
      id: 'ios:example-kit',
      group: 'phone-frameworks',
      platform: 'ios',
      name: 'Example Kit',
      version: '4.0.0',
      license: 'Apache-2.0',
      texts: ['t-apache'],
    },
    {
      id: 'android:example-library',
      group: 'phone-frameworks',
      platform: 'android',
      name: 'Example Android Library',
      license: 'Apache-2.0',
      texts: ['t-apache'],
    },
    {
      id: 'font:example-sans',
      group: 'fonts',
      name: 'Example Sans',
      license: 'OFL-1.1',
      texts: ['t-ofl'],
    },
    {
      id: 'npm:@fontsource-variable/example-serif@5.3.0',
      group: 'fonts',
      name: 'Example Serif',
      package: '@fontsource-variable/example-serif',
      version: '5.3.0',
      license: 'OFL-1.1',
      texts: ['t-ofl'],
    },
    {
      id: 'model:example',
      group: 'models',
      name: 'An example model',
      by: 'An Example Lab',
      license: 'MIT',
      texts: ['t-mit'],
    },
    {
      id: 'song:1',
      group: 'songs',
      name: 'An Example Song',
      by: 'An Example Artist',
      license: 'CC-BY-4.0',
      licenseName: 'CC BY 4.0',
      url: 'https://example.com/song',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      texts: ['t-cc'],
    },
    {
      id: 'android:example-sdk',
      group: 'other-software',
      platform: 'android',
      name: 'An Example SDK',
      version: '3.0.5',
      license: 'LicenseRef-Example-Terms',
      licenseName: 'Example Terms of Use',
      openSource: false,
      terms: 'https://example.com/terms',
    },
  ],
  texts: {
    't-mit': 'MIT License\n\nCopyright (c) An Example Author\n',
    't-mpl': MPL,
    't-apache': 'Apache License\nVersion 2.0, January 2004\n',
    't-ofl': 'SIL OPEN FONT LICENSE Version 1.1\n',
    't-cc': 'Attribution 4.0 International\n',
    't-large': LARGE,
  },
}

const FAILED = "Couldn't load the list. Close this screen and open it again."

let view: RenderedShell | null = null
const read = vi.fn<typeof fetch>()

function answer(body: unknown, status = 200): Response {
  return new Response(typeof body === 'string' ? body : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

async function settle(): Promise<void> {
  for (let i = 0; i < 6; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

function q<T extends Element = HTMLElement>(selector: string): T | null {
  return document.querySelector<T>(selector)
}

function row(id: string): HTMLElement | null {
  return q(`[data-settings-row="${id}"]`)
}

function back(): void {
  q<HTMLButtonElement>('[data-testid="shell-pushed-back"]')?.click()
}

/**
 * The links on a text's screen that sit inside words rather than in a row
 * of their own: a link in a sentence lends its tap target to its neighbours.
 */
function linksInWords(): string[] {
  return [
    ...document.querySelectorAll<HTMLAnchorElement>(
      '[data-testid="license-text-screen"] a',
    ),
  ]
    .filter((link) => !link.classList.contains('mp-set-row'))
    .map((link) => link.textContent ?? '')
}

/** The text an element shows: without what only a screen reader hears. */
function shown(element: Element | null | undefined): string {
  const copy = element?.cloneNode(true) as Element | undefined
  copy?.querySelectorAll('.mp-sr-only').forEach((hidden) => {
    hidden.remove()
  })
  return copy?.textContent ?? ''
}

/** The text a screen reader hears: without what is hidden from it. */
function spoken(element: Element | null | undefined): string {
  const copy = element?.cloneNode(true) as Element | undefined
  copy?.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => {
    hidden.remove()
  })
  return copy?.textContent ?? ''
}

/** The title the bar carries, as the pushed screen names itself. */
function title(): string | null {
  return q('[data-testid="shell-pushed"]')?.getAttribute('aria-label') ?? null
}

/** The frames the screens asked for, run only when a test says. */
const frames = new Map<number, FrameRequestCallback>()
let lastFrame = 0

/** Run the frames asked for, and the ones they ask for, up to `most`. */
function runFrames(most = 1000): number {
  let ran = 0
  while (frames.size > 0 && ran < most) {
    for (const [id, step] of [...frames]) {
      if (ran >= most) break
      frames.delete(id)
      step(0)
      ran += 1
    }
  }
  return ran
}

async function openList(): Promise<void> {
  pushSettingsScreen()
  pushScreen('licenses')
  await settle()
}

beforeEach(() => {
  device.platform = 'ios'
  read.mockReset()
  read.mockImplementation(async () => answer(NOTICES))
  vi.stubGlobal('fetch', read)
  frames.clear()
  vi.stubGlobal('requestAnimationFrame', (step: FrameRequestCallback) => {
    lastFrame += 1
    frames.set(lastFrame, step)
    return lastFrame
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    frames.delete(id)
  })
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

describe('Licenses and credits', () => {
  it('reads the list when the screen opens, and not before', async () => {
    pushSettingsScreen()
    pushScreen('about')
    await settle()
    expect(read).not.toHaveBeenCalled()

    pushScreen('licenses')
    await settle()

    expect(read).toHaveBeenCalledTimes(1)
    expect(String(read.mock.calls[0]?.[0])).toBe(NOTICES_URL)
    expect(NOTICES_URL).toBe('/third-party-notices.json')
    expect(title()).toBe('Licenses and credits')
    expect(q('[data-testid="licenses-screen"]')).not.toBeNull()
  })

  it("groups the entries under their titles, with this iPhone's frameworks only", async () => {
    await openList()
    const groups = [
      ...document.querySelectorAll<HTMLElement>('[data-settings-group]'),
    ]

    expect(
      groups.map((group) => group.getAttribute('data-settings-group')),
    ).toEqual(['libraries', 'phone-frameworks', 'fonts', 'models', 'songs'])
    expect(
      groups.map((group) => group.querySelector('h2')?.textContent),
    ).toEqual(['Libraries', 'Phone frameworks', 'Fonts', 'Models', 'Songs'])
    expect(row('ios:example-kit')).not.toBeNull()
    expect(row('android:example-library')).toBeNull()
    expect(row('android:example-sdk')).toBeNull()
  })

  it("groups an Android phone's frameworks, and the software that is not open source", async () => {
    device.platform = 'android'
    await openList()
    const groups = [
      ...document.querySelectorAll<HTMLElement>('[data-settings-group]'),
    ]

    expect(
      groups.map((group) => group.querySelector('h2')?.textContent),
    ).toEqual([
      'Libraries',
      'Phone frameworks',
      'Fonts',
      'Models',
      'Songs',
      'Other software',
    ])
    expect(row('android:example-library')).not.toBeNull()
    expect(row('ios:example-kit')).toBeNull()
  })

  it('starts with the first group: a part the owner has not given draws nothing', async () => {
    await openList()
    const screen = q('[data-testid="licenses-screen"]')

    expect(screen?.firstElementChild?.getAttribute('data-settings-group')).toBe(
      'libraries',
    )
  })

  it('names each entry, with its version or author and its license', async () => {
    await openList()

    expect(row('npm:example-lib@1.2.3')?.textContent).toContain('example-lib')
    expect(row('npm:example-lib@1.2.3')?.textContent).toContain('1.2.3 · MIT')
    expect(row('model:example')?.textContent).toContain('An Example Lab · MIT')
    expect(row('song:1')?.textContent).toContain(
      'An Example Artist · CC BY 4.0',
    )
  })

  it('names a font by its family, with the package it comes in on the line under it', async () => {
    await openList()
    const font = row('npm:@fontsource-variable/example-serif@5.3.0')

    expect(
      font?.querySelector('.mp-set-row__label')?.firstChild?.textContent,
    ).toBe('Example Serif')
    const sub = font?.querySelector('.mp-set-row__sub')
    expect(shown(sub)).toBe(
      '@fontsource-variable/example-serif · 5.3.0 · OFL-1.1',
    )
    expect(spoken(sub)).toBe(
      '@fontsource-variable/example-serif · 5.3.0 · OFL-1.1',
    )
  })

  it('breaks a scoped package name after its "/" first: each part keeps together unless it alone is too wide', async () => {
    await openList()
    const label = row(
      'npm:@example-scope/keep-example-awake@8.0.1',
    )?.querySelector('.mp-set-row__label')
    const parts = (element: Element | null | undefined): string[] =>
      [...(element?.querySelectorAll('.mp-license__part') ?? [])].map(
        (part) => part.textContent ?? '',
      )

    const name = label?.querySelector('.mp-license__name')
    expect(parts(label)).toEqual(['@example-scope/', 'keep-example-awake'])
    expect(shown(name)).toBe('@example-scope/keep-example-awake')
    // Heard as one name: the parts, inline blocks, are hidden from a screen
    // reader, which hears the name whole instead.
    expect(spoken(name)).toBe('@example-scope/keep-example-awake')
    expect(name?.querySelector('.mp-sr-only')?.textContent).toBe(
      '@example-scope/keep-example-awake',
    )
    expect(
      name
        ?.querySelector('.mp-license__part')
        ?.parentElement?.getAttribute('aria-hidden'),
    ).toBe('true')
    // A name with no scope is words, as before.
    expect(parts(row('npm:example-lib@1.2.3'))).toEqual([])
    expect(parts(row('model:example'))).toEqual([])
    // The package on a font's second line breaks the same way.
    const sub = row(
      'npm:@fontsource-variable/example-serif@5.3.0',
    )?.querySelector('.mp-set-row__sub')
    expect(parts(sub)).toEqual(['@fontsource-variable/', 'example-serif'])
    expect(spoken(sub)).toBe(
      '@fontsource-variable/example-serif · 5.3.0 · OFL-1.1',
    )
  })

  it('opens an entry on a screen of its own, under its name, and builds no text before', async () => {
    await openList()
    const before = document.body.innerHTML.length

    expect(q('[data-testid="license-text"]')).toBeNull()
    expect(document.body.textContent).not.toContain('Third party notices')
    expect(before).toBeLessThan(40_000)

    row('npm:example-runtime@1.0.0')?.click()
    await settle()
    const texts = [
      ...document.querySelectorAll<HTMLElement>('[data-testid="license-text"]'),
    ]

    expect(pushed()).toBe('license-text')
    expect(title()).toBe('example-runtime')
    expect(q('[data-testid="license-text-screen"]')).not.toBeNull()
    // A short text whole, a long one its first screenful: the rest comes a
    // stretch a frame, so the screen is up before it is all built.
    const first = texts[1]?.textContent ?? ''
    expect(texts[0]?.textContent).toBe(NOTICES.texts['t-mit'])
    expect(first.length).toBeGreaterThan(1000)
    expect(first.length).toBeLessThan(LARGE.length / 10)
    expect(LARGE.startsWith(first)).toBe(true)
    expect(runFrames()).toBeGreaterThan(10)
    expect(texts.map((text) => text.textContent)).toEqual([
      NOTICES.texts['t-mit'],
      LARGE,
    ])
    // Each stretch holds a height for its own length until it is laid out
    // (licenses.css): a short last stretch holds a short one.
    expect(
      [
        ...(texts[1]?.querySelectorAll<HTMLElement>('.mp-license__stretch') ??
          []),
      ].map((stretch) => stretch.style.getPropertyValue('--mp-license-chars')),
    ).toEqual(stretchesOf(LARGE).map((stretch) => String(stretch.length)))
    expect(document.body.textContent).not.toContain('Apache License')
  })

  it('stops drawing a long text when Back closes it', async () => {
    await openList()
    row('npm:example-runtime@1.0.0')?.click()
    await settle()
    const large = (): string =>
      document.querySelectorAll('[data-testid="license-text"]')[1]
        ?.textContent ?? ''
    const first = large().length

    expect(frames.size).toBe(1)
    runFrames(1)
    expect(large().length).toBeGreaterThan(first)
    expect(frames.size).toBe(1)

    back()
    await settle()
    expect(q('[data-testid="license-text-screen"]')).toBeNull()
    expect(frames.size).toBe(0)
  })

  it('draws a text flowed for a phone: wrapped lines joined, a rule kept on a line of its own', async () => {
    await openList()
    row('npm:example-mpl@2.0.0')?.click()
    await settle()
    const text = q('[data-testid="license-text"]')
    const rules = [...(text?.querySelectorAll('.mp-license__rule') ?? [])]

    expect(text?.textContent).toBe(
      [
        'Example Public License Version 2.0',
        '==================================',
        '',
        '1.1. "Contributor"',
        '    means each person or legal entity that adds to the example work, changes it, or owns a part of the work that someone else changed.',
        '',
      ].join('\n'),
    )
    expect(rules.map((rule) => rule.textContent)).toEqual([
      '==================================',
    ])
  })

  it('opens a text for every entry but the ones with terms', async () => {
    device.platform = 'android'
    await openList()
    const ids = NOTICES.entries
      .filter((entry) => entry.openSource !== false)
      .map((entry) => entry.id)
      .filter((id) => id !== 'ios:example-kit')

    for (const id of ids) {
      row(id)?.click()
      await settle()
      const texts = [
        ...document.querySelectorAll<HTMLElement>(
          '[data-testid="license-text"]',
        ),
      ]

      expect(pushed(), id).toBe('license-text')
      expect(texts.length, id).toBeGreaterThan(0)
      expect(
        texts.every((text) => (text.textContent ?? '').trim() !== ''),
        id,
      ).toBe(true)
      back()
      await settle()
    }
  })

  it('Back closes the text, then the screen, and the row that opened the text has the focus', async () => {
    await openList()
    row('font:example-sans')?.click()
    await settle()

    back()
    await settle()

    expect(pushed()).toBe('licenses')
    expect(q('[data-testid="license-text"]')).toBeNull()
    expect(document.activeElement).toBe(row('font:example-sans'))
    expect(read).toHaveBeenCalledTimes(1)

    back()
    await settle()

    expect(pushed()).toBe('settings')
    expect(q('[data-testid="licenses-screen"]')).toBeNull()
  })

  it('reads the list again when it is opened again', async () => {
    await openList()
    back()
    await settle()

    pushScreen('licenses')
    await settle()

    expect(read).toHaveBeenCalledTimes(2)
    expect(row('npm:example-lib@1.2.3')).not.toBeNull()
  })

  it('links an MPL-2.0 library to its source in a row of its own', async () => {
    await openList()
    row('npm:example-mpl@2.0.0')?.click()
    await settle()
    const source = row('license-link-source')

    expect(source?.tagName).toBe('A')
    expect(source?.getAttribute('href')).toBe(
      'https://example.com/example-mpl/source',
    )
    expect(source?.getAttribute('target')).toBe('_blank')
    expect(source?.getAttribute('rel')).toBe('noopener noreferrer')
    expect(
      source?.querySelector('.mp-set-row__label')?.firstChild?.textContent,
    ).toBe('Source code')
    expect(source?.querySelector('.mp-set-row__sub')?.textContent).toBe(
      'example.com',
    )
    expect(source?.querySelector('svg.mp-set-row__chev')).not.toBeNull()
    expect(linksInWords()).toEqual([])
  })

  it('links no source for a library under another license', async () => {
    await openList()
    row('npm:example-lib@1.2.3')?.click()
    await settle()

    expect(row('license-link-source')).toBeNull()
    expect(q('[data-settings-group="license-links"]')).toBeNull()
  })

  it('credits a song in words, and links its page and its license in rows of their own', async () => {
    await openList()
    row('song:1')?.click()
    await settle()
    const line = q('[data-testid="license-song-line"]')
    const links = [
      ...document.querySelectorAll<HTMLAnchorElement>(
        '[data-settings-group="license-links"] [data-settings-row]',
      ),
    ]

    expect(line?.textContent).toBe(
      'An Example Song by An Example Artist, CC BY 4.0.',
    )
    expect(line?.querySelector('a')).toBeNull()
    expect(
      links.map((link) => [
        link.dataset.settingsRow,
        link.querySelector('.mp-set-row__label')?.firstChild?.textContent,
        link.querySelector('.mp-set-row__sub')?.textContent,
        link.getAttribute('href'),
      ]),
    ).toEqual([
      [
        'license-link-song',
        'Song page',
        'example.com',
        'https://example.com/song',
      ],
      [
        'license-link-license',
        'License page',
        'creativecommons.org',
        'https://creativecommons.org/licenses/by/4.0/',
      ],
    ])
    expect(
      links.every(
        (link) =>
          link.tagName === 'A' &&
          link.getAttribute('target') === '_blank' &&
          link.getAttribute('rel') === 'noopener noreferrer' &&
          link.querySelector('svg.mp-set-row__chev') !== null,
      ),
    ).toBe(true)
    // The rows come under the credit, before the license text.
    expect(line?.nextElementSibling?.getAttribute('data-settings-group')).toBe(
      'license-links',
    )
    expect(linksInWords()).toEqual([])
    expect(document.body.textContent).not.toContain('Split into')
  })

  it('opens the terms of software that is not open source outside the app', async () => {
    device.platform = 'android'
    await openList()
    const terms = row('android:example-sdk')

    expect(terms?.tagName).toBe('A')
    expect(terms?.getAttribute('href')).toBe('https://example.com/terms')
    expect(terms?.getAttribute('target')).toBe('_blank')
    expect(terms?.getAttribute('rel')).toBe('noopener noreferrer')
    expect(terms?.textContent).toContain('3.0.5 · Example Terms of Use')
  })

  for (const [what, failure] of [
    ['a read that fails', async () => Promise.reject(new TypeError('offline'))],
    ['a file that is not there', async () => answer('Not found', 404)],
    ['a file that is not the list', async () => answer('{"entries":"no"}')],
  ] as const) {
    it(`says what to do about ${what}, and reads again when opened again`, async () => {
      read.mockImplementationOnce(failure)
      await openList()
      const said = q('[data-testid="licenses-failed"]')

      expect(said?.textContent?.trim()).toBe(FAILED)
      // An error that appears is an alert, as the shell's others are
      // (StorageScreen, AccountScreen): a status region that arrives
      // already holding its words is often not read out. The one that is
      // there from the start is the line for the app's messages.
      expect(said?.getAttribute('role')).toBe('alert')
      expect(q('[role="status"]:not([data-notice-slot])')).toBeNull()
      expect(q('[data-settings-group]')).toBeNull()

      back()
      await settle()
      pushScreen('licenses')
      await settle()

      expect(read).toHaveBeenCalledTimes(2)
      expect(q('[data-testid="licenses-failed"]')).toBeNull()
      expect(row('npm:example-lib@1.2.3')).not.toBeNull()
    })
  }

  it('says nothing while the list is read', async () => {
    let release: (response: Response) => void = () => {}
    read.mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          release = resolve
        }),
    )
    await openList()

    expect(q('[data-testid="licenses-screen"]')?.textContent).toBe('')

    release(answer(NOTICES))
    await settle()

    expect(row('npm:example-lib@1.2.3')).not.toBeNull()
  })

  it('keeps nothing from a read that lands after the screen closed', async () => {
    let release: (response: Response) => void = () => {}
    read.mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          release = resolve
        }),
    )
    await openList()
    back()
    await settle()

    release(answer(NOTICES))
    await settle()
    pushScreen('licenses')
    await settle()

    expect(read).toHaveBeenCalledTimes(2)
  })
})
