// ============================================================
// Party song in key — a whole song moved to another key, on a phone
// ============================================================
//
// No TV can do this while a song plays (../src/song-key.ts), so the singer's
// phone does it beforehand: the sound goes through the app's own shifter,
// faster than it plays, and is packed again like any song that goes to a TV.
// The notes move along, so the lane and the score need to know nothing of it.

import { createPitchShifter } from '@/lib/key-shift/pitch-shift-node'
import { encodeDecoded } from '@/lib/portable/portable-audio'
import type { PartyStageSong } from './fine-pitches'

const RATE = 48_000
/** The shares of the wait: until it is decoded, and until it is shifted. */
const DECODED = 0.1
const SHIFTED = 0.6
/** How often to ask how far it is. */
const ASK_MS = 200
/** Shifting raises some peaks. The song gets this much quieter at most, rather
 * than every peak its full height. */
const QUIETEST = 0.7

type Tell = (ratio: number) => void

export function notesInKey(song: PartyStageSong, key: number): PartyStageSong {
  return {
    ...song,
    notes: song.notes.map((note) => ({ ...note, midi: note.midi + key })),
    ...(song.fine === undefined
      ? {}
      : { fine: song.fine.map(([t0, t1, midi]) => [t0, t1, midi + key]) }),
  }
}

/** Goes through the sound a second at a time, and lets the page breathe in
 * between: the singer may be on, and this phone their microphone. */
async function bySeconds(
  sound: AudioBuffer,
  visit: (part: Float32Array) => void,
): Promise<void> {
  for (let from = 0; from < sound.length; from += RATE) {
    for (let side = 0; side < sound.numberOfChannels; side += 1)
      visit(sound.getChannelData(side).subarray(from, from + RATE))
    await new Promise((resolve) => setTimeout(resolve))
  }
}

/** Keeps the loudest moments from clipping. */
async function tame(sound: AudioBuffer): Promise<void> {
  let peak = 0
  await bySeconds(sound, (part) => {
    for (const value of part) peak = Math.max(peak, Math.abs(value))
  })
  if (peak <= 1) return
  const gain = Math.max(QUIETEST, 1 / peak)
  await bySeconds(sound, (part) => {
    for (let at = 0; at < part.length; at += 1)
      part[at] = Math.min(1, Math.max(-1, part[at] * gain))
  })
}

interface Shifted {
  sound: AudioBuffer
  /** Where the song is in it: the shifter runs a little late. */
  frames: [number, number]
}

/** Throws once nobody wants the song in this key any more. */
function goOn(stop: AbortSignal | undefined): void {
  if (stop?.aborted === true) throw new Error('not wanted any more')
}

/** A function of its own, so that the sound it reads doesn't stay in memory
 * while the one it made is packed. */
async function shift(
  packed: ArrayBuffer,
  key: number,
  tell: Tell,
  stop: AbortSignal | undefined,
): Promise<Shifted> {
  const decoded = await new OfflineAudioContext(2, 1, RATE).decodeAudioData(
    packed,
  )
  goOn(stop)
  tell(DECODED)
  // The shifter's delay is known only once it runs, and no context can be made
  // longer: half a second covers it.
  const context = new OfflineAudioContext(2, decoded.length + RATE / 2, RATE)
  const shifter = await createPitchShifter(context, {
    formantCompensation: false,
    preset: 'ahead',
    semitones: key,
  })
  goOn(stop)
  const source = context.createBufferSource()
  source.buffer = decoded
  source.connect(shifter.node)
  shifter.node.connect(context.destination)
  source.start()
  // No context can be stopped, but one that hears nothing is soon through.
  const unplug = (): void => {
    source.disconnect()
    shifter.node.disconnect()
  }
  stop?.addEventListener('abort', unplug)
  const timer = setInterval(() => {
    const share = Math.min(1, context.currentTime / decoded.duration)
    tell(DECODED + (SHIFTED - DECODED) * share)
  }, ASK_MS)
  try {
    const sound = await context.startRendering()
    const delay = Math.round(shifter.latencySec * RATE)
    return { sound, frames: [delay, delay + decoded.length] }
  } finally {
    clearInterval(timer)
    stop?.removeEventListener('abort', unplug)
  }
}

/** The sound so many semitones up or down, as an MP4 with AAC in it. Throws
 * once `stop` says that nobody wants it any more. */
export async function soundInKey(
  packed: ArrayBuffer,
  key: number,
  tell: Tell,
  stop?: AbortSignal,
): Promise<ArrayBuffer> {
  const { sound, frames } = await shift(packed, key, tell, stop)
  goOn(stop)
  tell(SHIFTED)
  await tame(sound)
  const repacked = await encodeDecoded(sound, {
    frames,
    signal: stop,
    onProgress: ({ ratio }) => tell(SHIFTED + (1 - SHIFTED) * ratio),
  })
  return repacked.slice().buffer
}
