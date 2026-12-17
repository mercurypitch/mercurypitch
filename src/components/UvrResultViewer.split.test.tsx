// ============================================================
// UVR Result Viewer: the instrument-parts split, in its own words
// ============================================================
//
// The split button says what it will do and where it runs, and a split in
// flight says how far it is. Both lines are built from values, so they are
// drawn here and read back whole.

import { render, waitFor } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type * as StemSplit from '@/lib/uvr-stem-split'
import { UvrResultViewer } from './UvrResultViewer'

// The viewer reads split progress from the module-level registry; stub it so
// a test can place a split on a session without running one.
const splitRegistry = vi.hoisted(() => ({
  value: {} as Record<
    string,
    { phase: 'uploading' | 'processing' | 'saving'; pct: number }
  >,
}))
vi.mock('@/lib/uvr-stem-split', async (importOriginal) => ({
  ...(await importOriginal<typeof StemSplit>()),
  activeStemSplits: () => splitRegistry.value,
}))

const outputs = {
  vocal: '/stems/vocal.wav',
  instrumental: '/stems/instrumental.wav',
}

describe('UvrResultViewer instrument parts', () => {
  afterEach(() => {
    splitRegistry.value = {}
  })

  it('says what the split does and where it runs', async () => {
    const { container } = render(() => (
      <UvrResultViewer outputs={outputs} sessionId="session-7" />
    ))

    // The button waits for any stored parts to load before it shows.
    await waitFor(() =>
      expect(container.querySelector('.rv-parts-split-btn')).not.toBeNull(),
    )
    expect(
      container.querySelector('.rv-parts-split-btn')?.getAttribute('title'),
    ).toMatch(
      /^Separate the instrumental into drums, bass, guitar and other\. Runs on the cloud GPU/,
    )
  })

  it('says a split near its end is still working', () => {
    splitRegistry.value = { 'session-7': { phase: 'processing', pct: 93 } }
    const { container } = render(() => (
      <UvrResultViewer outputs={outputs} sessionId="session-7" />
    ))

    expect(container.querySelector('.rv-parts-progress')?.textContent).toBe(
      'Separating… 93%, still working',
    )
  })
})
