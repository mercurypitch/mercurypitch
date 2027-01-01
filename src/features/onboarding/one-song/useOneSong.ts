// ============================================================
// One song: where the visitor is, and what their hands do
// ============================================================
//
// Ties the song's sound, the microphone and the taps together. What the page
// shows is in signals; what the canvas reads once a frame is in `play`
// (play-state.ts). The order of the rooms is fixed but for the instrument,
// and nothing is ever closed: the way on is there from the first moment, and
// only lights up once the room's one thing was done.

import type { Accessor } from 'solid-js'
import { createEffect, createMemo, createSignal, on, onCleanup, onMount, untrack, } from 'solid-js'
import { isConsentBannerOpen } from '@/lib/consent'
import { clamp } from './canvas-ink'
import { DRUM_SOUND, drumSpot, drumUnder, offTheBeat } from './drum-kit'
import type { Layout } from './geometry'
import { keyUnder } from './geometry'
import { ONE_SONG } from './one-song.messages'
import type { PlayState } from './play-state'
import { freshPlay, GUESTS } from './play-state'
import type { Instrument, RoomId } from './rooms'
import { ENOUGH, ENOUGH_TIME_MS, INSTRUMENT_STOP, isInstrument, levelsFor, startFrom, stopsWith, } from './rooms'
import { loudness, NOTES, singBed, wrap } from './song'
import type { SongPart } from './song-parts'
import type { SoundState } from './song-sound'
import { createSongSound } from './song-sound'
import { createExampleLine, createVoiceLine } from './sung-line'
import { chordForStrum, noteForStrum, noteForTap, STRING_GAP_SEC, stringCrossed, STRUM_GAP_SEC, timingOf, timingOfNote, } from './taps'
import type { Opened, Trouble } from './visitor-voice'
import { createVisitorVoice, microphoneAllowed } from './visitor-voice'

/** Below this much of the singer, the stage is the visitor's. */
const SINGER_GONE = 12
/** How long a count of notes stands on the button. */
const COUNT_STANDS_MS = 2600
/** A breath this long ends a phrase, and its notes are counted. */
const PHRASE_ENDS_SEC = 1.3
/** Singing for this long is singing, in tune or not. */
const SUNG_ENOUGH_SEC = 1.6
/** A muted song is out of the air after this, and out of the microphone. */
const FADES_SEC = 1
/** The guests come one after the other. */
const FIRST_GUEST_MS = 500
const NEXT_GUEST_MS = 260

export interface SingButton {
  /** Whose voice it is: the visitor's, or the example's. */
  own: boolean
  /** The microphone is on, or the example voice sings. */
  on: boolean
  singing: boolean
  /** Notes they held in the last phrase, or null while none are shown. */
  notes: number | null
  /** They asked for their own voice, and why it did not come on. */
  trouble: Trouble | null
}

const SILENT: SingButton = {
  own: false,
  on: false,
  singing: false,
  notes: null,
  trouble: null,
}

export interface OneSongOptions {
  layout: Accessor<Layout>
  /** The visitor sang into this page already, so it may listen again. */
  heardBefore: () => boolean
  /** A room to begin in, by its name; any other name begins at Sing. */
  startRoom?: string
  still: boolean
}

export function useOneSong(options: OneSongOptions) {
  const play: PlayState = freshPlay()
  const [soundState, setSoundState] = createSignal<SoundState>('asleep')
  const sound = createSongSound(setSoundState)
  const voice = createVisitorVoice()
  const ownLine = createVoiceLine()
  const example = createExampleLine()

  const begin = startFrom(options.startRoom)
  const [instrument, setInstrument] = createSignal<Instrument>(begin.instrument)
  const [index, setIndex] = createSignal(begin.index)
  const [muted, setMuted] = createSignal(false)
  const [singerPercent, setSingerPercent] = createSignal(100)
  const [sing, setSing] = createSignal<SingButton>(SILENT)
  /** The browser asks, or the microphone is coming on: seconds, at times. */
  const [isOpening, setOpening] = createSignal(false)
  let openings = 0
  /** The parts of the song that are off in the last stop. */
  const [mutedParts, setMutedParts] = createSignal<ReadonlySet<SongPart>>(
    new Set(),
  )
  const [did, setDid] = createSignal<Partial<Record<RoomId, number>>>({})
  const stops = createMemo(() => stopsWith(instrument()))
  // Those before the room they left it in were seen that time.
  const [seen, setSeen] = createSignal<ReadonlySet<RoomId>>(
    new Set(untrack(stops).slice(0, begin.index)),
  )

  const room = createMemo((): RoomId => stops()[index()])
  const singerGone = createMemo(() => singerPercent() < SINGER_GONE)
  const isDone = createMemo(() => (did()[room()] ?? 0) >= ENOUGH[room()])

  let roomTimers: Array<ReturnType<typeof setTimeout>> = []
  let countTimer: ReturnType<typeof setTimeout> | undefined
  let left = false

  const count = (where: RoomId, times = 1): void => {
    setDid((before) => ({ ...before, [where]: (before[where] ?? 0) + times }))
  }

  const exampleSings = (): boolean => sing().on && !sing().own

  /** The cookie question comes first, and nothing plays behind it. It opens
   *  with the page or not at all, so it is never here later than the song. */
  const isWaiting = isConsentBannerOpen

  const startSound = (): void => {
    if (!isWaiting()) sound.start()
  }

  const tune = (): void => {
    const where = room()
    const quick = where === 'sing' || where === 'karaoke'
    const levels = levelsFor(where, {
      exampleSings: exampleSings(),
      singer: play.singer,
      muted: mutedParts(),
    })
    sound.setLevels(levels, quick ? 0.05 : 0.2)
  }

  // ── Sing ──────────────────────────────────────────────────

  /** When the phrase began and when it was last heard, on the song clock. */
  let phrase: { from: number; last: number; sung: number } | null = null

  const showNotes = (notes: number): void => {
    clearTimeout(countTimer)
    if (notes === 0) return
    setSing((now) => ({ ...now, notes }))
    countTimer = setTimeout(
      () => setSing((now) => ({ ...now, notes: null })),
      COUNT_STANDS_MS,
    )
  }

  const endPhrase = (notes: number, sungSec: number): void => {
    phrase = null
    showNotes(notes)
    if (notes > 0 || sungSec >= SUNG_ENOUGH_SEC) count('sing')
  }

  /** They allowed the microphone in here, so it may be opened again. */
  let isTheirs = false
  /** They turned it off themselves, and it stays off until they want it. */
  let isUnwanted = false

  let exampleSince = 0

  const endExample = (): void => {
    if (!exampleSings()) return
    example.stop(sound.now())
    setSing({ ...sing(), on: false, singing: false })
    tune()
  }

  const startExample = (): void => {
    exampleSince = sound.now()
    clearTimeout(countTimer)
    example.start(exampleSince)
    play.voiceAt = example.at
    // Why the microphone is off is still so after the example.
    const { trouble } = sing()
    setSing({ ...SILENT, on: true, singing: true, trouble })
    tune()
  }

  /**
   * Open the microphone. `inTap` says that a finger is on it: an iPhone opens
   * a microphone's clock from nowhere else.
   */
  const listen = async (inTap: boolean): Promise<Opened> => {
    openings += 1
    const mine = openings
    setOpening(true)
    const opened = await voice.open(inTap)
    if (mine === openings) setOpening(false)
    if (opened === 'open') isTheirs = true
    const isLooking = document.visibilityState !== 'hidden'
    if (left || room() !== 'sing' || !isLooking) {
      voice.close()
      return 'gone'
    }
    if (opened !== 'open') return opened
    // The example may have been started while the browser asked.
    endExample()
    phrase = null
    play.voiceAt = ownLine.at
    setSing({ ...SILENT, own: true, on: true })
    tune()
    return opened
  }

  /** The microphone stays off, and the page says why: once the example is
   *  over, where that was started while the browser asked. */
  const refuse = (trouble: Trouble): void => {
    if (left || room() !== 'sing' || (sing().own && sing().on)) return
    setSing(exampleSings() ? { ...sing(), trouble } : { ...SILENT, trouble })
  }

  const closeMicrophone = (): void => {
    voice.close()
    // Whatever was still coming on is given up with it.
    openings += 1
    setOpening(false)
    phrase = null
    setSing({ ...sing(), on: false, singing: false })
  }

  /** The round button: the one thing in here that asks for the microphone. */
  const setMicrophone = async (on: boolean): Promise<void> => {
    const { own, on: isOn } = sing()
    if (room() !== 'sing' || (own && isOn) === on) return
    isUnwanted = !on
    if (!on) return closeMicrophone()
    startSound()
    endExample()
    const opened = await listen(true)
    if (opened !== 'open' && opened !== 'gone') refuse(opened)
  }

  const setExample = (on: boolean): void => {
    if (room() !== 'sing' || exampleSings() === on) return
    if (on) return startExample()
    // Heard, and stopped: that is when the way on lights. While it sings, the
    // microphone is what comes next.
    if (sound.now() - exampleSince >= SUNG_ENOUGH_SEC) count('sing')
    endExample()
  }

  /** Singing long enough lights the way on while the voice still sounds. */
  const sungEnough = (): boolean => (did().sing ?? 0) >= ENOUGH.sing

  /** The example voice sings: how loud it is. */
  const followExample = (at: number): number => {
    return clamp(loudness('voice', at) * 9)
  }

  /** Somebody sings: their phrase goes on, or begins. */
  const goOnSinging = (at: number): void => {
    phrase ??= { from: at, last: at, sung: 0 }
    phrase.sung += Math.min(0.1, at - phrase.last)
    phrase.last = at
    if (phrase.sung >= SUNG_ENOUGH_SEC && !sungEnough()) count('sing')
    if (sing().singing) return
    setSing((now) => ({ ...now, singing: true, notes: null }))
  }

  /** Nobody sings just now: after a breath long enough the phrase is over. */
  const fallSilent = (at: number): void => {
    if (phrase === null || at - phrase.last <= PHRASE_ENDS_SEC) return
    const { from, last, sung } = phrase
    // Counted on the line, which has nothing but what a person sang.
    endPhrase(ownLine.notesIn(from, last), sung)
    setSing((now) => ({ ...now, singing: false }))
  }

  /** Until then the song may still be in the air: it fades when it is muted,
   *  and the microphone hears that late. */
  let songUntil = Number.NEGATIVE_INFINITY

  /** Once a frame in the Sing step: how loud the voice is, 0 to 1. */
  const hearVoice = (): number => {
    const { on, own } = sing()
    if (!on) return 0
    const at = sound.now()
    if (!own) return followExample(at)
    if (!voice.isOpen()) {
      // Closed under our hands: the app lets a microphone go after a while on
      // a hidden page. The button says so, and it is opened again.
      closeMicrophone()
      void listen(false)
      return 0
    }
    if (sound.isPlaying() && !muted()) songUntil = at + FADES_SEC
    const bed = at < songUntil ? singBed(at) : null
    const heard = voice.hear(ownLine, at, bed)
    if (heard.singing) goOnSinging(at)
    else fallSilent(at)
    return heard.singing ? heard.level : 0
  }

  // ── Karaoke Night ─────────────────────────────────────────

  const setSinger = (percent: number): void => {
    const wasGone = singerGone()
    play.singer = clamp(percent / 100)
    setSingerPercent(percent)
    if (singerGone() && !wasGone) count('karaoke')
    tune()
  }

  // ── Piano, guitar, drums ──────────────────────────────────

  const tapPiano = (x: number | null, y: number): void => {
    const at = sound.now()
    const keys = options.layout().keys
    const onKeys = x !== null && y >= keys.y
    const key = onKeys ? keyUnder(keys, x, y) : null
    if (onKeys && key === null) return
    const index = noteForTap(at, play.played, key)
    if (index !== null) play.played[index] = at
    const midi = key ?? (index === null ? null : NOTES[index].midi)
    if (midi === null) return
    sound.playKey(midi)
    const timing = index === null ? null : timingOfNote(index, at)
    const word = timing === null ? null : ONE_SONG.timing(timing)
    play.keys = [...play.keys.slice(-7), { midi, at, word }]
    count('piano')
  }

  let strumRow = 0
  let strummedAt = Number.NEGATIVE_INFINITY
  /** Which way the hand went in the last chord since it came down; 0 for none. */
  let way = 0

  const strum = (row: number): void => {
    const from = strumRow
    strumRow = row
    const string = stringCrossed(from, row)
    if (string === null) return
    const at = sound.now()
    play.strings[string] = at
    const down = row > from
    // One sweep is one chord, however slowly the hand goes, until it turns.
    if (way === (down ? 1 : -1)) return
    way = down ? 1 : -1
    if (at - strummedAt < STRUM_GAP_SEC) return
    strummedAt = at
    play.strings.forEach((_, each) => {
      play.strings[each] = at + (down ? each : 5 - each) * STRING_GAP_SEC
    })
    sound.play(chordForStrum(at), 0.9)
    const index = noteForStrum(at, play.played)
    if (index !== null) {
      play.played[index] = at
      sound.playPluck(NOTES[index].midi - 12)
    }
    count('guitar')
  }

  const strumAll = (): void => {
    way = 0
    strumRow = -1
    strum(6)
  }

  const hitDrum = (x: number, y: number): void => {
    const drum = drumUnder(options.layout(), x, y)
    if (drum === null) return
    const at = sound.now()
    const { shot, gain, rate } = DRUM_SOUND[drum]
    sound.play(shot, gain, rate)
    const word = ONE_SONG.timing(timingOf(offTheBeat(drum, wrap(at))))
    play.taps = [...play.taps.slice(-5), { at, drum, word }]
    count('drums')
  }

  const rowAt = (y: number): number => {
    const strings = options.layout().strings
    return (y - strings.y) / strings.gap
  }

  // ── A song of their own ──────────────────────────────────

  const muteParts = (parts: ReadonlySet<SongPart>): void => {
    setMutedParts(parts)
    tune()
  }
  const togglePart = (part: SongPart): void => {
    const next = new Set(mutedParts())
    if (!next.delete(part)) next.add(part)
    muteParts(next)
  }

  /** A finger comes down on the playing surface, and moves over it. */
  const press = (x: number, y: number): void => {
    const where = room()
    way = 0
    if (where === 'piano') tapPiano(x, y)
    if (where === 'guitar') strumRow = rowAt(y)
    if (where === 'drums') hitDrum(x, y)
  }
  const drag = (y: number): void => {
    if (room() === 'guitar') strum(rowAt(y))
  }
  /** A tap that crossed no string is a strum all the same. */
  const release = (): void => {
    if (room() === 'guitar' && way === 0) strumAll()
  }

  // ── Karaoke Party ─────────────────────────────────────────

  /** A guest cheers: under a finger, or `byItself`, to show that they do. */
  const cheer = (
    guest: number,
    x: number,
    y: number,
    byItself = false,
  ): void => {
    const { tv } = options.layout()
    const at = sound.now()
    const sparks = Array.from({ length: 4 }, (_, each) => ({
      at: at + each * 0.07,
      fromX: x,
      fromY: y,
      toX:
        tv.x + tv.w * (0.12 + 0.76 * ((guest * 0.27 + each * 0.31 + 0.1) % 1)),
      toY: tv.y + (each % 2 === 0 ? tv.h * 0.02 : 0),
      color: GUESTS[guest].color,
    }))
    const isSeen = (one: { at: number }): boolean => at - one.at < 2
    play.sparks = [...play.sparks.filter(isSeen), ...sparks]
    play.cheers = [
      ...play.cheers.filter(isSeen),
      { at, guest, fromX: x, fromY: y },
    ]
    sound.play('hat', 0.35, 1.3)
    if (!byItself) count('party')
  }

  /** The room's one thing without a pointer: the keyboard, a screen reader. */
  const act = (): void => {
    if (isWaiting()) return
    const where = room()
    // Singing is the one thing where their microphone is on already.
    if (where === 'sing' && sing().own) void setMicrophone(true)
    else if (where === 'sing') setExample(!sing().on)
    if (where === 'piano') tapPiano(null, 0)
    if (where === 'guitar') strumAll()
    if (where === 'drums') {
      const kick = drumSpot(options.layout(), 'kick')
      hitDrum(kick.x, kick.y)
    }
  }

  // ── From room to room ─────────────────────────────────────

  const arrive = (): void => {
    for (const timer of roomTimers) clearTimeout(timer)
    const where = room()
    const after = (ms: number, run: () => void): void => {
      roomTimers.push(setTimeout(run, ms))
    }
    roomTimers = []
    setSeen((before) => new Set([...before, where]))
    after(ENOUGH_TIME_MS, () => count(where, ENOUGH[where]))
    if (where === 'party') {
      play.guests = options.still ? GUESTS.length : 0
      GUESTS.forEach((_, guest) => {
        after(FIRST_GUEST_MS + guest * NEXT_GUEST_MS, () => {
          play.guests = Math.max(play.guests, guest + 1)
        })
      })
    }
    if (where === 'sing') void maybeListen(false)
    tune()
  }

  const leaveRoom = (): void => {
    if (room() !== 'sing') return
    endExample()
    // One that is only being asked for is given up with the room, too.
    closeMicrophone()
    setSing({ ...SILENT, trouble: sing().trouble })
  }

  const goTo = (stop: number): void => {
    if (stop < 0 || stop >= stops().length || stop === index()) return
    leaveRoom()
    setIndex(stop)
    arrive()
  }

  const pick = (next: Instrument): void => {
    if (next === instrument()) return
    setInstrument(next)
    if (index() === INSTRUMENT_STOP) arrive()
  }

  /**
   * The visitor's own voice where this page may hear it, and never a prompt.
   * Before the first tap no browser starts a microphone's clock, so it is
   * asked again with each tap until it is theirs. Whoever listens to the
   * example wants to hear that.
   */
  const maybeListen = async (inTap: boolean): Promise<void> => {
    const { own, on, trouble } = sing()
    if (room() !== 'sing' || own || on || trouble !== null || isUnwanted) return
    if (isWaiting()) return
    if (!inTap && navigator.userActivation?.hasBeenActive === false) return
    const may = isTheirs || options.heardBefore() || (await microphoneAllowed())
    if (may && !left && room() === 'sing' && !sing().on) await listen(inTap)
  }

  /** Nobody is listened to on a page that is not looked at, and the button
   *  never says otherwise: it comes back with the page. */
  const handleVisibility = (): void => {
    if (document.visibilityState !== 'hidden') {
      void maybeListen(false)
      return
    }
    if (!sing().own || !sing().on) return
    closeMicrophone()
    setSing(SILENT)
  }

  /** Any tap in here wakes the song, and the microphone if it is theirs. */
  const handleTap = (): void => {
    startSound()
    void maybeListen(true)
  }

  /** The sign in the bar: off and on, or the song itself where it is not
   *  there yet, or a file of it was lost. */
  const toggleSound = (): void => {
    if (soundState() !== 'awake') {
      setMuted(false)
      sound.setMuted(false)
      startSound()
      return
    }
    setMuted((before) => !before)
    sound.setMuted(muted())
  }

  onMount(() => {
    sound.load()
    sound.hold(isWaiting())
    // A tap on the way here counts in every browser but Safari, which waits
    // for the next one.
    if (navigator.userActivation?.hasBeenActive) startSound()
    arrive()
    document.addEventListener('visibilitychange', handleVisibility)
  })

  // The answer is a tap too, and this runs inside it: the song comes with it.
  createEffect(
    on(
      isWaiting,
      (waits) => {
        sound.hold(waits)
        if (!waits) handleTap()
      },
      { defer: true },
    ),
  )

  onCleanup(() => {
    left = true
    document.removeEventListener('visibilitychange', handleVisibility)
    for (const timer of roomTimers) clearTimeout(timer)
    clearTimeout(countTimer)
    voice.close()
    sound.leave()
  })

  return {
    play,
    stops,
    index,
    room,
    seen,
    isDone,
    instrument,
    isOnInstrument: () => isInstrument(room()),
    /** The sign in the bar shows a song that is not heard. */
    isSilent: () => muted() || soundState() !== 'awake',
    sing,
    isOpening,
    singerPercent,
    singerGone,
    clock: sound.now,
    /** The cookie question is open, and the song waits for its answer. */
    isWaiting,
    handleTap,
    toggleSound,
    setMicrophone,
    setExample,
    mutedParts,
    muteParts,
    togglePart,
    hearVoice,
    setSinger,
    press,
    drag,
    release,
    cheer,
    act,
    goTo,
    pick,
  }
}

export type OneSongControls = ReturnType<typeof useOneSong>
