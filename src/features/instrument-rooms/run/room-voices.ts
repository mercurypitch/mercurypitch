// ============================================================
// Room voices: what each part of a song sounds like
// ============================================================
//
// The scheduler hands over a note's id, when it starts and when it ends
// (piano-instrument-port.ts); which instrument plays it is its part's. A
// drum is struck, a guitar or a bass is plucked, and everything else is the
// room's piano.

import type { PianoInstrumentPort, PianoInstrumentVoicePort, } from '@/features/piano/instrument/piano-instrument-port'
import { drumVoiceForMidi } from '@/lib/drum-voice-map'
import { triggerDrumVoice } from '@/lib/drum-voices'
import type { GuitarVoice } from '@/lib/guitar/guitar-synth'
import { createBassVoice, createGuitarVoice } from '@/lib/guitar/guitar-synth'
import type { PartSound } from './room-score'

export interface RoomVoicesOptions {
  readonly context: () => AudioContext | null
  readonly output: () => AudioNode | null
  readonly piano: PianoInstrumentPort
  /** The part a scheduled note belongs to, or undefined for a key pressed. */
  readonly soundOf: (noteId: string) => PartSound | undefined
}

export interface RoomVoices extends PianoInstrumentVoicePort {
  /** Everything that sounds stops, with a fade too short to hear as one. */
  silence(): void
}

const PLUCK_RELEASE_S = 0.09
const SILENCE_S = 0.03
/** Drums sit under what the player is asked for. */
const DRUM_LEVEL = 0.5
const PLUCK_LEVEL = 0.8

interface Pluck {
  readonly voice: GuitarVoice
  readonly startsAt: number
  readonly level: number
}

/** The scheduler's ids are `score:<run>:<note id>`. */
export const noteIdOf = (voiceId: string): string =>
  voiceId.replace(/^score:\d+:/u, '')

export function createRoomVoices(options: RoomVoicesOptions): RoomVoices {
  const plucks = new Map<string, Pluck>()

  const letGo = (id: string, at: number, release: number): void => {
    const pluck = plucks.get(id)
    const context = options.context()
    if (pluck === undefined || context === null) return
    const { gain } = pluck.voice.gain
    const from = Math.max(at, context.currentTime)
    gain.cancelScheduledValues(from)
    if (from <= pluck.startsAt) {
      // Taken back before it was heard.
      gain.setValueAtTime(0, context.currentTime)
    } else {
      gain.setValueAtTime(pluck.level, from)
      gain.linearRampToValueAtTime(0.0001, from + release)
    }
    const { voice } = pluck
    const inMs = (from + release - context.currentTime) * 1000
    setTimeout(
      () => {
        if (plucks.get(id)?.voice === voice) plucks.delete(id)
        voice.dispose()
      },
      Math.max(0, inMs) + 60,
    )
  }

  return {
    noteOn(note) {
      const sound = options.soundOf(noteIdOf(note.id))
      const family = sound?.family
      const pitched = sound?.drums !== true
      if (
        sound === undefined ||
        (pitched && (family === undefined || family === 'neutral'))
      )
        return options.piano.noteOn(note)

      const context = options.context()
      const output = options.output()
      if (context === null || output === null) return false
      const at = Math.max(
        context.currentTime,
        note.atContextTime ?? context.currentTime,
      )
      if (sound.drums) {
        const drum = drumVoiceForMidi(note.midi)
        if (drum === null) return false
        triggerDrumVoice(drum, context, at, note.velocity * DRUM_LEVEL, output)
        return true
      }
      const pitch = 440 * 2 ** ((note.midi - 69) / 12)
      const voice =
        family === 'bass'
          ? createBassVoice(context, pitch, 0, at)
          : createGuitarVoice(context, pitch, 0, 'acoustic', at)
      const level = PLUCK_LEVEL * note.velocity
      voice.gain.gain.setValueAtTime(level, at)
      voice.gain.connect(output)
      plucks.set(note.id, { voice, startsAt: at, level })
      return true
    },
    noteOff(note) {
      if (!plucks.has(note.id)) return options.piano.noteOff(note)
      const context = options.context()
      letGo(
        note.id,
        note.atContextTime ?? context?.currentTime ?? 0,
        PLUCK_RELEASE_S,
      )
      return true
    },
    silence() {
      const now = options.context()?.currentTime ?? 0
      for (const id of [...plucks.keys()]) letGo(id, now, SILENCE_S)
      options.piano.panic(now)
    },
  }
}
