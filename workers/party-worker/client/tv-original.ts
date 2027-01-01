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
import { randomHex } from './common'
import type { Mp4Sound } from './mp4-sound'
import { readMp4Sound } from './mp4-sound'
import type { OriginalSound } from './original-sound'
import { playAlong } from './original-sound'
import { contextMaker } from './sound-pieces'
import type { RemoteAction } from './tv-remote'

/** What was pressed here counts for so long before an older room has said it. */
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
  /** The voice comes out of the TV at this moment. */
  isSounding(): boolean
  view(): OriginalView
  /** Undoes and closes the slider if open; false when already closed. */
  cancel(): boolean
  /** False when the button means nothing now. */
  act(action: RemoteAction): boolean
  describe(): string
}

const sameSetting = (a: OriginalSinger, b: OriginalSinger): boolean =>
  a.on === b.on && a.level === b.level

/** The next slider setting for a step of `by` (-10 or +10), or null at an end. */
function steppedSetting(
  current: OriginalSinger,
  by: number,
  beforeOpen: OriginalSinger | null,
): OriginalSinger | null {
  const { least, most } = ORIGINAL
  if (by < 0) {
    if (!current.on) return null
    if (current.level <= least)
      return { on: false, level: beforeOpen?.level ?? current.level }
    return { on: true, level: Math.max(least, current.level + by) }
  }
  if (!current.on) return { on: true, level: least }
  const level = Math.min(most, current.level + by)
  return level === current.level ? null : { on: true, level }
}

/** The slider's setting, open window and undo snapshot, separate from audio. */
function createSliderControl(
  isHere: () => boolean,
  events: Pick<OriginalEvents, 'send' | 'onChange'>,
) {
  let setting = ORIGINAL_AT_FIRST
  let sentSetting: OriginalSinger | null = null
  /** Id of the last change this TV sent, until confirmed or reconnected. */
  let sentId: string | null = null
  /** Pressed here, and not yet back from an older room that sends no id. */
  let askedAt = 0
  let sendTimer = 0
  let arrowsUntil = 0
  let arrowsTimer = 0
  /** What was set before the slider opened, so Back can put it back. */
  let beforeOpen: OriginalSinger | null = null

  const hasArrows = (): boolean => isHere() && Date.now() < arrowsUntil
  const sameAs = (other: OriginalSinger | null): boolean =>
    other !== null && sameSetting(other, setting)

  const clearSend = (): void => {
    window.clearTimeout(sendTimer)
    sendTimer = 0
  }

  function sendNow(): void {
    if (sameAs(sentSetting)) return
    const id = randomHex(6)
    sentSetting = { ...setting }
    sentId = id
    askedAt = Date.now()
    events.send({ t: 'original', on: setting.on, level: setting.level, id })
  }

  function flush(): void {
    clearSend()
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

  function step(by: number): void {
    holdArrows(SLIDER_MS)
    const next = steppedSetting(setting, by, beforeOpen)
    if (next === null) events.onChange()
    else set(next, false)
  }

  function cancel(): boolean {
    if (!hasArrows()) return false
    const saved = beforeOpen
    holdArrows(0)
    if (saved !== null && !sameSetting(saved, setting)) {
      set(saved)
    } else {
      flush()
      events.onChange()
    }
    return true
  }

  function leave(): boolean {
    if (!hasArrows()) return false
    holdArrows(0)
    flush()
    events.onChange()
    return true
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

  function act(action: RemoteAction): boolean {
    if (!isHere()) return false
    switch (action) {
      case 'original':
        toggle()
        return true
      case 'slide':
        open()
        if (setting.on) events.onChange()
        else set({ on: true })
        return true
      case 'softer':
        step(-ORIGINAL.step)
        return true
      case 'louder':
        step(ORIGINAL.step)
        return true
      case 'leave':
        return leave()
      case 'cancel':
        return cancel()
      case 'off':
        open()
        if (setting.on)
          set({ on: false, level: beforeOpen?.level ?? setting.level })
        else events.onChange()
        return true
      default:
        open()
        set({ on: true, level: Number(action.slice('level-'.length)) })
        return true
    }
  }

  function take(said: OriginalSinger): void {
    const isSame = sameSetting(said, setting)
    setting = { on: said.on, level: said.level }
    sentSetting = { ...setting }
    if (!isSame) {
      if (!setting.on) holdArrows(0)
      else if (beforeOpen !== null) beforeOpen = { ...setting }
      events.onChange()
    }
  }

  function followWithId(said: OriginalSinger, id: string): void {
    if (sentId !== null && id !== sentId) return
    if (
      sentId !== null &&
      sentSetting !== null &&
      sameSetting(said, sentSetting)
    ) {
      askedAt = 0
      if (sameAs(sentSetting)) sentId = null
      return
    }
    clearSend()
    sentId = null
    askedAt = 0
    take(said)
  }

  function followWithoutId(said: OriginalSinger): void {
    if (sendTimer !== 0 && !sameAs(sentSetting)) return
    if (!sameSetting(said, setting) && Date.now() - askedAt < ASKED_MS) return
    askedAt = 0
    take(said)
  }

  return {
    setting: () => setting,
    hasArrows,
    close: () => {
      holdArrows(0)
      flush()
    },
    resetSync: () => {
      clearSend()
      sentId = null
      askedAt = 0
      sentSetting = null
    },
    follow(party: PublicState | null) {
      const said = party === null ? undefined : party.original
      if (said === undefined) return
      if (said.id !== undefined) followWithId(said, said.id)
      else followWithoutId(said)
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
    tellAgain() {
      slider.resetSync()
      tell()
    },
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
      const at = isRunning ? backing.position() : null
      if (!setting.on) {
        playing?.rest(at)
        beganAt = 0
        backing.setLevel(1)
        return
      }
      if (playing === null && isRunning) playing = start(sound, backing)
      if (playing === null) return
      const mix = originalMix(setting)
      playing.setLevel(mix.voice)
      playing.follow(at)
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
    isSounding: () => playing !== null && playing.isSounding(),
    view: () => ({
      ...slider.setting(),
      here: isHere(),
      hasArrows: slider.hasArrows(),
    }),
    cancel: () => slider.act('cancel'),
    act: slider.act,
    describe: () => {
      const setting = slider.setting()
      if (playing === null || !setting.on) return ''
      return ` | original singer ${setting.level}, ${playing.describe()}`
    },
  }
}
