// ============================================================
// The line about the note names: once, when the singer can read it
// ============================================================

import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Locale } from '@/lib/i18n/locale'
import { setAppLocale } from '@/lib/i18n/locale'
import { micManager } from '@/lib/mic-manager'
import { wroteNote } from '@/lib/note-b'
import { NOTE_B } from '@/lib/note-b.messages'
import { notifications, removeNotification, showNotification, } from '@/stores/notifications-store'
import type * as Layer from '../onboarding/onboarding-layer'
import { installNoteBNotice, NOTE_B_SAID_KEY, SETTLE_MS } from './note-b-notice'

const onboarding = vi.hoisted(() => ({ open: false }))
vi.mock('../onboarding/onboarding-layer', async (importOriginal) => ({
  ...(await importOriginal<typeof Layer>()),
  onboardingMounted: () => onboarding.open,
}))

// The switch is off outside a native build.
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  NATIVE_ONBOARDING: true,
}))

/** In English: no catalog is loaded here (NoteBLine.test.tsx reads the German). */
const LINE = NOTE_B.line

let quit: (() => void) | undefined

/** The app starts in `locale`; one that was open is closed first. */
function start(locale: Locale): void {
  quit?.()
  setAppLocale(locale)
  quit = createRoot((dispose) => {
    installNoteBNotice()
    return dispose
  })
}

/** What the notices say once the page has been left alone for a while. */
async function rest(): Promise<string[]> {
  await vi.advanceTimersByTimeAsync(SETTLE_MS * 3)
  return notifications().map((notice) => notice.message)
}

/** The same with `html` for the page. */
async function show(html: string): Promise<string[]> {
  document.body.innerHTML = html
  // The page's change is told in a microtask of its own.
  await Promise.resolve()
  return rest()
}

function clearNotices(): void {
  for (const notice of notifications()) removeNotification(notice.id)
}

beforeEach(() => {
  vi.useFakeTimers()
  // jsdom lays nothing out: everything is on the screen, and has a size.
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(20, 20, 60, 20),
  )
})

afterEach(() => {
  quit?.()
  quit = undefined
  onboarding.open = false
  clearNotices()
  vi.restoreAllMocks()
  vi.useRealTimers()
  document.body.innerHTML = ''
  localStorage.clear()
  setAppLocale('en')
})

describe('a German singer', () => {
  it.each([
    ['a note', '<b>B4</b>'],
    ['a flat', '<b>B♭3</b>'],
    ['a key', '<span>Tonart: B-Dur</span>'],
    ['a key held together', '<span>B♭-\u2060Moll</span>'],
    ['a range', '<p>E2 bis B4</p>'],
    ['a key of the Piano', '<span data-note-name="">B</span>'],
  ])('reads the line the first time the app writes %s', async (_what, html) => {
    start('de')
    expect(
      await show('<b>A4</b><span>C-Dur</span><i data-note-name="">A</i>'),
    ).toEqual([])
    expect(await show(html)).toEqual([LINE])
  })

  it('reads it once on a phone, however often a B shows and the app starts', async () => {
    start('de')
    await show('<b>B4</b>')
    clearNotices()
    expect(await show('<b>B3</b>')).toEqual([])
    start('de')
    expect(await show('<b>B2</b>')).toEqual([])
    expect(localStorage.getItem(NOTE_B_SAID_KEY)).toBe('true')
  })

  it('reads it where a canvas has written the B', async () => {
    start('de')
    expect(await show('<canvas></canvas>')).toEqual([])
    const canvas = document.createElement('canvas')
    wroteNote(canvas, 'A')
    document.body.append(canvas)
    await Promise.resolve()
    expect(await rest()).toEqual([])

    // The page moves on, and the canvas is painted from top to bottom.
    for (const name of ['C', 'B', 'A']) wroteNote(canvas, name)
    document.body.append('Los')
    await Promise.resolve()
    expect(await rest()).toEqual([LINE])
  })

  it.each([
    ['the end of a loop', '<button>A</button><button>B</button>'],
    ['a word', '<p>B-Seite, B2B und Plan B</p>'],
    ['a room under another', '<div inert><b>B4</b></div>'],
    ['the line itself, in a help sheet', `<p data-note-b="">${LINE}</p>`],
  ])('is not told by %s', async (_what, html) => {
    start('de')
    expect(await show(html)).toEqual([])
  })

  it('reads it after a run, the onboarding, a demo or another notice, not over one', async () => {
    const capturing = vi.spyOn(micManager, 'isCapturing').mockReturnValue(true)
    start('de')
    expect(await show('<b>B4</b>')).toEqual([])
    capturing.mockReturnValue(false)

    onboarding.open = true
    expect(await rest()).toEqual([])
    onboarding.open = false

    // A first visit's room, its line being read, and then its demo.
    document.body.dataset.demoDue = ''
    expect(await rest()).toEqual([])
    delete document.body.dataset.demoDue
    document.body.dataset.demo = 'playing'
    expect(await rest()).toEqual([])
    delete document.body.dataset.demo

    showNotification('Offline', 'warning', { durationMs: SETTLE_MS * 20 })
    expect(await rest()).toEqual(['Offline'])
    clearNotices()
    expect(await rest()).toEqual([LINE])
  })
})

describe.each<[Locale, string, string, string]>([
  ['es', 'Tonalidad: C mayor', 'A menor natural', 'A, B o C'],
  ['fr', 'Tonalité\u00a0: C\u00a0majeur', 'A\u00a0mineur naturel', 'A, B ou C'],
  ['it', 'Tonalità: C maggiore', 'A minore naturale', 'A, B o C'],
])('a singer who learned do re mi, in %s', (locale, major, minor, answers) => {
  it.each([
    ['a note', '<b>D4</b>'],
    ['a sharp', '<b>F♯</b>'],
    ['a major key', `<span>${major}</span>`],
    ['a minor key', `<span>${minor}</span>`],
    ['a key of the Piano', '<span data-note-name="">G</span>'],
  ])('reads the line the first time the app writes %s', async (_what, html) => {
    start(locale)
    // The ends of a loop, and three answers to choose from.
    expect(
      await show(`<button>A</button><button>B</button><p>${answers}</p>`),
    ).toEqual([])
    expect(await show(html)).toEqual([LINE])
  })

  it('reads it where a canvas has written any note', async () => {
    start(locale)
    expect(await show('<canvas></canvas>')).toEqual([])
    const canvas = document.createElement('canvas')
    wroteNote(canvas, 'E')
    document.body.append(canvas)
    await Promise.resolve()
    expect(await rest()).toEqual([LINE])
  })
})

describe('a singer whose language has no such line', () => {
  it('reads nothing', async () => {
    start('en')
    expect(await show('<b>B4</b><span>B♭ major</span>')).toEqual([])
  })

  it('reads the line once the app turns German', async () => {
    start('en')
    expect(await show('<b>B4</b>')).toEqual([])
    setAppLocale('de')
    expect(await rest()).toEqual([LINE])
  })
})
