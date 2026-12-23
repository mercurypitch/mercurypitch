// ============================================================
// The update screen in another language: every word through the layer
// ============================================================
//
// Its words are messages (update.messages.ts), read where they are drawn, so
// a language chosen while the screen is up turns every one of them: the
// title, the sentence for each device, the store's button and the line the
// iOS screen shows while the listing has no Apple ID. Names stay as they
// are (Mercury Pitch, the App Store, Google Play), and the version is the
// binary's, inside its sentence. The Spanish is pinned whole, by the
// glossary's words (docs/i18n/glossary-es.md).

import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import type * as StoreListingsModule from '@/lib/store-listings'

const listing = vi.hoisted(() => ({ appleId: '' }))

vi.mock('@/lib/store-listings', async (importOriginal) => {
  const actual = await importOriginal<typeof StoreListingsModule>()
  return {
    ...actual,
    STORE_LISTINGS: {
      appStore: {
        live: false,
        get appleId(): string {
          return listing.appleId
        },
      },
      googlePlay: actual.STORE_LISTINGS.googlePlay,
    },
  }
})

import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import type { UpdateBlock } from './update-block'
import { liftUpdateBlock, raiseUpdateBlock } from './update-block'
import { UpdateRequired } from './UpdateRequired'

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/**
 * The version in the sentence is the binary's, written as its store writes
 * it in every language: no number for format.ts, so the sweep takes it as
 * it does a name.
 */
const AS_WRITTEN = { names: ['1.0.0'] }

/** The three states the screen has: each store's button, and the line. */
const STATES: readonly [string, UpdateBlock, string][] = [
  ['Google Play', { platform: 'android', version: '1.0.0' }, ''],
  ['the App Store', { platform: 'ios', version: '1.0.0' }, '6740000000'],
  ['the line with no Apple ID', { platform: 'ios', version: '1.0.0' }, ''],
]

let rendered: RenderedShell | null = null

/** The screen as a singer reads it: each of its texts, top to bottom. */
function said(root: ParentNode): string[] {
  return [
    ...root.querySelectorAll<HTMLElement>(
      '.mp-alert__title, .mp-alert__text, .mp-update__line, a',
    ),
  ].map((element) => element.textContent ?? '')
}

function open(block: UpdateBlock, appleId: string): RenderedShell {
  listing.appleId = appleId
  raiseUpdateBlock(block)
  rendered = renderShell(() => <UpdateRequired />)
  return rendered
}

beforeEach(() => {
  vi.stubEnv('VITE_MERCURYPITCH_NATIVE_PLATFORM', '')
})

afterEach(() => {
  rendered?.unmount()
  rendered = null
  liftUpdateBlock()
  setAppLocale('en')
  vi.unstubAllEnvs()
})

describe('in the pseudo-language', () => {
  it.each(STATES)(
    'leaves nothing in plain English once the language turns with the screen up: %s',
    (_, block, appleId) => {
      const { container } = open(block, appleId)
      const inEnglish = said(container)

      setAppLocale('en-XA')

      expect(inEnglish.every((text) => !PSEUDO.test(text))).toBe(true)
      expect(said(container).every((text) => PSEUDO.test(text))).toBe(true)
      expect(plainEnglish(container, AS_WRITTEN)).toEqual([])
    },
  )

  it('turns the sentence for an iPad too', () => {
    const restore = actAsIpad()
    try {
      const { container } = open(STATES[0][1], '')

      setAppLocale('en-XA')

      expect(container.querySelector('.mp-alert__text')?.textContent).toMatch(
        PSEUDO,
      )
      expect(plainEnglish(container, AS_WRITTEN)).toEqual([])
    } finally {
      restore()
    }
  })
})

describe('in Spanish', () => {
  // A language is loaded once in a file: each state is read before the
  // cases, with Spanish loaded.
  const spanish = new Map<string, string[]>()

  beforeAll(async () => {
    await loadLocale('es')
    setAppLocale('es')
    vi.stubEnv('VITE_MERCURYPITCH_NATIVE_PLATFORM', '')
    for (const [name, block, appleId] of STATES) {
      const { container, unmount } = open(block, appleId)
      spanish.set(name, said(container))
      unmount()
      liftUpdateBlock()
    }
    for (const [device, act] of [
      ['iPad', actAsIpad],
      ['tablet', actAsAndroidTablet],
    ] as const) {
      const restore = act()
      try {
        const { container, unmount } = open(STATES[0][1], '')
        spanish.set(device, said(container))
        unmount()
        liftUpdateBlock()
      } finally {
        restore()
      }
    }
    rendered = null
  })

  afterAll(() => {
    setAppLocale('en')
  })

  it('says it with the glossary: tú, the take and the song, this phone, the stores by name', () => {
    expect(Object.fromEntries(spanish)).toEqual({
      'Google Play': [
        'Actualiza Mercury Pitch',
        'La versión 1.0.0 ya no funciona con los servidores de Mercury Pitch. Tus tomas y tus canciones se quedan en este teléfono.',
        'Abrir Google Play',
      ],
      'the App Store': [
        'Actualiza Mercury Pitch',
        'La versión 1.0.0 ya no funciona con los servidores de Mercury Pitch. Tus tomas y tus canciones se quedan en este teléfono.',
        'Abrir el App Store',
      ],
      'the line with no Apple ID': [
        'Actualiza Mercury Pitch',
        'La versión 1.0.0 ya no funciona con los servidores de Mercury Pitch. Tus tomas y tus canciones se quedan en este teléfono.',
        'Abre el App Store y actualiza Mercury Pitch allí.',
      ],
      iPad: [
        'Actualiza Mercury Pitch',
        'La versión 1.0.0 ya no funciona con los servidores de Mercury Pitch. Tus tomas y tus canciones se quedan en este iPad.',
        'Abrir Google Play',
      ],
      tablet: [
        'Actualiza Mercury Pitch',
        'La versión 1.0.0 ya no funciona con los servidores de Mercury Pitch. Tus tomas y tus canciones se quedan en esta tableta.',
        'Abrir Google Play',
      ],
    })
  })
})

/** What an Android tablet's web view says it is: Android, and no "Mobile". */
function actAsAndroidTablet(): () => void {
  const agent = vi
    .spyOn(navigator, 'userAgent', 'get')
    .mockReturnValue(
      'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    )
  return () => agent.mockRestore()
}
