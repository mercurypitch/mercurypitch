// ============================================================
// Party score orb — the mark as a glass, filled to the notes hit
// ============================================================
//
// The MercuryPitch mark with its liquid risen to the score: the pitch wave
// rides on top, and threads of pitch run through the depth under it. When the
// number lands, a light goes once round the ring. From 90 up ring and liquid
// turn to gold, and a hundred fills the glass. The TV shows it after a song and
// at the end of the night, a phone after its own song.
//
// Glass, metal and liquid are pictures (scripts/draw-orb.mjs). Everything is
// sized in em, one em being the orb's width (brand.css), and moves by transform
// and opacity only, which old TV engines do smoothly.

import type { AfterVoice } from '../src/after-song'
import { movesLess, onceDrawn } from './common'
import { COUNT_SEC, GOLD_FROM } from './score-show'

/** The liquid's height for the first note and for all of them, in hundredths.
 * Below nothing, the wave would still stand at the bottom. */
const NOTHING = -15
const EMPTY = 6
const FULL = 96

const levelOf = (score: number): number =>
  score === 0 ? NOTHING : EMPTY + ((FULL - EMPTY) * score) / 100

/** How high the wave on top of it is, in hundredths, too. Near the top it gets
 * flatter, so that the glass is only full after all the notes. */
const WAVE_HIGH = 13
export function waveHigh(score: number): number {
  if (score === 100) return WAVE_HIGH
  return Math.min(WAVE_HIGH, (100 - levelOf(score)) * 0.62)
}

const WAVE = 'M0 5C8 0 16 0 24 5S40 10 48 5S64 0 72 5S88 10 96 5'

/** The strokes of the waterline, each so many em wide and so strong: a thin
 * light, and round it a glow that thins out. */
const STROKES = [
  [0.16, 0.04],
  [0.105, 0.06],
  [0.062, 0.1],
  [0.03, 0.2],
  [0.011, 1],
] as const

const SPECTRUM =
  `<defs><linearGradient id="orb-spectrum" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="48" y2="0" spreadMethod="repeat">` +
  `<stop offset="0" stop-color="#58a6ff" /><stop offset="0.33" stop-color="#2dd4bf" /><stop offset="0.67" stop-color="#bc8cff" /><stop offset="1" stop-color="#58a6ff" />` +
  `</linearGradient></defs>`

/** The liquid with its waterline, in one of the orb's two lights. The gold one
 * wells up under the blue with a wave of its own: if one only faded into the
 * other, the orb would be grey for a moment, just as the number lands. */
const liquid = (light: string, stroke: string, defs = ''): string =>
  `<div class="orb-water ${light}"><i class="orb-liquid"></i>` +
  `<svg class="orb-wave" viewBox="0 0 96 10" preserveAspectRatio="none" aria-hidden="true" focusable="false">${defs}` +
  `<path class="orb-crest" d="${WAVE}V11H0Z" />${STROKES.map(
    ([wide, strong]) =>
      `<path class="orb-line" d="${WAVE}" stroke="${stroke}" stroke-width="${wide}em" opacity="${strong}" vector-effect="non-scaling-stroke" />`,
  ).join('')}</svg></div>`

const ORB =
  `<div class="orb"><div class="orb-glow"></div><div class="orb-glow is-gold"></div>` +
  `<div class="orb-glass"><div class="orb-fill">` +
  `${liquid('is-blue', 'url(#orb-spectrum)', SPECTRUM)}${liquid('is-gold', '#ffdf9a')}</div></div>` +
  `<div class="orb-light"></div><div class="orb-ring"></div><div class="orb-ring is-gold"></div><div class="orb-glint"></div>` +
  `<div class="orb-text"><div class="orb-value"></div><div class="orb-unit">of the notes</div></div></div>`

/** Liquid level for a song without a number: the mark's own half-full waterline. */
const VOICE_LEVEL = 50

export type OrbKind = AfterVoice

const REASONS: Record<OrbKind, string> = {
  original: 'The original singer was on',
  few: 'Too few notes to count',
  'no-vocals': 'No vocals in this song',
}

/** What the orb shows for a score or an unscored voice card. */
export function orbDisplay(
  score: number | null,
  kind?: OrbKind,
): {
  target: number
  gold: boolean
  extraClass: string
  value: string
  unit: string
} {
  if (score !== null) {
    return {
      target: score,
      gold: score >= GOLD_FROM,
      extraClass: score === 100 ? ' is-full' : '',
      value: `${score}%`,
      unit: 'of the notes',
    }
  }
  return {
    target: VOICE_LEVEL,
    gold: false,
    extraClass: ' is-unscored',
    value: 'Not scored',
    unit: REASONS[kind ?? 'few'],
  }
}

export interface ScoreOrb {
  /** Fills up to `score` (0 to 100), or to half full for a song without a
   * number (`kind` says why), once for each `key`: drawing the page again
   * mustn't start it over. */
  show(
    key: string,
    score: number | null,
    kind?: OrbKind,
    countSec?: number,
  ): void
  clear(): void
}

export function createScoreOrb(box: HTMLElement): ScoreOrb {
  let filledFor: string | null = null

  function paint(orb: HTMLElement, shown: number, numbered: boolean): void {
    const fill = orb.querySelector<HTMLElement>('.orb-fill')
    const value = orb.querySelector('.orb-value')
    if (fill === null || value === null) return
    fill.style.transform = `translateY(${(100 - levelOf(shown)).toFixed(2)}%)`
    if (!numbered) return
    const text = `${Math.round(shown)}<span>%</span>`
    if (value.innerHTML !== text) value.innerHTML = text
  }

  return {
    show(key, score, kind, countSec = COUNT_SEC) {
      if (key === filledFor) return
      filledFor = key
      box.innerHTML = ORB
      const orb = box.firstElementChild as HTMLElement
      const display = orbDisplay(score, kind)
      const numbered = score !== null
      orb.querySelectorAll<SVGElement>('.orb-wave').forEach((wave) => {
        wave.style.height = `${waveHigh(display.target).toFixed(2)}%`
      })
      orb.className += display.extraClass
      if (!numbered) {
        const value = orb.querySelector('.orb-value')
        const unit = orb.querySelector('.orb-unit')
        if (value !== null) value.textContent = display.value
        if (unit !== null) unit.textContent = display.unit
      }
      const land = (): void => {
        paint(orb, display.target, numbered)
        orb.className += ' is-landed'
        if (display.gold) orb.className += ' is-top'
      }
      if (movesLess() || countSec <= 0) {
        land()
        return
      }
      paint(orb, 0, numbered)
      let began = 0
      const step = (): void => {
        if (filledFor !== key) return
        if (began === 0) began = Date.now()
        const done = (Date.now() - began) / (countSec * 1000)
        if (done >= 1) {
          land()
          return
        }
        paint(orb, display.target * (1 - Math.pow(1 - done, 3)), numbered)
        window.requestAnimationFrame(step)
      }
      onceDrawn(step)
    },
    clear() {
      if (filledFor === null) return
      filledFor = null
      box.innerHTML = ''
    },
  }
}
