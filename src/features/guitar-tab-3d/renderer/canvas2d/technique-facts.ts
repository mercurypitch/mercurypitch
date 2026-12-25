// ============================================================
// Technique facts: what a bend or a slide says beside its note
// ============================================================

import type { GuitarBendType, GuitarSlideType, } from '@/lib/guitar/guitar-notation'
import { formatFixed } from '@/lib/i18n/format'
import { GUITAR_3D } from '../../guitar-3d.messages'

export function bendAmountLabel(semitones: number): string {
  const amount = Math.abs(semitones)
  if (Math.abs(amount - 0.5) < 0.05) return '¼'
  if (Math.abs(amount - 1) < 0.05) return '½'
  if (Math.abs(amount - 2) < 0.05) return GUITAR_3D.fullBend
  return GUITAR_3D.semitones(amount, { n: formatFixed(amount, 1) })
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
