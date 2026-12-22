// ── Device label ─────────────────────────────────────────────────────
// What one device calls itself to another during a sync.
//
// Shown on the far side ("Connected: Android phone"), so the person
// standing between two of their own devices can tell which one just
// connected. A user-agent sniff is exactly wrong for feature decisions
// and exactly right for a friendly name: being wrong here mislabels a
// chip, nothing more.
//
// The two devices may speak different languages. So the name goes in
// English, as every app has sent it, with the device's kind beside it, and
// the far side writes the word of its own language for a kind it knows
// (device-label.messages.ts). An older app sends the name alone, and
// signaling carries nothing else: such a name is one of the same few words,
// so it is read back into its kind. Any other name is drawn as it came.

import { isTvDevice } from '@/lib/device-tier'
import { SYNC_DEVICE, SYNC_DEVICE_ENGLISH } from './device-label.messages'

const ENGLISH = SYNC_DEVICE_ENGLISH.device.cases

type SyncDeviceKind = keyof typeof ENGLISH

/** A device as it names itself to another one. */
export interface SyncDevice {
  /** Its name, in English. */
  readonly label: string
  /** What it is, where its app says so: a kind this app may not know. */
  readonly kind?: string
}

function kindOfThisDevice(): SyncDeviceKind {
  if (isTvDevice()) return 'tv'
  const ua = navigator.userAgent
  if (/iPhone/i.test(ua)) return 'iphone'
  // Modern iPadOS reports itself as macOS; the touch check catches it.
  if (
    /iPad/i.test(ua) ||
    (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)
  ) {
    return 'ipad'
  }
  if (/Android/i.test(ua)) {
    return /Mobile/i.test(ua) ? 'android-phone' : 'android-tablet'
  }
  return 'computer'
}

/** This device, for the far side to name. */
export function syncDevice(): SyncDevice {
  const kind = kindOfThisDevice()
  return { label: ENGLISH[kind], kind }
}

/** This device's name in English, for what carries a name and nothing else. */
export function syncDeviceLabel(): string {
  return syncDevice().label
}

/** The far device's name, in the language this app speaks. */
export function syncDeviceName({ label, kind }: SyncDevice): string {
  const kinds = Object.keys(ENGLISH) as SyncDeviceKind[]
  const known =
    kinds.find((each) => each === kind) ??
    kinds.find((each) => ENGLISH[each] === label)
  return known === undefined ? label : SYNC_DEVICE.device(known)
}
