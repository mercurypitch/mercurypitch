import { describe, expect, it } from 'vitest'
import { isRelayed, troubleBetween, waysOf } from './song-link'

/** A description as a browser writes it. The addresses are from the ranges
 * kept for documentation. */
const from = (...addresses: string[]): string =>
  [
    'v=0',
    'a=candidate:1 1 udp 2122260223 4f0a1b2c-0000-4000-8000-000000000000.local 51000 typ host generation 0',
    ...addresses.map(
      (address, n) =>
        `a=candidate:${n + 2} 1 udp 1686052607 ${address} 6${n}001 typ srflx raddr 0.0.0.0 rport 0 generation 0`,
    ),
    '',
  ].join('\r\n')

describe('the log of a link that fails', () => {
  it('names the kinds of addresses, and no address', () => {
    expect(waysOf(from('192.0.2.7', '198.51.100.9'))).toBe('hidden+outside')
    const open =
      'a=candidate:1 1 udp 2122260223 203.0.113.5 51000 typ host generation 0\r\n'
    expect(waysOf(open)).toBe('local')
    const relay = `${from('192.0.2.7')}a=candidate:9 1 udp 41885439 203.0.113.9 50000 typ relay raddr 192.0.2.7 rport 60001\r\n`
    expect(waysOf(relay)).toBe('hidden+outside+relay')
    expect(waysOf('v=0\r\n')).toBe('none')
  })
})

describe('the way a link has found', () => {
  /** A link whose used pair has these two ends, beside one that isn't used. */
  const link = (mine: string, theirs: string): RTCPeerConnection =>
    ({
      getStats: async () =>
        new Map<string, object>([
          ['p0', { localCandidateId: 'x', remoteCandidateId: 'x' }],
          ['p1', { localCandidateId: 'm', remoteCandidateId: 't' }],
          ['x', { candidateType: 'relay' }],
          ['m', { candidateType: mine }],
          ['t', { candidateType: theirs }],
          ['w', { type: 'transport', selectedCandidatePairId: 'p1' }],
        ]),
    }) as unknown as RTCPeerConnection

  it('is the relay when either end uses it', async () => {
    expect(await isRelayed(link('relay', 'host'))).toBe(true)
    expect(await isRelayed(link('prflx', 'relay'))).toBe(true)
    expect(await isRelayed(link('host', 'srflx'))).toBe(false)
  })

  it('is taken for a direct one where the browser says nothing', async () => {
    const mute = { getStats: () => Promise.reject(new Error('closed')) }
    expect(await isRelayed(mute as unknown as RTCPeerConnection)).toBe(false)
    const empty = { getStats: async () => new Map<string, object>() }
    expect(await isRelayed(empty as unknown as RTCPeerConnection)).toBe(false)
    // Chromium 56 wants a callback.
    const old = {
      getStats: () => {
        throw new TypeError('1 argument required')
      },
    }
    expect(await isRelayed(old as unknown as RTCPeerConnection)).toBe(false)
  })
})

describe('two devices that don’t connect', () => {
  it('are on different networks when the internet sees two addresses', () => {
    expect(troubleBetween(from('192.0.2.7'), from('198.51.100.9'))).toBe(
      'apart',
    )
  })

  it('are on one that keeps them apart when it sees the same', () => {
    const here = from('192.0.2.7')
    expect(troubleBetween(here, from('192.0.2.7'))).toBe('fenced')
    expect(troubleBetween(here, from('198.51.100.9', '192.0.2.7'))).toBe(
      'fenced',
    )
  })

  it('leave it open as long as an address is unknown', () => {
    expect(troubleBetween(from(), from('198.51.100.9'))).toBe('unreached')
    expect(troubleBetween(from('192.0.2.7'), '')).toBe('unreached')
    // Every device has a modern address of its own, on one network too.
    const [one, two] = [from('2001:db8::1'), from('2001:db8::2')]
    expect(troubleBetween(one, two)).toBe('unreached')
  })
})
