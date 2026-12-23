// ============================================================
// The karaoke studio's lines that take a value
// ============================================================
//
// A count, or the device in hand. A count is a run of text of its own beside
// its words, as the studio has always drawn it: drawn as one run, the line's
// letters would stand a fraction of a pixel over.

import type { JSX } from 'solid-js'
import { deviceNoun } from '@/lib/device-noun'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { KARAOKE_STUDIO } from './karaoke-studio.messages'

/** How many songs have what was typed in their name. */
export const foundLine = (n: number): JSX.Element =>
  withSlots(KARAOKE_STUDIO.found(n, slots('n')), { n: () => n })

/** The heading over the songs that only the singer's other devices hold. */
export const elsewhereHeading = (n: number): JSX.Element =>
  withSlots(KARAOKE_STUDIO.elsewhere(n, slots('n')), { n: () => n })

/** Under it: why they do not play on this one. */
export const elsewhereLine = (): string =>
  KARAOKE_STUDIO.elsewhereText(deviceNoun())

/** Asked before every song is deleted: what goes, and what stays. */
export const deleteAllLine = (): string =>
  KARAOKE_STUDIO.deleteAllText(deviceNoun())
