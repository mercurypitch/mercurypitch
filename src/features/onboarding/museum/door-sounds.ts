// ============================================================
// Door sounds: one short note for each door of the Room Hall
// ============================================================
//
// A note is struck like a small wooden bar as a door comes to the middle, and
// is over within a tenth of a second. From the Ear Lab to the Guitar they
// make a small scale, so one hears which way the hall goes. A switch beside
// the hall turns them off, and the browser remembers it.
//
// The notes have a clock of their own, and no sound of the page waits for
// them. It is made in a press, for no browser lets a page sound before one,
// and a browser that refuses leaves the hall silent. It doesn't ask for the
// unlock clip (audio-unlock.ts), which would make the notes heard on a phone
// whose ring switch is off. Once no door has moved for a while the clock is
// closed: on an iPhone a running one holds on to the page's sound
// (sound-start.ts).

import { PRESS_LEAD_SECS } from '@/lib/audio-press-lead'
import { createPersistedSignal } from '@/lib/storage'

export const [doorSounds, setDoorSounds] = createPersistedSignal<boolean>(
  'pitchperfect_door_sounds',
  true,
  { validator: (value): value is boolean => typeof value === 'boolean' },
)

/** The clock is closed after this long without a press or a note, ms. */
const RESTS_AFTER = 20_000

/** The bar's two tones: how high over the note, how loud, and how soon they
 *  are gone (the time constant of their decay, seconds). */
const TONES = [
  { times: 1, peak: 0.26, decay: 0.0231 },
  { times: 3.93, peak: 0.055, decay: 0.014 },
] as const
/** From silence to the peak, seconds. */
const ATTACK = 0.003
/** After this many time constants a tone is under -69 dB of its peak. */
const GONE = 8
/** The knock of the mallet: a breath of noise, seconds and loudness. */
const KNOCK = { lasts: 0.012, peak: 0.045 } as const

/** A door that comes while the clock still wakes is struck as soon as it has,
 *  if that is within this, ms. Later, no note belongs to what one sees. */
const WAKES_WITHIN = 200

interface Clock {
  readonly context: AudioContext
  readonly into: AudioNode
  readonly knock: AudioBuffer
  /** Done once the browser has let sound in. */
  wakes: Promise<unknown>
}

let clock: Clock | null = null
let resting: number | undefined

function makeClock(): Clock | null {
  const Context =
    globalThis.AudioContext ??
    (globalThis as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (Context === undefined) return null
  const context = new Context({ latencyHint: 'interactive' })
  const soft = context.createBiquadFilter()
  soft.type = 'lowpass'
  soft.frequency.value = 3600
  const level = context.createGain()
  level.gain.value = 0.5
  soft.connect(level)
  level.connect(context.destination)
  const length = Math.round(context.sampleRate * KNOCK.lasts)
  const knock = context.createBuffer(1, length, context.sampleRate)
  const samples = knock.getChannelData(0)
  for (let i = 0; i < length; i++) {
    samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 2
  }
  return { context, into: soft, knock, wakes: Promise.resolve() }
}

/** Closes the clock. The next press makes another. */
export function restDoorSounds(): void {
  window.clearTimeout(resting)
  resting = undefined
  const was = clock
  clock = null
  if (was === null || was.context.state === 'closed') return
  was.context.close().catch(() => undefined)
}

/** The clock stays for a while yet. */
function keepClock(): void {
  window.clearTimeout(resting)
  resting = window.setTimeout(restDoorSounds, RESTS_AFTER)
}

/** Makes the clock, or wakes it. Only in a press: see letDoorsSound. */
export function wakeDoorSounds(): void {
  if (!doorSounds()) return
  try {
    if (clock === null || clock.context.state === 'closed') clock = makeClock()
    if (clock === null) return
    if (clock.context.state !== 'running') {
      clock.wakes = clock.context.resume().catch(() => undefined)
    }
    keepClock()
  } catch {
    // No sound here. The hall moves without it.
    clock = null
  }
}

/** What a browser takes for a press: a finger or a button that lets go, a
 *  click and a key. Only there does it let sound in. */
const PRESSES = ['pointerup', 'touchend', 'click', 'keydown'] as const

/** Lets the doors sound from the first press on this element on. Returns the
 *  end of it. */
export function letDoorsSound(surface: HTMLElement): () => void {
  for (const press of PRESSES) {
    surface.addEventListener(press, wakeDoorSounds, {
      capture: true,
      passive: true,
    })
  }
  return () => {
    for (const press of PRESSES) {
      surface.removeEventListener(press, wakeDoorSounds, true)
    }
    restDoorSounds()
  }
}

function strike(
  { context, into, knock }: Clock,
  note: number,
  loud: number,
): void {
  if (context.state !== 'running') return
  try {
    const at = context.currentTime + PRESS_LEAD_SECS
    for (const tone of TONES) {
      const bar = context.createOscillator()
      const level = context.createGain()
      bar.frequency.value = note * tone.times
      const peak = at + ATTACK
      level.gain.value = 0
      level.gain.setValueAtTime(0.0001, at)
      level.gain.exponentialRampToValueAtTime(tone.peak * loud, peak)
      level.gain.setTargetAtTime(0, peak, tone.decay)
      bar.connect(level)
      level.connect(into)
      bar.start(at)
      bar.stop(peak + tone.decay * GONE)
      bar.onended = () => level.disconnect()
    }
    const mallet = context.createBufferSource()
    const level = context.createGain()
    mallet.buffer = knock
    level.gain.value = KNOCK.peak * loud
    mallet.connect(level)
    level.connect(into)
    mallet.start(at)
    mallet.onended = () => level.disconnect()
  } catch {
    // A note is a garnish: without it the door is there all the same.
  }
}

/** Sounds a door's note, in Hz. `loud` is 1 for the door the hall stays at.
 *  Silent where the switch is off or the browser hasn't let sound in. */
export function soundDoor(note: number, loud = 1): void {
  const now = clock
  if (!doorSounds() || now === null) return
  keepClock()
  if (now.context.state === 'running') {
    strike(now, note, loud)
    return
  }
  const asked = performance.now()
  void now.wakes.then(() => {
    const soon = performance.now() - asked < WAKES_WITHIN
    if (soon && clock === now) strike(now, note, loud)
  })
}

/** Turns the sounds on or off. On, they answer with this door's note. */
export function switchDoorSounds(on: boolean, note: number): void {
  setDoorSounds(on)
  if (!on) {
    restDoorSounds()
    return
  }
  wakeDoorSounds()
  soundDoor(note)
}
