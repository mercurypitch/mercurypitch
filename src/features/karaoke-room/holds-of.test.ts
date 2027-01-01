// What the Karaoke room tells the shell's hider: each thing alone keeps the
// controls on screen, and with none of them they may go.

import { createSignal } from 'solid-js'
import { describe, expect, it } from 'vitest'
import type { HostedMixerControls } from '@/components/stem-mixer-hosting'
import { holdsOf } from './holds-of'

function room() {
  const [sheet, setSheet] = createSignal(false)
  const [overlay, setOverlay] = createSignal(false)
  const [loading, setLoading] = createSignal(false)
  const [loadError, setLoadError] = createSignal('')
  const [interrupted, setInterrupted] = createSignal(false)
  const [stalled, setStalled] = createSignal(false)
  const mixer = {
    overlayOpen: overlay,
    loading,
    loadError,
    interrupted,
    stalled,
  } as unknown as HostedMixerControls
  const holds = holdsOf(() => mixer, [() => false, sheet])
  return {
    holds,
    setSheet,
    setOverlay,
    setLoading,
    setLoadError,
    setInterrupted,
    setStalled,
  }
}

describe('holdsOf', () => {
  it('holds nothing while a song just plays, nor with no mixer yet', () => {
    for (const holds of [room().holds, holdsOf(() => null, [() => false])]) {
      expect(holds.isRoomOverlayOpen()).toBe(false)
      expect(holds.isLoading()).toBe(false)
      expect(holds.hasError()).toBe(false)
    }
  })

  it('counts any of the sheets, and the stage’s own', () => {
    const one = room()
    one.setSheet(true)
    expect(one.holds.isRoomOverlayOpen()).toBe(true)
    const two = room()
    two.setOverlay(true)
    expect(two.holds.isRoomOverlayOpen()).toBe(true)
  })

  it('counts a song that loads, fails, stalls or lost its sound to a call', () => {
    const loads = room()
    loads.setLoading(true)
    expect(loads.holds.isLoading()).toBe(true)
    const fails = room()
    fails.setLoadError('Try again.')
    expect(fails.holds.hasError()).toBe(true)
    const stalls = room()
    stalls.setStalled(true)
    expect(stalls.holds.hasError()).toBe(true)
    const calls = room()
    calls.setInterrupted(true)
    expect(calls.holds.hasError()).toBe(true)
  })
})
