// ============================================================
// Prepare reveal — the voice twin's card, made before it is due
// ============================================================
//
// A surface calls this as soon as it knows the range, while the singer reads
// the next instruction, and hands the result to <TwinReveal> when the twin's
// turn comes. By then the card is printed and the first second runs smoothly.

import { prefersReducedMotion } from '@/components/room-kit/reduced-motion'
import { isTvDevice, performanceMode } from '@/lib/device-tier'
import { SOFTWARE_RENDERER } from '@/lib/merc/gpu-gate'
import type { TwinReveal } from '@/lib/twin-reveal/twin-reveal'
import { createTwinReveal } from '@/lib/twin-reveal/twin-reveal'
import type { TwinMatch, TwinNotes } from './twin-card'
import { revealCard, twinNotes } from './twin-card'
import type { SingerArt } from './twin-picture'
import { twinMaterials } from './twin-picture'

export interface PreparedReveal {
  readonly match: TwinMatch
  readonly notes: TwinNotes
  readonly reveal: TwinReveal
}

/**
 * Where this device starts on the frame ladder. A TV and whoever asked for
 * performance in Settings start with less; everybody else with all of it,
 * and the frames decide. The detected tier is no help here: it counts the
 * cores a browser admits to, and Safari admits to few on a fast iPhone.
 */
function firstStep(): number {
  const mode = performanceMode()
  if (mode === 'low' || (mode === 'auto' && isTvDevice())) return 2
  return mode === 'balanced' ? 1 : 0
}

/**
 * Starts the card for a match and returns at once. Null where there is no
 * twin to show: a range that overlaps no voice type.
 */
export function prepareReveal(
  match: TwinMatch,
  art: SingerArt,
  options: { readonly software?: boolean } = {},
): PreparedReveal | null {
  const notes = twinNotes(match)
  if (notes === null) return null
  const card = revealCard(match, notes)
  const { common, ...words } = card.words
  const text = [...Object.values(words), ...common.map((p) => p.text)].join('')
  const reveal = createTwinReveal({
    card,
    materials: () => twinMaterials(art, text),
    isSoftware: (name) =>
      typeof name === 'string' && SOFTWARE_RENDERER.test(name),
    still: prefersReducedMotion(),
    startStep: firstStep(),
    software: options.software,
  })
  return { match, notes, reveal }
}
