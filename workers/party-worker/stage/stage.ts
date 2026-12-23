// ============================================================
// Party song stage — the app's TV stage, run by the party's TV page
// ============================================================
//
// The pitch lane, the lyrics lit word by word and the pause screen are the
// app's (src/lib/tv-stage). Here they get the party's words: the singer's
// name stands where a phone's score would, until a phone sends its pitch.

import './polyfills'
import { createFrameMeter } from '@/lib/cast-receiver/frame-meter'
import { tvStageFrame } from '@/lib/tv-stage/feed'
import type { TvStageFrame } from '@/lib/tv-stage/protocol'
import { readTvStageValue, TV_STAGE_IDLE } from '@/lib/tv-stage/protocol'
import type { TvStageWords } from '@/lib/tv-stage/stage-words'
import { STAGE_ENGLISH } from '@/lib/tv-stage/stage-words'
import { startTvStageLoop } from '@/lib/tv-stage/stage-loop'
import type { PartyStage, PartyStageModule } from '../client/stage-api'

/** The most pixels a side: a 4K canvas would cost a TV four times the work. */
const MAX_WIDTH = 1920

function wordsFor(singer: string): TvStageWords {
  return { ...STAGE_ENGLISH, press: 'Press OK to start', sing: singer }
}

function start(canvas: HTMLCanvasElement): PartyStage {
  const meter = createFrameMeter(performance as object)
  const loop = startTvStageLoop(canvas, {
    pixelRatio: () => {
      const ratio = window.devicePixelRatio || 1
      return Math.min(ratio, MAX_WIDTH / Math.max(1, canvas.clientWidth))
    },
    afterDraw: (_ctx, _size, time) => meter.tick(time),
  })
  let last: TvStageFrame | null = null
  return {
    song(message, singer) {
      const song = readTvStageValue(message)
      if (song === null || song.kind !== 'song') return false
      last = null
      // Idle first: the same song sung twice in a row starts afresh.
      loop.receive(TV_STAGE_IDLE)
      loop.receive({ ...song, words: wordsFor(singer) })
      return true
    },
    frame(position, playing) {
      last = tvStageFrame(
        { at: Date.now(), position, playing, rate: 1, singer: [], score: null },
        last,
      )
      loop.receive(last)
    },
    idle() {
      last = null
      loop.receive(TV_STAGE_IDLE)
    },
    describe() {
      const { fps, p95Ms, late, frames } = meter.reading()
      return `stage ${Math.round(fps)} fps, slowest ${Math.round(p95Ms)} ms, ${late} of ${frames} late, ${canvas.width}x${canvas.height}`
    },
  }
}

const module: PartyStageModule = { start }
window.PartyStage = module
