import { describe, expect, it } from 'vitest'
import { areApart, waysOf } from './song-link'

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
    expect(waysOf('v=0\r\n')).toBe('none')
  })
})

describe('two devices', () => {
  it('are on different networks when the internet sees two addresses', () => {
    expect(areApart(from('192.0.2.7'), from('198.51.100.9'))).toBe(true)
    expect(areApart(from('192.0.2.7'), from('192.0.2.7'))).toBe(false)
  })

  it('may be on the same one as long as an address is unknown', () => {
    expect(areApart(from(), from('198.51.100.9'))).toBe(false)
    expect(areApart(from('192.0.2.7'), '')).toBe(false)
    // Every device has a modern address of its own, on one network too.
    expect(areApart(from('2001:db8::1'), from('2001:db8::2'))).toBe(false)
  })

  it('are together when one of the addresses is the same', () => {
    expect(
      areApart(from('192.0.2.7'), from('198.51.100.9', '192.0.2.7')),
    ).toBe(false)
  })
})
