// ============================================================
// Lyrics panel: the block-marking status names the line it started on
// ============================================================
//
// The panel takes over a hundred props from the mixer. Only three decide
// this line, so every other one is an accessor that answers nothing.

import { render } from '@solidjs/testing-library'
import { describe, expect, it } from 'vitest'
import { StemMixerLyricsPanelBody } from './StemMixerLyricsPanelBody'

type PanelProps = Parameters<typeof StemMixerLyricsPanelBody>[0]

function propsWith(given: Record<string, unknown>): PanelProps {
  return new Proxy(given, {
    get: (target, key) =>
      typeof key === 'string' && key in target ? target[key] : () => undefined,
    has: () => true,
  }) as unknown as PanelProps
}

describe('StemMixerLyricsPanelBody block marking', () => {
  it('reads "Line 3: click end line" once the third line starts a block', () => {
    const { container } = render(() => (
      <StemMixerLyricsPanelBody
        {...propsWith({
          blockMarkMode: () => true,
          markStartLine: () => 2,
          markEndLine: () => null,
        })}
      />
    ))

    expect(container.querySelector('.sm-lyrics-mark-status')?.textContent).toBe(
      'Line 3: click end line',
    )
  })
})
