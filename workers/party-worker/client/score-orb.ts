// ============================================================
// Party score orb — the mark as a glass, filled to the notes hit
// ============================================================
//
// The MercuryPitch mark with its liquid risen to the score: the pitch wave
// rides on top, and stays in view under the rim of a full one. From 90 up the
// rim turns to gold and rings, and a full score splashes over it. The TV shows
// it after a song and at the end of the night, a phone after its own song.
//
// Everything in it is sized in em, one em being the orb's width (brand.css),
// and moves by transform and opacity only, which old TV engines do smoothly.

const FILL_MS = 1800
/** The liquid's height for the first note and for all of them, in hundredths.
 * Below nothing, the wave would still stand at the bottom. */
const NOTHING = -15
const EMPTY = 6
const FULL = 91
/** A full glass carries a flatter wave, which stays whole under the rim. */
const FULL_WAVE = '7%'
/** From here on the orb rings. */
const TOP_SCORE = 90

/** The splash of a full glass, drop by drop: where on the crest it leaves,
 * how fast to the side and up, and its size, in orb widths and seconds. Most
 * of it goes one way, as a splash does. */
const DROPS = [
  [-0.17, -0.44, 0.95, 0.03],
  [-0.11, -0.2, 1.3, 0.042],
  [-0.06, -0.62, 0.8, 0.022],
  [-0.02, -0.08, 1.52, 0.034],
  [0.02, 0.62, 1.48, 0.026],
  [0.04, 0.14, 1.58, 0.05],
  [0.07, 0.3, 1.36, 0.03],
  [0.09, 0.05, 1.12, 0.02],
  [0.11, 0.5, 1.22, 0.044],
  [0.13, 0.22, 0.98, 0.024],
  [0.16, 0.7, 1.4, 0.036],
  [0.19, 0.86, 1.02, 0.028],
  [0.21, 0.58, 0.76, 0.046],
  [0.23, 0.98, 1.2, 0.022],
]
const FALL = 3.3
const SPLASH_SEC = 1.25
/** Where the splash starts, above the orb's middle (.orb-splash). */
const CREST = 0.38

const stops = (colors: string[]): string =>
  ['0', '0.35', '0.6', '0.8', '1']
    .map((at, n) => `<stop offset="${at}" stop-color="${colors[n]}" />`)
    .join('')
const metal = (id: string, colors: string[]): string =>
  `<linearGradient id="${id}" x1="0.15" y1="0" x2="0.85" y2="1">${stops(colors)}</linearGradient>`

const ORB =
  '<div class="orb"><div class="orb-rings"><i></i><i></i><i></i></div>' +
  '<div class="orb-glow"></div><div class="orb-glass"><div class="orb-fill">' +
  '<svg class="orb-wave" viewBox="0 0 96 10" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
  '<defs><linearGradient id="orb-spectrum" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="48" y2="0" spreadMethod="repeat">' +
  '<stop offset="0" stop-color="#58a6ff" /><stop offset="0.33" stop-color="#2dd4bf" /><stop offset="0.67" stop-color="#bc8cff" /><stop offset="1" stop-color="#58a6ff" />' +
  '</linearGradient></defs>' +
  '<path class="orb-crest" d="M0 5C8 0 16 0 24 5S40 10 48 5S64 0 72 5S88 10 96 5V11H0Z" />' +
  '<path class="orb-line" d="M0 5C8 0 16 0 24 5S40 10 48 5S64 0 72 5S88 10 96 5" stroke="url(#orb-spectrum)" vector-effect="non-scaling-stroke" />' +
  '</svg><div class="orb-liquid"></div></div>' +
  '<div class="orb-light"></div><div class="orb-shine"></div></div>' +
  '<svg class="orb-rim" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><defs>' +
  metal('orb-chrome', ['#fff', '#aeb9c6', '#566274', '#eef3f8', '#8793a2']) +
  metal('orb-gold', ['#fff6d6', '#ffc861', '#a86814', '#ffe3a0', '#c98a2b']) +
  '</defs><circle cx="50" cy="50" r="49.35" stroke="url(#orb-chrome)" />' +
  '<circle class="orb-gold" cx="50" cy="50" r="49.1" stroke="url(#orb-gold)" /></svg>' +
  '<div class="orb-splash"></div>' +
  '<div class="orb-text"><div class="orb-value"></div><div class="orb-unit">of the notes</div></div></div>'

export interface ScoreOrb {
  /** Fills up to `score`, 0 to 100, once for each `key`: drawing the page
   * again mustn't start it over. */
  show(key: string, score: number): void
  clear(): void
}

function movesLess(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/** `spread` narrows the splash where words stand beside the orb. */
export function createScoreOrb(box: HTMLElement, spread = 1): ScoreOrb {
  let filledFor: string | null = null

  /** Throws the drops up from the crest and lets them fall, once. They show
   * outside the glass only, drawn out along their way. */
  function splash(orb: HTMLElement, key: string): void {
    const pool = orb.querySelector('.orb-splash')
    if (pool === null) return
    const drops = DROPS.map(([, , , size]) => {
      const drop = document.createElement('i')
      drop.style.width = `${size}em`
      drop.style.height = `${size}em`
      pool.appendChild(drop)
      return drop
    })
    const began = Date.now()
    const step = (): void => {
      const t = (Date.now() - began) / 1000
      if (filledFor !== key || t >= SPLASH_SEC) {
        pool.innerHTML = ''
        return
      }
      const left = 1 - t / SPLASH_SEC
      drops.forEach((drop, n) => {
        const [x, side, up, size] = DROPS[n]
        const across = x + side * spread * t
        const down = (FALL / 2) * t * t - up * t
        const way = Math.atan2(FALL * t - up, side * spread)
        const middle = size / 2
        const fromMiddle = Math.sqrt(
          (across + middle) ** 2 + (down + middle - CREST) ** 2,
        )
        drop.style.transform = `translate(${across.toFixed(3)}em, ${down.toFixed(3)}em) rotate(${way.toFixed(2)}rad) scale(1.7, 0.8)`
        drop.style.opacity =
          fromMiddle < 0.5 ? '0' : Math.min(1, left * 3).toFixed(2)
      })
      window.requestAnimationFrame(step)
    }
    step()
  }

  function paint(orb: HTMLElement, shown: number): void {
    const fill = orb.querySelector<HTMLElement>('.orb-fill')
    const value = orb.querySelector('.orb-value')
    if (fill === null || value === null) return
    const level = shown === 0 ? NOTHING : EMPTY + ((FULL - EMPTY) * shown) / 100
    fill.style.transform = `translateY(${(100 - level).toFixed(2)}%)`
    const text = `${Math.round(shown)}%`
    if (value.textContent !== text) value.textContent = text
  }

  return {
    show(key, score) {
      if (key === filledFor) return
      filledFor = key
      box.innerHTML = ORB
      const orb = box.firstElementChild as HTMLElement
      const began = Date.now()
      const wait = movesLess() ? 0 : FILL_MS
      if (score === 0) orb.className = 'orb is-none'
      const wave = orb.querySelector<SVGElement>('.orb-wave')
      if (score === 100 && wave !== null) wave.style.height = FULL_WAVE
      const step = (): void => {
        if (filledFor !== key) return
        const done = wait === 0 ? 1 : Math.min(1, (Date.now() - began) / wait)
        paint(orb, score * (1 - Math.pow(1 - done, 3)))
        if (done < 1) window.requestAnimationFrame(step)
        else if (score >= TOP_SCORE) {
          orb.className = 'orb is-top'
          if (score === 100 && wait > 0) splash(orb, key)
        }
      }
      step()
    },
    clear() {
      if (filledFor === null) return
      filledFor = null
      box.innerHTML = ''
    },
  }
}
