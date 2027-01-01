// ============================================================
// One song: Drum Night, the beat as rings closing on the kit
// ============================================================
//
// The kit is the picture. A ring closes on each drum as its stroke comes, a
// drum that is hit lights up, and a word over it says how the hit sat on the
// beat.

import { TONES } from '../canvas-ink'
import { drumSpot } from '../drum-kit'
import type { DrumTap } from '../play-state'
import type { Drum } from '../song'
import { DRUM_HITS, until } from '../song'
import type { Drawing, Scene } from './scene'
import { drawTimingWord, WORD_SEC } from './timing-word'

const COLORS: Readonly<Record<Drum, string>> = {
  kick: '#ff9a82',
  snare: '#fff3dc',
  hat: '#ffd58a',
  tomh: '#ffc6ae',
  tom2: '#ffc6ae',
  toml: '#ffc6ae',
  crash: '#ffe2a0',
  ride: '#ffe2a0',
}

/** How early a ring starts to close, seconds. */
const RING_SEC = 0.72
const FLASH_SEC = 0.35
/** And how early the drum itself says that it is next. */
const NEXT_SEC = 0.2

/** The melody has no notes here: they melt into the drums as rooms change. */
const MELTS_INTO: readonly Drum[] = ['kick', 'snare', 'tomh', 'hat', 'toml']

function fillSkin(d: Drawing, drum: Drum, alpha: number): void {
  const { ctx } = d
  const spot = drumSpot(d.layout, drum)
  ctx.globalAlpha = d.alpha * alpha
  ctx.fillStyle = COLORS[drum]
  ctx.beginPath()
  ctx.ellipse(spot.x, spot.y, spot.rx * 0.97, spot.ry * 0.97, 0, 0, Math.PI * 2)
  ctx.fill()
}

function drawRings(d: Drawing): void {
  const { ctx } = d
  for (const hit of DRUM_HITS) {
    const left = until(hit.at, d.now)
    if (left <= 0 || left >= RING_SEC) continue
    const spot = drumSpot(d.layout, hit.drum)
    const far = d.still ? 0 : left / RING_SEC
    ctx.globalAlpha =
      d.alpha * (1 - left / RING_SEC) * (hit.drum === 'hat' ? 0.5 : 0.95)
    ctx.strokeStyle = COLORS[hit.drum]
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.ellipse(
      spot.x,
      spot.y,
      spot.rx * (1 + far * 0.9),
      spot.ry * (1 + far * 0.9),
      0,
      0,
      Math.PI * 2,
    )
    ctx.stroke()
    // The hi-hat comes on every beat, and would say it all the time.
    if (left >= NEXT_SEC || hit.drum === 'hat') continue
    fillSkin(d, hit.drum, (1 - left / NEXT_SEC) * 0.5)
  }
}

function drawTap(d: Drawing, tap: DrumTap): void {
  const since = d.clock - tap.at
  if (since > WORD_SEC) return
  const spot = drumSpot(d.layout, tap.drum)
  if (since < FLASH_SEC) {
    fillSkin(d, tap.drum, (1 - since / FLASH_SEC) * 0.85)
  }
  drawTimingWord(d, tap.word, since, {
    x: spot.x,
    foot: spot.y - spot.ry - 22,
  })
}

export const drums: Scene = {
  place(note, _at, layout, look) {
    const spot = drumSpot(layout, MELTS_INTO[note.index % MELTS_INTO.length])
    look.x = spot.x
    look.y = spot.y
    look.w = spot.rx * 2
    look.h = spot.ry * 2
    look.radius = 999
    look.turn = 0
    look.tone = TONES.amber
    look.alpha = 0
    look.glow = 0
    look.text = ''
    look.textAlpha = 0
  },

  under(d) {
    drawRings(d)
    for (const tap of d.play.taps) drawTap(d, tap)
    d.ctx.globalAlpha = 1
  },
}
