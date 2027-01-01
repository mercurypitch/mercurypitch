// ============================================================
// The Voice Mirror's twin: a dialog over the page while the reveal is up
// ============================================================

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import { createRevealAhead } from '@/components/twin-reveal/reveal-loader'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import type { RangeResult } from '@/lib/mirror/metrics'
import { fakeWorld, pretendCanvas, resetReveals, reveals, } from '@/lib/twin-reveal/fake-reveal.test-fixtures'
import { legendSingerArt } from './LegendCaricature'
import type { TwinPeekProps } from './TwinPeek'
import { TwinPeek } from './TwinPeek'

vi.mock(
  '@/lib/twin-reveal/twin-reveal',
  async () => import('@/lib/twin-reveal/fake-reveal.test-fixtures'),
)

const RANGE: RangeResult = {
  lowMidi: 49,
  highMidi: 71,
  lowNote: 'C#3',
  highNote: 'B4',
  semitones: 22,
  qualifyingMidis: [49, 60, 71],
  voiceHint: 'Tenor',
}

function show(over: Partial<TwinPeekProps> = {}) {
  return render(() => (
    <TwinPeek
      range={RANGE}
      ahead={createRevealAhead(legendSingerArt)}
      seen={false}
      micTrouble={null}
      shareStatus={null}
      onGo={() => undefined}
      onCopyLink={() => undefined}
      {...over}
    />
  ))
}

// The reveal is its own file on a page. Here it is compiled on the first ask,
// which can take longer than a test waits for an element.
beforeAll(async () => {
  await import('@/components/twin-reveal/TwinReveal')
})

beforeEach(() => {
  pretendCanvas()
  resetReveals()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the twin, met mid-run', () => {
  it('is a dialog that keeps the keys and the page still, until it is gone', async () => {
    const behind = vi.fn()
    window.addEventListener('keydown', behind)
    const page = show()
    const dialog = await screen.findByRole('dialog', {
      name: /^your voice twin$/iu,
    })
    await screen.findByTestId('twin-reveal')
    await waitFor(() => expect(document.body.style.overflow).toBe('hidden'))

    // Space would start the page's own play behind it.
    fireEvent.keyDown(dialog, { key: ' ', code: 'Space' })
    expect(behind).not.toHaveBeenCalled()

    page.unmount()
    window.removeEventListener('keydown', behind)
    expect(document.body.style.overflow).not.toBe('hidden')
    expect(reveals[0].disposed).toBe(true)
  })

  it('has the keys on the card inside the dialog: one of them ends the turn', async () => {
    show()
    const card = await screen.findByTestId('twin-reveal')
    await waitFor(() => expect(document.body.style.overflow).toBe('hidden'))
    expect(card).toHaveFocus()
    fireEvent.keyDown(document.activeElement ?? document.body, { key: ' ' })
    expect(reveals[0].skip).toHaveBeenCalledTimes(1)
  })

  it('offers the notes to come, and a link to the twin', async () => {
    const onGo = vi.fn()
    const onCopyLink = vi.fn()
    show({ onGo, onCopyLink })
    await screen.findByTestId('twin-reveal')
    reveals[0].land()
    fireEvent.click(screen.getByTestId('mirror-peek-copy-link'))
    fireEvent.click(
      screen.getByRole('button', { name: 'Add my accuracy score' }),
    )
    expect(onCopyLink).toHaveBeenCalledTimes(1)
    expect(onGo).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['en', 'Five short notes to sing back (about a minute).'],
    ['de', 'Fünf kurze Töne zum Nachsingen (etwa\u00a0eine\u00a0Minute).'],
    [
      'es',
      'Cinco notas cortas para repetir (más\u00a0o\u00a0menos\u00a0un\u00a0minuto).',
    ],
    ['fr', 'Cinq notes courtes à reprendre (environ\u00a0une\u00a0minute).'],
    ['it', 'Cinque note brevi da ripetere (circa\u00a0un\u00a0minuto).'],
    ['hr', 'Pet kratkih tonova za ponavljanje (oko\u00a0jedne\u00a0minute).'],
  ] as const)(
    'says under its button that a minute of singing follows, in "%s"',
    async (locale, words) => {
      await loadLocale(locale)
      setAppLocale(locale)
      show()
      const go = await screen.findByTestId('twin-reveal-go')
      expect(go).toHaveAccessibleDescription(words)
    },
  )

  it('opens on its end after a reload, and says what the microphone refused, not a link that was copied', async () => {
    show({
      seen: true,
      micTrouble: 'The microphone is off.',
      shareStatus: { text: 'Link copied.', tone: 'ok' },
    })
    await screen.findByTestId('twin-reveal')
    expect(reveals[0].stage?.seen).toBe(true)
    expect(screen.getByTestId('twin-reveal-note')).toHaveTextContent(
      'The microphone is off.',
    )
  })

  it('is the panel it was where the reveal cannot be had, and no dialog', async () => {
    fakeWorld.kind = 'none'
    show()
    await waitFor(() =>
      expect(document.querySelector('.mirror-peek')).not.toBeNull(),
    )
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.body.style.overflow).not.toBe('hidden')
    expect(
      screen.getByRole('button', { name: 'Add my accuracy score' }),
    ).toBeInTheDocument()
  })
})
