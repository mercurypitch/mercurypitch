// ============================================================
// The Karaoke guide's find-by-singing section, per build
// ============================================================
//
// The section is named Mercury Sing on every build and never says Shazam.
// Its steps name what the singer sees: a microphone to tap, not a Listen
// button. On the web a match opens the mixer; on the phone it goes back to
// the Karaoke room. On the web a voice tip names "Mercury sing", which
// opens the full-screen listener from any tab of the app or from the
// Karaoke Night stage; the phone has no voice control here and names none.
// The settings tip names the path the singer can actually follow:
// Settings, Karaoke, Mercury Sing on the web, and More, Settings, Karaoke,
// Mercury Sing on the phone, which has no denoise switch to mention.
// The opening says how a song becomes one this view can find. On the web it
// is fingerprinted from its vocal when it is separated, with indexing on. On
// the phone the same happens unless the setting is turned off, and each song
// with notes is added while Mercury Sing is open in the room; the view is
// opened from the studio's gear, under View. A phone without Cloud
// separates nothing, so its opening names only the room's way.
//
// `IS_NATIVE_BUILD` is a build constant, so each case imports the guide
// afresh under a mocked `@/lib/native-build`.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

/** The guide of one build: Cloud is on wherever the phone app is, unless a
 *  case builds it without. */
async function renderGuide(
  isNative: boolean,
  cloud: boolean = isNative,
): Promise<void> {
  vi.resetModules()
  vi.doMock('@/lib/native-build', async (importOriginal) => ({
    ...((await importOriginal()) as Record<string, unknown>),
    IS_NATIVE_BUILD: isNative,
    KARAOKE_IMPORT: cloud,
    CAN_TAKE_PAYMENT: !isNative,
  }))
  const { UvrGuide } = await import('@/components/UvrGuide')
  render(() => <UvrGuide />)
}

const stepCount = (): number =>
  screen.getAllByRole('button', { name: /^Go to step \d+$/ }).length

/** Every section's title and words, walked one step at a time. */
function everySection(): string {
  const texts: string[] = []
  for (let step = 1; step <= stepCount(); step += 1) {
    fireEvent.click(screen.getByRole('button', { name: `Go to step ${step}` }))
    texts.push(document.body.textContent ?? '')
  }
  return texts.join('\n')
}

function openLastSection(): string {
  fireEvent.click(
    screen.getByRole('button', { name: `Go to step ${stepCount()}` }),
  )
  return document.body.textContent ?? ''
}

/** The section's opening paragraph, the one that introduces the feature. */
function openingParagraph(): HTMLParagraphElement {
  const found = [...document.querySelectorAll('p')].find((p) =>
    /from your voice|sing or hum/.test(p.textContent ?? ''),
  )
  if (found === undefined) throw new Error('the section has no opening')
  return found
}

const opening = (): string =>
  (openingParagraph().textContent ?? '').replace(/\s+/g, ' ').trim()

/**
 * The opening names the feature, Mercury Sing, first, and ties it to the
 * label the singer taps, which stays Sing: each in bold.
 */
function expectNamesTheFeatureAndItsLabel(): void {
  const text = opening()
  const bold = [...openingParagraph().querySelectorAll('strong')].map(
    (b) => b.textContent,
  )
  expect(bold).toContain('Mercury Sing')
  expect(bold).toContain('Sing')
  // Nothing before the first "Mercury Sing" but the tab's own label, in the
  // sentence that says the two are one.
  expect(text.slice(0, text.indexOf('Mercury Sing') + 12)).toMatch(
    /^(The Sing tab is )?Mercury Sing$/,
  )
}

const IMPORT_BUDGET_MS = 30_000

afterEach(() => {
  cleanup()
  vi.doUnmock('@/lib/native-build')
  vi.resetModules()
})

describe('the guide names Mercury Sing', () => {
  for (const isNative of [false, true]) {
    it(
      `on the ${isNative ? 'phone' : 'web'}, and no section says Shazam`,
      async () => {
        await renderGuide(isNative)

        expect(everySection()).not.toMatch(/shazam/i)
        openLastSection()
        expect(
          screen.getByRole('heading', { name: /Mercury Sing/ }),
        ).toBeInTheDocument()
      },
      IMPORT_BUDGET_MS,
    )
  }
})

describe('the Mercury Sing section', () => {
  it(
    'on the web names Mercury sing, its steps and the web Settings path',
    async () => {
      await renderGuide(false)
      const text = openLastSection()

      expect(text).toContain(
        'Say “Mercury sing” with voice control on, and a full-screen listener opens from any tab of the app or from the Karaoke Night stage.',
      )
      expect(opening()).toBe(
        'The Sing tab is Mercury Sing: it finds a song in your own library from your voice. With indexing on, each song you separate is fingerprinted from its vocal stem, so humming the chorus is enough to pull it back up.',
      )
      expectNamesTheFeatureAndItsLabel()
      expect(text).toContain('Tap the microphone')
      expect(text).not.toContain('Press Listen')
      expect(text).toContain('Straight to the mixer')
      expect(text).toContain('Settings → Karaoke → Mercury Sing')
      expect(text).toContain('denoised')
      expect(text).not.toContain('More →')
    },
    IMPORT_BUDGET_MS,
  )

  it(
    "on the phone names no voice phrase, the room, and the phone's own Settings path",
    async () => {
      await renderGuide(true)
      const text = openLastSection()

      expect(text).not.toMatch(/\bsay\b/i)
      expect(text).not.toMatch(/voice control/i)
      expect(text).not.toMatch(/listener/i)
      expect(opening()).toBe(
        'Mercury Sing finds one of your songs when you sing or hum it. In the studio it’s called Sing, under View in the gear. It knows each song you separate in the studio, unless you turn that off in Settings. It also learns each song with notes while Mercury Sing is open in the Karaoke room.',
      )
      expectNamesTheFeatureAndItsLabel()
      expect(text).not.toMatch(/vocal stem|Sing tab|indexing|find by singing/i)
      expect(text).toContain('Tap the microphone')
      expect(text).not.toContain('Press Listen')
      expect(text).not.toMatch(/mixer/i)
      expect(text).toContain('Back to the room')
      expect(text).toContain('The Karaoke room plays the match, ready to sing.')
      expect(text).toContain('More → Settings → Karaoke → Mercury Sing')
      expect(text).not.toContain('denoise')
    },
    IMPORT_BUDGET_MS,
  )

  it(
    "on a phone without Cloud names the room's way alone, and nothing of separating a song",
    async () => {
      await renderGuide(true, false)
      const text = openLastSection()

      expect(opening()).toBe(
        'Mercury Sing finds a song when you sing or hum it. In the studio it’s called Sing, under View in the gear. It learns each song with notes while Mercury Sing is open in the Karaoke room.',
      )
      expectNamesTheFeatureAndItsLabel()
      expect(text).not.toMatch(/separate/i)
      // The rest is the phone's, as with Cloud.
      expect(text).toContain('Tap the microphone')
      expect(text).toContain('Back to the room')
      expect(text).toContain('The Karaoke room plays the match, ready to sing.')
      expect(text).toContain('More → Settings → Karaoke → Mercury Sing')
    },
    IMPORT_BUDGET_MS,
  )
})
