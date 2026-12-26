// The line about the note names stands where a singer looks for help, in the
// languages that need it: under First note's "?", under the Ear Lab's, and at
// the end of a demo that was asked for, which is the "?" of the other rooms.

import { cleanup, render } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { DEMO_WORDS } from '@/components/demo-kit/demo-words'
import { DemoLayer } from '@/components/demo-kit/DemoLayer'
import { HelpSheet } from '@/features/ear-lab/merc/Sheets'
import { FirstNoteHelp } from '@/features/first-note/FirstNoteHelp'
import type { Locale } from '@/lib/i18n/locale'
import { resetLocaleForTests, withLocale } from '@/lib/i18n/testing'
import { NOTE_B } from '@/lib/note-b.messages'

const LINE =
  'Hier heißen die Töne wie im Englischen: B\u00a0ist das deutsche H, B♭\u00a0das deutsche\u00a0B.'

/** A demo on its end card. */
function endCard(asked: boolean): JSX.Element {
  const nothing = (): undefined => undefined
  return (
    <DemoLayer
      demo={{
        mode: () => 'end',
        due: () => false,
        take: () => null,
        tip: () => null,
        fast: () => false,
        run: () => null,
        micPulse: () => false,
        said: () => '',
        canAsk: () => false,
        asked: () => asked,
        still: true,
        ask: nothing,
        dismiss: nothing,
        skip: nothing,
        tryIt: nothing,
      }}
      aim={() => null}
      copy={DEMO_WORDS}
      testId="demo"
    />
  )
}

const help = {
  'First note': () => <FirstNoteHelp isOpen close={() => undefined} />,
  'the Ear Lab': () => (
    <HelpSheet
      name="Ear Lab"
      drillId=""
      description="About"
      onClose={() => undefined}
    />
  ),
  'a demo that was asked for': () => endCard(true),
  "a first visit's own demo": () => endCard(false),
}

/** What the line reads in each place, in `locale`. */
function lines(locale: Locale): Record<string, string | undefined> {
  return withLocale(locale, () =>
    Object.fromEntries(
      Object.entries(help).map(([place, draw]) => {
        render(draw)
        const line = document.querySelector('[data-note-b]')?.textContent
        cleanup()
        return [place, line]
      }),
    ),
  )
}

describe('the line about the note names', () => {
  beforeAll(async () => {
    await import('@/lib/note-b.messages.de')
  })
  afterEach(cleanup)
  afterAll(resetLocaleForTests)

  it('stands under every "?" in German', () => {
    expect(lines('de')).toEqual({
      'First note': LINE,
      'the Ear Lab': LINE,
      'a demo that was asked for': LINE,
      "a first visit's own demo": undefined,
    })
  })

  // In English here: no French or Croatian is loaded.
  it.each<Locale>(['fr', 'hr'])('stands there in %s too', (locale) => {
    expect(lines(locale)).toEqual({
      'First note': NOTE_B.line,
      'the Ear Lab': NOTE_B.line,
      'a demo that was asked for': NOTE_B.line,
      "a first visit's own demo": undefined,
    })
  })

  it.each<Locale>(['en', 'es', 'it'])('stands nowhere in %s', (locale) => {
    expect(Object.values(lines(locale)).filter(Boolean)).toEqual([])
  })
})
