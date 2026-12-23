// ============================================================
// Party score orb — the mark as a glass, filled to the notes hit
// ============================================================
//
// The MercuryPitch mark with its liquid risen to the score: the pitch wave
// rides on top, and stays in view under the rim of a full one. From 90 up it
// rings in gold, and a full score spills over. The TV shows it after a song
// and at the end of the night, a phone after its own song.
//
// Everything in it is sized in em, one em being the orb's width (brand.css),
// and moves by transform and opacity only, which old TV engines do smoothly.

const FILL_MS = 1800
/** The liquid's height for no notes and for all of them, in hundredths. */
const EMPTY = 6
const FULL = 88
/** From here on the orb rings. */
const TOP_SCORE = 90

const ORB =
  '<div class="orb"><div class="orb-rings"><i></i><i></i><i></i></div>' +
  '<div class="orb-glass"><div class="orb-fill">' +
  '<svg class="orb-wave" viewBox="0 0 96 10" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
  '<defs><linearGradient id="orb-spectrum" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="48" y2="0" spreadMethod="repeat">' +
  '<stop offset="0" stop-color="#58a6ff" /><stop offset="0.33" stop-color="#2dd4bf" /><stop offset="0.67" stop-color="#bc8cff" /><stop offset="1" stop-color="#58a6ff" />' +
  '</linearGradient></defs>' +
  '<path class="orb-crest" d="M0 5C8 0 16 0 24 5S40 10 48 5S64 0 72 5S88 10 96 5V11H0Z" />' +
  '<path class="orb-line" d="M0 5C8 0 16 0 24 5S40 10 48 5S64 0 72 5S88 10 96 5" vector-effect="non-scaling-stroke" />' +
  '</svg><div class="orb-liquid"></div></div>' +
  '<div class="orb-shine"></div></div><div class="orb-rim"></div>' +
  '<div class="orb-drops"><i></i><i></i><i></i></div><div class="orb-drops is-left"><i></i><i></i><i></i></div>' +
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

export function createScoreOrb(box: HTMLElement): ScoreOrb {
  let filledFor: string | null = null

  function paint(orb: HTMLElement, shown: number): void {
    const fill = orb.querySelector<HTMLElement>('.orb-fill')
    const value = orb.querySelector('.orb-value')
    if (fill === null || value === null) return
    const level = shown === 0 ? 0 : EMPTY + ((FULL - EMPTY) * shown) / 100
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
      const step = (): void => {
        if (filledFor !== key) return
        const done = wait === 0 ? 1 : Math.min(1, (Date.now() - began) / wait)
        paint(orb, score * (1 - Math.pow(1 - done, 3)))
        if (done < 1) window.requestAnimationFrame(step)
        else if (score >= TOP_SCORE)
          orb.className = score === 100 ? 'orb is-top is-full' : 'orb is-top'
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
