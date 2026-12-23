// ============================================================
// A build without the singers' portraits
// ============================================================
//
// LEGEND_PORTRAITS is one row of apps/mercurypitch/store-contents.mjs, on in
// every build. Turned off, the pictures under public/legends/ are not in the
// app, so nothing may ask for one: each singer is drawn as a constellation.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { VoiceprintRecord } from '@/db/services/voiceprint-service'
import type { LegendTier } from '@/features/mirror/LegendCaricature'

const mocks = vi.hoisted(() => ({ listVoiceprints: vi.fn() }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  LEGEND_PORTRAITS: false,
}))
vi.mock('@/db/services/voiceprint-service', () => ({
  listVoiceprints: mocks.listVoiceprints,
}))
vi.mock('@/db/services/user-service', () => ({ authVersion: () => 0 }))

import { LegendCaricature, LEGENDS, legendThumbSrc, legendTierSrc, } from '@/features/mirror/LegendCaricature'
import { renderSummaryCard } from '@/features/mirror/shared-voiceprint-card'
import { useVoiceConstellation } from '@/features/voice-constellation/useVoiceConstellation'
import { CONSTELLATION } from '@/features/voice-constellation/voice-constellation.messages'
import { VOICE_LEGENDS_URL, VoiceConstellationPage, } from '@/features/voice-constellation/VoiceConstellationMap'
import { VoiceConstellationSurface } from '@/features/voice-constellation/VoiceConstellationSurface'

const NAMES = Object.keys(LEGENDS)

function voiceprint(id: string, twin: string, at: string): VoiceprintRecord {
  return {
    id,
    twin,
    takenAt: at,
    source: 'mirror',
    summary: {
      lowMidi: 43,
      highMidi: 72,
      semitones: 29,
      accuracy: 82,
      steadiness: 76,
    },
  }
}

beforeEach(() => {
  mocks.listVoiceprints.mockReset()
})
afterEach(cleanup)

describe('a build without the portraits', () => {
  it('names no picture for any singer, at any size', () => {
    expect(NAMES.length).toBeGreaterThan(30)
    for (const name of NAMES) {
      for (const tier of ['thumb', 'mid', 'full'] satisfies LegendTier[]) {
        expect(legendTierSrc(name, tier), `${name}, ${tier}`).toBeUndefined()
      }
      expect(legendThumbSrc(name), name).toBeUndefined()
    }
  })

  it('draws each singer as a constellation, still named', () => {
    // The sky behind every drawing is 30 stars; the constellation is the rest.
    const SKY = 30
    for (const name of NAMES) {
      const { container, unmount } = render(() => (
        <LegendCaricature legend={name} tier="mid" />
      ))

      expect(container.querySelector('image'), name).toBeNull()
      expect(container.querySelectorAll('circle').length, name).toBeGreaterThan(
        SKY,
      )
      expect(screen.getByRole('img').getAttribute('aria-label')).toContain(name)
      unmount()
    }
  })

  it('makes no share card out of a picture it does not have', async () => {
    const summary = { lowMidi: 43, highMidi: 72 }

    expect(await renderSummaryCard(summary, 'Freddie Mercury', 'face')).toBe(
      null,
    )
  })

  it('opens a matched singer in the Voice Constellation, drawn, not a mystery', async () => {
    mocks.listVoiceprints.mockResolvedValue([
      voiceprint('now', 'Freddie Mercury', '2026-08-05T10:00:00.000Z'),
    ])
    render(() => <VoiceConstellationSurface onClose={vi.fn()} />)

    const opener = await screen.findByRole('button', {
      name: 'Open Freddie Mercury portrait details',
    })
    expect(opener.querySelector('img')).toBeNull()
    expect(opener.querySelector('svg[role="img"]')).not.toBeNull()

    const mystery = document.querySelector('[data-legend-card="frank-sinatra"]')
    expect(mystery?.querySelector('svg')).toBeNull()

    fireEvent.click(opener)
    const detail = await screen.findByRole('dialog', {
      name: 'Freddie Mercury',
    })
    await waitFor(() =>
      expect(detail.querySelector('svg[role="img"]')).not.toBeNull(),
    )
    expect(detail.querySelector('img')).toBeNull()
    expect(document.body.innerHTML).not.toContain('/legends/')
  })

  it('does not send the singer to the gallery of portraits on the website', async () => {
    mocks.listVoiceprints.mockResolvedValue([
      voiceprint('now', 'Freddie Mercury', '2026-08-05T10:00:00.000Z'),
    ])
    // The page alone, as the app draws it (ConstellationScreen.tsx).
    render(() => {
      const state = useVoiceConstellation()
      return <VoiceConstellationPage state={state} />
    })
    await screen.findByRole('button', {
      name: 'Open Freddie Mercury portrait details',
    })

    expect(screen.queryByText(CONSTELLATION.gallery)).toBeNull()
    expect(document.querySelector(`a[href="${VOICE_LEGENDS_URL}"]`)).toBeNull()
  })
})
