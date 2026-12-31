// ============================================================
// Break a glass with your voice, screen by screen
// ============================================================
//
// What a visitor meets between the first page and the results: everything
// that can go wrong with the microphone, the siren that finds the glass its
// note, the takes with their countdowns, playbacks and rests, the effects, the
// takes that are kept, and what is said once a card was handed on. The
// English pins and the walk in the pseudo-language read the same screens,
// each reached as a singer reaches it, on a fake clock.
//
// A test that uses this mocks the room's edges (glass-edges.fixture.ts) and
// opens each screen on a page of its own (`openPage`, `leavePage`).

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { vi } from 'vitest'
import { classifyError, heldElsewhere } from '@/lib/mic-errors'
import type { Written } from '@/lib/tv-stage/recording-context.fixture'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import { readableCanvases } from './glass-canvas.fixture'
import { cards, device, freshEdges, held, mic, SILENCE, singer, siren, } from './glass-edges.fixture'
import { GlassApp } from './GlassApp'

/** How long a take is, once it is decoded. */
const TAKE_SECONDS = 4.2

let painted: Written[] = []

/** The lines painted on the page's canvases, in order. */
export const paintedLines = (): string[] => painted.map(({ text }) => text)

/** A page nobody has touched, whose clock stands still. */
export function openPage(): void {
  vi.useFakeTimers({
    now: new Date(2026, 8, 22, 12),
    toFake: [
      'setTimeout',
      'clearTimeout',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'performance',
      'Date',
    ],
  })
  localStorage.clear()
  freshEdges()
  painted = readableCanvases()
  vi.stubGlobal('scrollTo', () => undefined)
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  const node = () => ({ connect: () => undefined, disconnect: () => undefined })
  vi.stubGlobal(
    'AudioContext',
    class {
      state = 'running'
      currentTime = 0
      close = async () => undefined
      resume = async () => undefined
      createMediaStreamSource = node
      createBufferSource = () => ({
        ...node(),
        start: () => undefined,
        stop: () => undefined,
      })
      decodeAudioData = async () => ({
        duration: TAKE_SECONDS,
        getChannelData: () => new Float32Array(720).fill(0.4),
      })
    },
  )
}

/** Puts back what a screen left behind it. Call it after each. */
export function leavePage(): void {
  cleanup()
  resetNotifications()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  localStorage.clear()
}

/** Lets the page's clock run on, with whatever waits for it. */
export const pass = (ms: number): Promise<unknown> =>
  vi.advanceTimersByTimeAsync(ms)

/** What a press loads by itself has loaded, and has been taken in. */
async function settled(): Promise<void> {
  await pass(0)
  await vi.dynamicImportSettled()
  await pass(0)
}

/** The first element there that `selector` matches. */
export function found(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector)
  if (element === null) throw new Error(`no ${selector} on the page`)
  return element
}

/** Presses the button of that name and waits for what it does at once. */
export async function press(name: string): Promise<void> {
  fireEvent.click(screen.getByRole('button', { name }))
  await settled()
}

/** The room, without the foot that stands under every screen. */
const room = (): HTMLElement => found('.glass-main')

async function open(): Promise<HTMLElement> {
  render(() => <GlassApp />)
  await settled()
  return room()
}

/** The level is listened to for nine tenths of a second, twice if it is low. */
const LISTENED = 950
/** A breath of two seconds, and the eight of the siren. */
const BREATH = 2000
const SIREN = 8100
/** The countdown before the first take; the next ones have two seconds. */
const FIRST_COUNT = 3000
const COUNT = 2000
const TAKE = 8100
/** The pane has burst and its shards have come down. */
const BURST = 4000

/** Start was pressed, `ms` ago. */
async function started(ms: number): Promise<HTMLElement> {
  await open()
  await press('Start singing')
  await pass(ms)
  return room()
}

/** Up to G4: the glass rings three semitones under it, at E4. */
const TO_G4 = siren(48, 67)
const E4 = 64

/** "I'm ready", and a siren. */
async function glided(sung = TO_G4): Promise<HTMLElement> {
  await press("I'm ready")
  singer.sings = sung
  await pass(BREATH + SIREN)
  return room()
}

/** The glass has its note. */
async function announced(): Promise<HTMLElement> {
  await started(LISTENED)
  return glided()
}

/** One note alone, twice: no siren, so the glass is given a note near it. */
async function announcedFromLittle(): Promise<HTMLElement> {
  await started(LISTENED)
  await glided(held(57))
  return glided(held(57))
}

/** The first take is under way, `ms` ago. */
async function taking(sung = SILENCE, ms = 500): Promise<HTMLElement> {
  await announced()
  await press("I'm ready")
  singer.sings = sung
  await pass(FIRST_COUNT + ms)
  return room()
}

/** The first take is over, sung `off` cents beside the glass's note. */
async function playedBack(off = 100): Promise<HTMLElement> {
  return taking(held(E4, off), TAKE)
}

/** The first take was played back, and the room waits. */
async function rested(off = 100): Promise<HTMLElement> {
  await playedBack(off)
  await pass(TAKE)
  return room()
}

/** A second take, sung `off` cents beside the note, until it is over. */
async function sungAgain(off: number): Promise<void> {
  singer.sings = held(E4, off)
  await press('Sing again')
  await pass(COUNT + TAKE)
}

/** The glass broke at the first try. */
async function shattered(): Promise<HTMLElement> {
  await taking(held(E4), 2500)
  await pass(BURST)
  await settled()
  return room()
}

/** The session was ended after a take, and the glass still stands. */
async function gaveUp(): Promise<HTMLElement> {
  await rested()
  await press('End session')
  return room()
}

/** The results' first button. */
export const shareCard = (): Promise<void> => press('Share the shatter card')

/** What the last visit came to, on Tuesday, 15 September 2026. */
function lastVisit(
  targetMidi: number,
  bestLockMs: number,
  precisionCents: number | null,
): void {
  localStorage.setItem(
    'glass.baseline.v1',
    JSON.stringify({
      at: new Date(2026, 8, 15, 12).getTime(),
      targetMidi,
      shatterRep: 0,
      bestLockMs,
      precisionCents,
    }),
  )
}

const refuses = (error: unknown) => () => Promise.reject(error)

const DESK = { deviceId: 'in-use', label: 'Desk Mic' }
const WEBCAM = { deviceId: 'webcam', label: '' }

/** The microphones a test names: they are nobody's to translate. */
export const MIC_NAMES = [DESK.label]

/** Two microphones, and the one in use hears next to nothing. */
async function hearsLittle(label = DESK.label): Promise<HTMLElement> {
  Object.assign(mic, { label, inputs: [DESK, WEBCAM] })
  singer.level = 0.001
  return started(2 * LISTENED)
}

export const SCREENS = {
  'the first page': open,
  'how it works': async () => {
    await open()
    await press('How it works')
    return room()
  },

  // ── The microphone ──
  'the microphone is asked for': async () => {
    mic.open = () => new Promise(() => undefined)
    return started(LISTENED)
  },
  'the microphone is listened to': () => started(100),
  'a microphone with a name is listened to': () => {
    mic.label = DESK.label
    return started(100)
  },
  'the only microphone hears little': () => {
    singer.level = 0.001
    return started(2 * LISTENED)
  },
  'one of two microphones hears little': () => hearsLittle(),
  'one of two microphones hears little, and has no name': () => hearsLittle(''),
  'the other microphone does not open': async () => {
    mic.prefer = refuses(undefined)
    await hearsLittle()
    fireEvent.change(found('#glass-mic-select'), {
      target: { value: WEBCAM.deviceId },
    })
    await settled()
    return room()
  },
  'the browser refuses the microphone': () => {
    mic.open = refuses(classifyError({ name: 'NotAllowedError' }))
    return started(0)
  },
  'another tab has the microphone': () => {
    mic.open = refuses(heldElsewhere())
    return started(0)
  },
  'the microphone fails without a word': () => {
    mic.open = refuses(undefined)
    return started(0)
  },
  'the privacy note is open': async () => {
    await started(100)
    await press('Privacy: how your audio is handled')
    return room()
  },

  // ── The glass finds its note ──
  'the siren is shown': () => started(LISTENED),
  'a breath before the siren': async () => {
    await started(LISTENED)
    await press("I'm ready")
    return room()
  },
  'the siren is sung': async () => {
    await started(LISTENED)
    await press("I'm ready")
    singer.sings = TO_G4
    await pass(BREATH + 1000)
    return room()
  },
  'the siren was too short': async () => {
    await started(LISTENED)
    return glided(held(57))
  },
  'no siren was heard': async () => {
    await started(LISTENED)
    await glided(SILENCE)
    return glided(SILENCE)
  },
  'the glass has its note': announced,
  'the glass has a note from what was heard': announcedFromLittle,

  // ── A take ──
  'before the first take': async () => {
    await announced()
    await press("I'm ready")
    return room()
  },
  'the first take': () => taking(),
  'headphones are asked for': async () => {
    await taking()
    await press('Hear yourself live off')
    return room()
  },
  'the voice is heard live': async () => {
    await taking()
    await press('Hear yourself live off')
    await press("I'm wearing headphones")
    return room()
  },
  'the speakers fed back': async () => {
    await taking()
    await press('Hear yourself live off')
    await press("I'm wearing headphones")
    singer.level = 0.5
    await pass(1000)
    return room()
  },
  'the take is played back': () => playedBack(),
  'between two takes': () => rested(),
  'a take is heard again': async () => {
    await rested()
    await press('Play take 1')
    return room()
  },
  'a take is being kept': async () => {
    await rested()
    device.answer = () => new Promise(() => undefined)
    await press('Keep take 1 in voice history')
    return room()
  },
  'a take has been on its way for long': async () => {
    await rested()
    device.answer = () => new Promise(() => undefined)
    await press('Keep take 1 in voice history')
    await pass(4100)
    return room()
  },
  'the seventh take': async () => {
    await rested()
    for (let rep = 2; rep <= 6; rep += 1) {
      await sungAgain(100)
      await pass(TAKE)
    }
    await press('Sing again')
    return room()
  },

  // ── The results ──
  'the glass bursts': () => taking(held(E4), 2500),
  'shattered at the first try': shattered,
  'shattered on the second': async () => {
    await rested()
    await sungAgain(10)
    await pass(BURST)
    await settled()
    return room()
  },
  'the glass held': gaveUp,
  'nothing was sung, and the glass held': async () => {
    await taking(SILENCE, TAKE)
    await press('End session')
    return room()
  },
  'the glass held, and the last visit was another': async () => {
    lastVisit(62, 1200, 112)
    await rested()
    await sungAgain(60)
    await press('End session')
    return room()
  },
  'the card will be a tall one': async () => {
    await gaveUp()
    await press('Story format off')
    return room()
  },
  'the card was shared': async () => {
    await shattered()
    await shareCard()
    return room()
  },
  'the card was saved': async () => {
    cards.outcome = 'downloaded'
    await gaveUp()
    await shareCard()
    return room()
  },
  'the card was copied': async () => {
    await shattered()
    await press('Copy card')
    return room()
  },
  'the card could not be copied': async () => {
    cards.copied = 'failed'
    await shattered()
    await press('Copy card')
    return room()
  },
} satisfies Record<string, () => Promise<HTMLElement>>

export type GlassScreen = keyof typeof SCREENS

/** What a voice does in a take, by what it is told. */
export const SUNG = {
  nothing: SILENCE,
  'on the note': held(E4, 20),
  'a little high': held(E4, 60),
  'a little low': held(E4, -69),
  'too high': held(E4, 300),
  'too low': held(E4, -300),
  'far too high': held(E4, 1200),
  'far too low': held(E4, -1200),
} as const

export type Told = keyof typeof SUNG

/** A take in which the voice does that, long enough to be told. */
export const toldFor = (told: Told): Promise<HTMLElement> =>
  taking(SUNG[told], 600)

/** On the note until the glass rings: just before it breaks. */
export const ringing = (): Promise<HTMLElement> => taking(held(E4), 1600)

type Kept = Awaited<ReturnType<typeof device.answer>>

/** What the device may say to a take it is asked to keep. */
export const KEEPING = {
  'is there': async () => ({ ok: true, roomAvailable: true }) as Kept,
  'has no room': async () =>
    ({ ok: false, quotaExceeded: true, roomAvailable: false }) as Kept,
  'did not take it': async () =>
    ({ ok: false, quotaExceeded: false, roomAvailable: true }) as Kept,
  'failed on the way': refuses(new Error('the database is gone')),
} satisfies Record<string, typeof device.answer>

/** Keep was pressed on the first take between two takes, and answered. */
export async function kept(
  answer: typeof device.answer,
): Promise<{ room: HTMLElement; notices: string[] }> {
  await rested()
  device.answer = answer
  await press('Keep take 1 in voice history')
  return {
    room: room(),
    notices: notifications().map((notice) => notice.message),
  }
}

/** The foot that stands under every screen of the room. */
export async function foot(): Promise<HTMLElement> {
  await open()
  return found('.glass-foot')
}

/** A link in the foot was pressed, and says where it leads while it loads. */
export async function leaving(name: string): Promise<HTMLElement> {
  await open()
  const link = screen.getByRole('link', { name })
  // The page stays: once the link has answered, the way is barred.
  window.addEventListener('click', (event) => event.preventDefault(), {
    once: true,
  })
  fireEvent.click(link)
  return link
}
