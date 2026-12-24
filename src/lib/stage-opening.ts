// ============================================================
// Stage opening: what a page may show over the stage before its song starts
// ============================================================
//
// Karaoke Night asks for the microphone between the tap on a song and the
// song's start (src/features/karaoke-night/MicAsk.tsx). The page owns that
// card; the mixer owns the microphone, the song and its clock, and hands the
// card the little it needs of them, here.
//
// While a page gives the mixer an `opening`, the song loads and waits: the
// mixer reads `autoPlay` and `initialSeekSec` once the opening has gone, so
// the card decides when the song starts, and from where.

import type { Accessor } from 'solid-js'

/** The first line there is to sing, and when it comes. */
export interface FirstSungLine {
  time: number
  text: string
}

export interface StageOpening {
  /** The song is in: it starts as soon as the opening goes. */
  ready: Accessor<boolean>
  /** The song did not load. The stage says why, so the opening stands aside. */
  failed: Accessor<boolean>
  /** How much of the song has come, 0 to 100, or null while nobody can say. */
  loadPercent: Accessor<number | null>
  /** Null for a song with no lyrics, or none yet. */
  firstLine: Accessor<FirstSungLine | null>
  micOn: Accessor<boolean>
  /** The microphone's level while it is on, 0 to 1. */
  micLevel: Accessor<number>
  /**
   * Turns the microphone on; true once it is. Call it from the tap itself:
   * iOS lets a page make sound only from a clock started inside one, and this
   * starts the song's clock before it asks for the microphone.
   */
  openMic: () => Promise<boolean>
  /**
   * Starts the song's clock inside a tap, for a song that plays without a mic.
   * One still on its way (the browser asks in its own time) goes off again,
   * unless the visitor has pressed a microphone button since.
   */
  wake: () => void
}

/** The first sung line of a song's parsed lyrics; its rests have no words. */
export function firstSungLine(
  lines: Iterable<{ time: number; words: readonly string[] }>,
): FirstSungLine | null {
  let first: FirstSungLine | null = null
  for (const line of lines) {
    if (line.words.length === 0 || !Number.isFinite(line.time)) continue
    if (first !== null && first.time <= line.time) continue
    first = { time: line.time, text: line.words.join(' ') }
  }
  return first
}
