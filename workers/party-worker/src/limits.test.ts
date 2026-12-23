import { describe, expect, it } from 'vitest'
import { addressKey, WindowLimit } from './limits'

describe('window limit', () => {
  it('lets the first few through, then waits for the next window', () => {
    const limit = new WindowLimit<string>(2, 1000)
    expect([0, 1, 2].map((now) => limit.isOver('a', now))).toEqual([
      false,
      false,
      true,
    ])
    expect(limit.isOver('b', 3)).toBe(false)
    expect(limit.isOver('a', 1000)).toBe(false)
  })
})

describe('address key', () => {
  it('keeps an IPv4 address and counts IPv6 by its /64', () => {
    expect(addressKey('192.0.2.7')).toBe('192.0.2.7')
    const home = addressKey('2001:db8:1:2:aaaa:bbbb:cccc:dddd')
    expect(home).toBe('2001:db8:1:2::/64')
    expect(addressKey('2001:db8:1:2::1')).toBe(home)
    expect(addressKey('2001:db8:1:3::1')).not.toBe(home)
    expect(addressKey('::1')).toBe('0:0:0:0::/64')
    expect(addressKey(null)).toBe('local')
  })
})
