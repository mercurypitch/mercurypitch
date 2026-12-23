// ============================================================
// StemMixerStemControls — the fader deck on an engine with no vertical range
// ============================================================

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import type { StemMixerStemControls } from '../StemMixerStemControls'

const support = vi.hoisted(() => ({ vertical: true }))
vi.mock('@/lib/vertical-range', () => ({
  supportsVerticalRange: () => support.vertical,
}))

afterEach(cleanup)

const track = (label: string) => () => ({
  label,
  url: `blob:${label}`,
  color: '#38bdf8',
  buffer: null,
  gainNode: null,
  analyserNode: null,
  sourceNode: null,
  muted: false,
  soloed: false,
  volume: 0.8,
})

let Controls: typeof StemMixerStemControls

beforeAll(async () => {
  // The strip view is read once, when the module loads.
  localStorage.setItem('pitchperfect_mixer_strip_view', 'expanded')
  Controls = (await import('../StemMixerStemControls')).StemMixerStemControls
})

const renderDeck = () =>
  render(() => (
    <Controls
      vocal={track('Vocal')}
      midi={track('')}
      instrumental={track('Instrumental')}
      extras={() => []}
      anySoloed={() => false}
      toggleSolo={vi.fn()}
      toggleMute={vi.fn()}
      setTrackVolume={vi.fn()}
      handleDownload={vi.fn()}
    />
  ))

describe('the expanded deck', () => {
  it('lays its faders flat where a range cannot stand on its end', () => {
    support.vertical = false
    const { container } = renderDeck()
    const strips = container.querySelector('.sm-strips')
    expect(strips).toHaveClass('sm-strips-expanded')
    expect(strips).toHaveClass('sm-strips-flat-faders')
  })

  it('keeps vertical faders where the engine draws them', () => {
    support.vertical = true
    const { container } = renderDeck()
    const strips = container.querySelector('.sm-strips')
    expect(strips).toHaveClass('sm-strips-expanded')
    expect(strips).not.toHaveClass('sm-strips-flat-faders')
  })
})
