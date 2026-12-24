// ── JamPeerList ─────────────────────────────────────────────────────
// What somebody reads when a peer can't be reached.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getIceServers, resetIceServers } from '@/lib/jam/ice-servers'
import type { JamPeer } from '@/lib/jam/types'
import { JamPeerList } from './JamPeerList'

const peer = (connectionState: JamPeer['connectionState']): JamPeer =>
  ({ id: 'p', displayName: 'Ana', connectionState, latency: 0 }) as JamPeer
const hint = (): string | null =>
  screen.queryByTestId('jam-peer-failed-hint')?.textContent ?? null

afterEach(() => {
  cleanup()
  resetIceServers()
})

describe('the hint below the peers', () => {
  it('is there only when one of them failed', () => {
    render(() => <JamPeerList peers={[peer('connected')]} />)
    expect(hint()).toBe(null)
  })

  it('speaks of the firewall, and of the relay once that is out', async () => {
    render(() => <JamPeerList peers={[peer('failed')]} />)
    expect(hint()).toMatch(/shows which side it is\.$/)
    const answer = { iceServers: [{ urls: ['stun:x'] }], isRelayOut: true }
    await getIceServers(
      'ABCDEFGH',
      vi.fn(async () => Response.json(answer)),
    )
    expect(hint()).toContain("the relay that gets past one isn't available")
  })
})
