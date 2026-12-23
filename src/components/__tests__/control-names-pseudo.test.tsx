// ============================================================
// Three small controls in the pseudo-language
// ============================================================
//
// The dots of a rest, the count-in's switch with its tooltip, and the
// microphone's, each opened in English and turned with it up: nothing it is
// called stays plain. The link past the menus is App.tsx's, which no test
// mounts, so its source is held to reading it. Every message is read.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/contexts/EngineContext', () => ({
  useEngines: () => ({
    audioEngine: { getTimeData: () => new Float32Array(0) },
  }),
}))
vi.mock('../control-names.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { CONTROL_NAMES } = await importOriginal<{ CONTROL_NAMES: object }>()
  return { CONTROL_NAMES: noteAsked('i18n:control-names', CONTROL_NAMES) }
})

import { setAppLocale } from '@/lib/i18n/locale'
import { setCountIn } from '@/stores'
import { turned } from '@/tests/helpers/language-turned'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { CONTROL_NAMES } from '../control-names.messages'
import { MicButton } from '../MicButton'
import { PrecCountButton } from '../PrecCountButton'
import { RestCountdownDots } from '../RestCountdownDots'

afterEach(() => {
  cleanup()
  setCountIn(0)
})

describe('three small controls, in the pseudo-language', () => {
  it('turns the dots of a rest', () => {
    const { container } = render(() => (
      <RestCountdownDots
        dotCount={3}
        elapsed={() => 10}
        gapEnd={22}
        gapStart={10.5}
        onSeek={() => undefined}
      />
    ))
    expect(turned(container)).toEqual([4, 4, []])
  })

  it.each([0, 4] as const)(
    'turns the count-in switch and its tooltip, at %i',
    async (n) => {
      setCountIn(n)
      render(() => <PrecCountButton />)
      fireEvent.mouseEnter(screen.getByRole('button').parentElement!)
      await screen.findByText('Precount')
      const [before, after, plain] = turned(document.body)
      expect([after, plain]).toEqual([before, []])
    },
  )

  it.each([false, true])('turns the microphone, on: %s', (active) => {
    const { container } = render(() => (
      <MicButton active={active} onClick={() => undefined} />
    ))
    expect(turned(container)).toEqual([2, 2, []])
  })

  it('has no name that none of these says, but the link of App.tsx', () => {
    expect(neverAsked('i18n:control-names')).toEqual(['skipToMain'])
  })
})

describe('the link past the menus', () => {
  it('is read by App.tsx, and says where it goes', () => {
    setAppLocale('en')
    expect(readFileSync('src/App.tsx', 'utf8')).toContain(
      '{CONTROL_NAMES.skipToMain}',
    )
    expect(CONTROL_NAMES.skipToMain).toBe('Skip to main content')
  })
})
