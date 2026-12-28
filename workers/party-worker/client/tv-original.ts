// ============================================================
// Party TV original singer — the button, the slider and the artist's voice
// ============================================================
//
// For our own songs. The voice of an example song comes from the web, a
// phone's song brings its own (voice-in.ts). The button is there once the voice
// is. Whatever goes wrong with it, the backing goes on alone.

import { exampleVoiceUrl } from '../src/example-songs'
import type { OriginalSinger } from '../src/original'
import { ORIGINAL, ORIGINAL_AT_FIRST, originalMix } from '../src/original'
import type { ClientMessage, PublicItem, PublicState } from '../src/protocol'
import type { Mp4Sound } from './mp4-sound'
import { readMp4Sound } from './mp4-sound'
import type { OriginalSound } from './original-sound'
import { playAlong } from './original-sound'
import { contextMaker } from './sound-pieces'
import type { RemoteAction } from './tv-remote'

/** What was pressed here counts for so long before the room has said it. */
const ASKED_MS = 2000
/** How long the slider stays open after the last change or press. */
const SLIDER_MS = 5000
/** Held arrows send to the room at most this often; closing flushes at once. */
const SEND_MS = 350
/** The room and the phone hear it for a moment longer. */
const ECHO_MS = 1000
/** A backing that stops so soon after the voice came on was stopped by it. */
const BLAME_MS = 6000
const STANDS_MS = 2500

interface OriginalEvents {
  send(message: ClientMessage): void
  onChange(): void
  onNote(line: string): void
}

/** The backing, as the voice has to know it. */
export interface Backing {
  position(): number
  isOn(): boolean
  isRunning(): boolean
  isWaiting(): boolean
  context(): AudioContext | null
  play(): void
  setLevel(level: number): void
}

/** What the buttons show. */
export interface OriginalView extends OriginalSinger {
  /** The TV has the voice of the song on stage. */
  here: boolean
  /** The slider is open, and the remote's arrows move it now. */
  hasArrows: boolean
}

export interface TvOriginal {
  /** Null once this page has no party any more. */
  follow(party: PublicState | null): void
  /** The room lost sight of this page. */
  tellAgain(): void
  load(item: PublicItem, backing: Backing): void
  /** Some twenty times a second. `fromPhone`: the voice a phone sent, or null
   * as long as there is none. */
  tick(fromPhone: Blob | null): void
  /** The backing stands, and nobody asked for it. True if the voice did that:
   * then that is off, and the backing goes on. */
  isToBlame(): boolean
  stop(): void
  /** The phone's microphone may hear the artist now. */
  isHeard(): boolean
  view(): OriginalView
  /** False when the button means nothing now. */
  act(action: RemoteAction): boolean
  describe(): string
}

/** The slider's setting, open window and undo snapshot, separate from audio. */
function createSliderControl(
  isHere: () => boolean,
  events: Pick<OriginalEvents, 'send' | 'onChange'>,
) {
  let setting = ORIGINAL_AT_FIRST
  let sentSetting: OriginalSinger | null = null
  /** Pressed here, and not yet back from the room. */
  let askedAt = 0
  let sendTimer = 0
  let arrowsUntil = 0
  let arrowsTimer = 0
  /** What was set before the slider opened, so Back can put it back. */
  let beforeOpen: OriginalSinger | null = null

  const hasArrows = (): boolean => isHere() && Date.now() < arrowsUntil
  const sameAs = (other: OriginalSinger | null): boolean =>
    other !== null && other.on === setting.on && other.level === setting.level

  function sendNow(): void {
    if (sameAs(sentSetting)) return
    sentSetting = { ...setting }
    askedAt = Date.now()
    events.send({ t: 'original', on: setting.on, level: setting.level })
  }

  function flush(): void {
    window.clearTimeout(sendTimer)
    sendTimer = 0
    sendNow()
  }

  function cooldown(): void {
    sendTimer = window.setTimeout(() => {
      sendTimer = 0
      if (!sameAs(sentSetting)) {
        sendNow()
        cooldown()
      }
    }, SEND_MS)
  }

  function set(next: Partial<OriginalSinger>, immediate = true): void {
    setting = { ...setting, ...next }
    askedAt = Date.now()
    events.onChange()
    if (immediate) {
      flush()
      return
    }
    if (sendTimer === 0) {
      sendNow()
      cooldown()
    }
  }

  function holdArrows(ms: number): void {
    arrowsUntil = Date.now() + ms
    window.clearTimeout(arrowsTimer)
    if (ms > 0) {
      arrowsTimer = window.setTimeout(() => {
        beforeOpen = null
        flush()
        events.onChange()
      }, ms + 50)
    } else {
      beforeOpen = null
    }
  }

  function open(): void {
    if (!hasArrows()) beforeOpen = { ...setting }
    holdArrows(SLIDER_MS)
  }

  function turnOffKeepingLevel(immediate = true): void {
    set({ on: false, level: beforeOpen?.level ?? setting.level }, immediate)
  }

  function step(by: number): void {
    const { least, most } = ORIGINAL
    holdArrows(SLIDER_MS)
    if (by < 0) {
      if (!setting.on) events.onChange()
      else if (setting.level <= least) turnOffKeepingLevel(false)
      else set({ level: Math.max(least, setting.level + by) }, false)
      return
    }
    if (!setting.on) {
      set({ on: true, level: least }, false)
      return
    }
    const level = Math.min(most, setting.level + by)
    if (level === setting.level) events.onChange()
    else set({ level }, false)
  }

  function cancel(): void {
    const saved = beforeOpen
    holdArrows(0)
    if (
      saved !== null &&
      (saved.on !== setting.on || saved.level !== setting.level)
    ) {
      set(saved)
    } else {
      flush()
      events.onChange()
    }
  }

  function toggle(): void {
    if (!setting.on) {
      open()
      set({ on: true })
    } else if (!hasArrows()) {
      open()
      events.onChange()
    } else {
      holdArrows(0)
      set({ on: false })
    }
  }

  function slide(): void {
    open()
    if (setting.on) events.onChange()
    else set({ on: true })
  }

  function pickOff(): void {
    open()
    if (setting.on) turnOffKeepingLevel()
    else events.onChange()
  }

  function act(action: RemoteAction): boolean {
    if (!isHere()) return false
    switch (action) {
      case 'original':
        toggle()
        return true
      case 'slide':
        slide()
        return true
      case 'softer':
        step(-ORIGINAL.step)
        return true
      case 'louder':
        step(ORIGINAL.step)
        return true
      case 'leave':
        holdArrows(0)
        flush()
        events.onChange()
        return true
      case 'cancel':
        if (!hasArrows()) return false
        cancel()
        return true
      case 'off':
        pickOff()
        return true
      default:
        open()
        set({ on: true, level: Number(action.slice('level-'.length)) })
        return true
    }
  }

  return {
    setting: () => setting,
    hasArrows,
    close: () => {
      holdArrows(0)
      flush()
    },
    follow(party: PublicState | null) {
      const said = party === null ? undefined : party.original
      if (said === undefined) return
      const isSame = said.on === setting.on && said.level === setting.level
      const hasUnsent = sendTimer !== 0 && !sameAs(sentSetting)
      if (!isSame && (hasUnsent || Date.now() - askedAt < ASKED_MS)) return
      askedAt = 0
      setting = { on: said.on, level: said.level }
      sentSetting = { ...setting }
      if (!isSame) {
        if (!setting.on) holdArrows(0)
        else if (beforeOpen !== null) beforeOpen = { ...setting }
      }
    },
    act,
  }
}

export function createOriginal(events: OriginalEvents): TvOriginal {
  let item: PublicItem | null = null
  let backing: Backing | null = null
  let sound: Mp4Sound | null = null
  let playing: OriginalSound | null = null
  /** It is being read or fetched, or there is none to be had. */
  let isAsked = false
  /** This TV can't. No song asks again. */
  let isBroken = contextMaker() === undefined
  let heardAt = 0
  let beganAt = 0
  let movedAt = 0
  let position = -1
  /** The backing has waited for the web beside the voice, in this song. */
  let hasWaited = false

  const isHere = (): boolean => sound !== null && !isBroken
  const slider = createSliderControl(isHere, events)

  function tell(): void {
    if (item !== null)
      events.send({ t: 'originalHere', itemId: isHere() ? item.id : '' })
  }

  /** Reads the voice of the song that is on. */
  function take(bytes: Promise<ArrayBuffer>): void {
    const of = item
    isAsked = true
    bytes
      .then((file) => {
        if (item !== of) return
        sound = readMp4Sound(file)
        tell()
        events.onChange()
      })
      .catch((error: unknown) => {
        if (item === of) events.onNote(`no original singer: ${String(error)}`)
      })
  }

  function fetchExample(id: string): Promise<ArrayBuffer> {
    return fetch(exampleVoiceUrl(id)).then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      return response.arrayBuffer()
    })
  }

  function silence(): void {
    playing?.stop()
    playing = null
    beganAt = 0
    backing?.setLevel(1)
  }

  function giveUp(why: string): void {
    events.onNote(`no original singer on this TV: ${why}`)
    isBroken = true
    slider.close()
    silence()
    tell()
    events.onChange()
  }

  function start(from: Mp4Sound, beside: Backing): OriginalSound | null {
    try {
      const started = playAlong(from, beside.context(), giveUp)
      events.onNote(
        `original singer on, ${beside.context() === null ? 'beside' : 'with'} the backing`,
      )
      return started
    } catch (error) {
      giveUp(String(error))
      return null
    }
  }

  /** The voice came on just now, and the backing went. */
  const isFresh = (): boolean =>
    beganAt !== 0 && Date.now() - beganAt < BLAME_MS

  /** A slow connection is no fault of this TV. The voice makes way, and comes
   * back with the backing: once, and then again with the next song. */
  function stepBack(): void {
    silence()
    movedAt = Date.now()
    if (hasWaited) {
      events.onNote('no original singer: the song waits for the connection')
      sound = null
      slider.close()
      tell()
      events.onChange()
    }
    hasWaited = true
  }

  function watch(on: Backing): void {
    const at = on.position()
    if (at !== position || !on.isOn()) movedAt = Date.now()
    position = at
    if (Date.now() - movedAt < STANDS_MS || !isFresh()) return
    if (on.isWaiting()) {
      stepBack()
      // In case it was the voice after all, and took the TV's only player.
      on.play()
      return
    }
    giveUp('the backing stood still')
    on.play()
  }

  return {
    follow: slider.follow,
    tellAgain: tell,
    load(next, beside) {
      item = next
      backing = beside
      sound = null
      isAsked = false
      position = -1
      hasWaited = false
    },
    tick(fromPhone) {
      if (item === null || backing === null || isBroken) return
      const isRunning = backing.isRunning()
      if (!isAsked && item.media.kind === 'phone' && fromPhone !== null)
        take(new Response(fromPhone).arrayBuffer())
      // The backing has the line to itself until it sounds.
      if (!isAsked && item.media.kind === 'example' && isRunning)
        take(fetchExample(item.media.id))
      if (sound === null) return
      const setting = slider.setting()
      if (!setting.on) {
        playing?.rest()
        beganAt = 0
        backing.setLevel(1)
        return
      }
      if (playing === null && isRunning) playing = start(sound, backing)
      if (playing === null) return
      const mix = originalMix(setting)
      playing.setLevel(mix.voice)
      playing.follow(isRunning ? backing.position() : null)
      const isSounding = playing.isSounding()
      if (isSounding) heardAt = Date.now()
      if (isSounding && beganAt === 0) beganAt = Date.now()
      // Softer only beside a voice that can be heard.
      backing.setLevel(isSounding ? mix.backing : 1)
      watch(backing)
    },
    isToBlame() {
      if (!isFresh()) return false
      giveUp('it paused the backing')
      return true
    },
    stop() {
      silence()
      item = null
      backing = null
      sound = null
      slider.close()
    },
    isHeard: () => Date.now() - heardAt < ECHO_MS,
    view: () => ({
      ...slider.setting(),
      here: isHere(),
      hasArrows: slider.hasArrows(),
    }),
    act: slider.act,
    describe: () => {
      const setting = slider.setting()
      if (playing === null || !setting.on) return ''
      return ` | original singer ${setting.level}, ${playing.describe()}`
    },
  }
}
