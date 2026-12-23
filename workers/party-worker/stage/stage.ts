// ============================================================
// Party song stage — the app's TV stage, run by the party's TV page
// ============================================================
//
// The pitch lane, the lyrics lit word by word and the pause screen are the
// app's (src/lib/tv-stage), in the page's own typeface. The party adds the
// singer's name and a count-in (party-paint.ts).

import './polyfills'
import { createFrameMeter } from '@/lib/cast-receiver/frame-meter'
import { tvStageFrame } from '@/lib/tv-stage/feed'
import { setStageFace } from '@/lib/tv-stage/layout'
import type { TvStageFrame } from '@/lib/tv-stage/protocol'
import { readTvStageValue, TV_STAGE_IDLE } from '@/lib/tv-stage/protocol'
import type { TvStageWords } from '@/lib/tv-stage/stage-words'
import { STAGE_ENGLISH } from '@/lib/tv-stage/stage-words'
import { startTvStageLoop } from '@/lib/tv-stage/stage-loop'
import type { PartyStage, PartyStageModule } from '../client/stage-api'
import { drawParty } from './party-paint'

/** The most pixels a side: a 4K canvas would cost a TV four times the work. */
const MAX_WIDTH = 1920

const WORDS: TvStageWords = {
  ...STAGE_ENGLISH,
  press: 'Press OK to start',
  // The singer's name stands there (party-paint.ts). An empty line would
  // bring back the stage's own.
  sing: ' ',
}

/** The page's typeface, plain letters and accented ones. The stage measures a
 * line once, so the type has to be there first; without it, the TV's own. */
async function loadTypeface(): Promise<void> {
  const families = getComputedStyle(document.body).fontFamily
  await Promise.all(
    ['A', 'č'].map((letter) =>
      document.fonts.load(`700 40px ${families}`, letter),
    ),
  ).catch(() => undefined)
  setStageFace(families)
}

async function start(canvas: HTMLCanvasElement): Promise<PartyStage> {
  await loadTypeface()
  const meter = createFrameMeter(performance as object)
  let singer = ''
  const loop = startTvStageLoop(canvas, {
    pixelRatio: () => {
      const ratio = window.devicePixelRatio || 1
      return Math.min(ratio, MAX_WIDTH / Math.max(1, canvas.clientWidth))
    },
    afterDraw: (ctx, size, time) => {
      // Beside the queue, the card there already names the singer.
      const alone = canvas.clientWidth > window.innerWidth * 0.9
      drawParty(ctx, size, loop.state(), {
        singer: alone ? singer : '',
        now: Date.now(),
      })
      meter.tick(time)
    },
  })
  let last: TvStageFrame | null = null
  return {
    song(message, sungBy) {
      const song = readTvStageValue(message)
      if (song === null || song.kind !== 'song') return false
      last = null
      singer = sungBy
      // Idle first: the same song sung twice in a row starts afresh.
      loop.receive(TV_STAGE_IDLE)
      loop.receive({ ...song, words: WORDS })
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
