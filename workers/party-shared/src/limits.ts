// ============================================================
// Party limits — how often one phone or one address may ask
// ============================================================

/** Counts per key in fixed windows, in memory. A room that sleeps forgets
 * them, which only ever happens after a quiet spell. */
export class WindowLimit<Key> {
  private readonly windows = new Map<Key, { start: number; count: number }>()

  constructor(
    private readonly max: number,
    private readonly windowMs: number,
  ) {}

  /** Counts this one, and says whether it is over the limit. */
  isOver(key: Key, now: number): boolean {
    const window = this.windows.get(key)
    if (window === undefined || now - window.start >= this.windowMs) {
      this.windows.set(key, { start: now, count: 1 })
      return false
    }
    window.count += 1
    return window.count > this.max
  }

  forget(key: Key): void {
    this.windows.delete(key)
  }
}

/**
 * The key an address is counted under. IPv6 counts by its /64, because one
 * home or one rented server owns all of it and could otherwise ask from a new
 * address every time (as ipRateLimitKey does in workers/db-worker/src/auth.ts).
 */
export function addressKey(ip: string | null): string {
  if (ip === null || ip === '') return 'local'
  if (!ip.includes(':')) return ip
  const [head = '', tail] = ip.split('::')
  const first = head === '' ? [] : head.split(':')
  const last = tail === undefined || tail === '' ? [] : tail.split(':')
  const zeros = Math.max(0, 8 - first.length - last.length)
  const groups = [...first, ...Array<string>(zeros).fill('0'), ...last]
  return `${groups.slice(0, 4).join(':')}::/64`
}
