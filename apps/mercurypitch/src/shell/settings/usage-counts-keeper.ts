// ============================================================
// Usage counts on a phone: the switch, kept where the phone does not clear it
// ============================================================
//
// The shared switch (src/lib/usage-counts.ts) keeps its answer in
// localStorage, which a phone may clear for its web views on its own. A
// singer who had turned the counts off would then be counted again without
// being asked. So the app keeps the answer in the storage port too
// (PORTED_KEYS, src/lib/storage-port.ts), the store that already holds who
// this device is, and puts it back at start.
//
// The two copies can disagree: a write to the port can fail, and a phone can
// clear the web view. Off in either one means off.

import { readStored, writeStored } from '@/lib/storage-port'
import { setUsageCountsOn, USAGE_COUNTS_KEY, usageCountsOn, } from '@/lib/usage-counts'

/**
 * Put the singer's answer back. main.tsx calls it once the port is read and
 * before the first render, which is what starts everything that counts.
 */
export function restoreUsageCounts(): void {
  const offInPort = readStored(USAGE_COUNTS_KEY) === 'off'
  const offHere = !usageCountsOn()
  if (offInPort === offHere) return
  if (offInPort) setUsageCountsOn(false)
  else writeStored(USAGE_COUNTS_KEY, 'off')
}

/** The singer's answer in Settings: in force at once, and kept in both. */
export function keepUsageCounts(next: boolean): void {
  setUsageCountsOn(next)
  writeStored(USAGE_COUNTS_KEY, next ? 'on' : 'off')
}
