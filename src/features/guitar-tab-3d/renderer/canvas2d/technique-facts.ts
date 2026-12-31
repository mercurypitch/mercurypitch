// ============================================================
// Technique facts: what a bend or a slide says beside its note
// ============================================================

import type { GuitarBendType, GuitarSlideType, } from '@/lib/guitar/guitar-notation'
import { GUITAR_3D } from '../../guitar-3d.messages'

const QUARTERS = ['', '¼', '½', '¾'] as const

/**
 * How far a string is bent, as tablature writes it: in whole tones, to the
 * nearest quarter of one, "¾", "1½", "2". One whole tone is a word, "full".
 */
export function bendAmountLabel(semitones: number): string {
  const quarters = Math.round(Math.abs(semitones) * 2)
  if (quarters === 4) return GUITAR_3D.fullBend
  const whole = Math.floor(quarters / 4)
  const part = QUARTERS[quarters % 4]
  return whole === 0 && part !== '' ? part : `${whole}${part}`
}

export type BendVisualMotion = 'up' | 'down' | 'up-down' | 'hold'

export function bendVisualMotion(bendType: GuitarBendType): BendVisualMotion {
  if (bendType === 'release' || bendType === 'prebend-release') return 'down'
  if (bendType === 'bend-release') return 'up-down'
  if (bendType === 'hold') return 'hold'
  return 'up'
}

export function linkedTechniqueTargetFret(
  authoredFret: number | undefined,
  resolvedTargetFret: number | undefined,
): number | undefined {
  return resolvedTargetFret ?? authoredFret
}

export function slideInSourceFret(
  slideType: GuitarSlideType,
  currentFret: number,
  maxFret: number,
): number | undefined {
  if (slideType === 'into-from-below') return Math.max(0, currentFret - 2)
  if (slideType === 'into-from-above') {
    return Math.min(maxFret, currentFret + 2)
  }
  return undefined
}

export function slideOutTargetFret(
  slideType: GuitarSlideType,
  currentFret: number,
  maxFret: number,
): number | undefined {
  if (slideType === 'out-up' || slideType === 'pick-slide-up') {
    return Math.min(maxFret, currentFret + 2)
  }
  if (slideType === 'out-down' || slideType === 'pick-slide-down') {
    return Math.max(0, currentFret - 2)
  }
  return undefined
}

export function slideMarkLabel(slideType: GuitarSlideType): string {
  return slideType === 'pick-slide-up' || slideType === 'pick-slide-down'
    ? 'P.S.'
    : 'SL'
}
