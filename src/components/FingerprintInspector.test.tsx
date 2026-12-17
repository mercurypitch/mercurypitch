// ============================================================
// Where a fingerprint comes from, as the inspector names it
// ============================================================
//
// The inspector sits behind the Debug button of the studio's Sing view, which
// the web draws and a native build draws only with the portable console
// (debug-tools.ts). It lists every fingerprint the matcher listens for. One with stems is the singer's own song or one of the
// example songs; one without is a melody from the Library. It names them the
// way the match card and the Songs sheet do (Your song, Example, Library),
// and never says upload: a native build without Cloud uploads nothing.
import { fireEvent, render, screen } from '@solidjs/testing-library'
import { describe, expect, it, vi } from 'vitest'
import { demoSessionId } from '@/lib/example-session'
import type { MelodyFingerprint } from '@/lib/shazam/types'
import { FingerprintInspector } from './FingerprintInspector'

function fingerprint(melodyId: string, name: string): MelodyFingerprint {
  return {
    melodyId,
    name,
    pitchSequence: [60, 62],
    ioiSequence: [1],
    durations: [1, 1],
    durationSec: 2,
    noteCount: 2,
    chromaSequence: [0, 2],
    intervalSequence: [2],
    bpm: 90,
    key: 'C',
  }
}

/** One of each: the singer's own song, the first example and a later one
 *  (their ids differ), and a melody from the library. */
const LISTED: [string, MelodyFingerprint, string][] = [
  [
    "the singer's own song",
    fingerprint('stem:a-session-of-theirs', 'Their song'),
    'Your song',
  ],
  [
    'the first example',
    fingerprint(`stem:${demoSessionId(undefined)}`, 'First example'),
    'Example',
  ],
  [
    'a later example',
    fingerprint(`stem:${demoSessionId('a-later-example')}`, 'Later example'),
    'Example',
  ],
  ['a melody', fingerprint('a-melody', 'Scale melody'), 'Library'],
]

vi.mock('@/lib/shazam/melody-fingerprints', () => ({
  getFingerprintArray: () => LISTED.map(([, listed]) => listed),
}))

/** The row the list offers for a fingerprint. */
function option(listed: MelodyFingerprint): HTMLOptionElement {
  const found = [
    ...screen
      .getByTestId('fingerprint-select')
      .querySelectorAll<HTMLOptionElement>('option'),
  ].find((row) => row.value === listed.melodyId)
  if (found === undefined) throw new Error(`no row for ${listed.melodyId}`)
  return found
}

describe('a fingerprint', () => {
  for (const [what, listed, label] of LISTED) {
    it(`lists ${what} as ${label}`, () => {
      render(() => <FingerprintInspector />)

      expect(option(listed).textContent).toBe(`[${label}] ${listed.name}`)
    })

    it(`badges ${what} ${label} once it is chosen`, () => {
      render(() => <FingerprintInspector />)

      fireEvent.change(screen.getByTestId('fingerprint-select'), {
        target: { value: listed.melodyId },
      })

      const badge = document.querySelector('[class*="sourceBadge"]')
      expect(badge?.textContent).toBe(label)
    })
  }

  it('never says upload, which a native build without Cloud cannot do', () => {
    render(() => <FingerprintInspector />)

    fireEvent.change(screen.getByTestId('fingerprint-select'), {
      target: { value: 'stem:a-session-of-theirs' },
    })

    expect(screen.getByTestId('fingerprint-inspector').textContent).not.toMatch(
      /upload/iu,
    )
  })
})
