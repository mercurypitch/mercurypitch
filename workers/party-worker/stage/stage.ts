// ============================================================
// Party song stage — the app's TV stage, run by the party's TV page
// ============================================================
//
// The pitch lane, the lyrics lit word by word and the pause screen are the
// app's (src/lib/tv-stage), in the page's own typeface. The party adds the
// singer's name, their score (voice-judge.ts) and a count-in (party-paint.ts).

import './polyfills'
import { createFrameMeter } from '@/lib/cast-receiver/frame-meter'
import { tvStageFrame } from '@/lib/tv-stage/feed'
import { setStageFace } from '@/lib/tv-stage/layout'
import type { TvStageFrame } from '@/lib/tv-stage/protocol'
import { readTvStageValue, TV_STAGE_IDLE } from '@/lib/tv-stage/protocol'
import { startTvStageLoop } from '@/lib/tv-stage/stage-loop'
import type { TvStageWords } from '@/lib/tv-stage/stage-words'
import { STAGE_ENGLISH } from '@/lib/tv-stage/stage-words'
import type { PaintOver, PartyStage, PartyStageModule, } from '../client/stage-api'
import { finePitchesOf } from './fine-pitches'
import { legendFaces } from './legend-faces'
import { drawParty } from './party-paint'
import { createVoiceJudge } from './voice-judge'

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
  const families = window.getComputedStyle(document.body).fontFamily
  await Promise.all(
    ['A', 'č'].map((letter) =>
      document.fonts.load(`700 40px ${families}`, letter),
    ),
  ).catch(() => undefined)
  setStageFace(families)
}

async function start(
  canvas: HTMLCanvasElement,
  paintOver: PaintOver,
): Promise<PartyStage> {
  await loadTypeface()
  const meter = createFrameMeter(performance as object)
  let singer = ''
  let listening = false
  let judge = createVoiceJudge([])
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
        listening,
        score: judge.score(),
        now: Date.now(),
      })
      if (alone) paintOver(ctx, size)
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
      judge = createVoiceJudge(song.notes, finePitchesOf(message))
      // Idle first: the same song sung twice in a row starts afresh.
      loop.receive(TV_STAGE_IDLE)
      loop.receive({ ...song, words: WORDS })
      return true
    },
    move(message, semitones) {
      const song = readTvStageValue(message)
      if (song === null || song.kind !== 'song') return false
      judge.move(semitones)
      loop.receive({ ...song, words: WORDS })
      return true
    },
    frame(position, playing) {
      const heard = { singer: judge.takeTrail(), score: null }
      last = tvStageFrame(
        { at: Date.now(), position, playing, rate: 1, ...heard },
        last,
      )
      loop.receive(last)
    },
    hear(at, midi) {
      if (last === null || !last.playing) return
      judge.hear(last.position + (at - last.at) / 1000, midi)
    },
    listen(isOn) {
      listening = isOn
    },
    score: () => judge.score(),
    print: (own) => ({
      points: judge.print(),
      faces: legendFaces(judge.sung(), own),
    }),
    idle() {
      last = null
      loop.receive(TV_STAGE_IDLE)
    },
    describe() {
      const { fps, p95Ms, late, frames } = meter.reading()
      const score = judge.score()
      const voice =
        score === null
          ? ''
          : ` | voice ${score}%, ${judge.lag().toFixed(2)} s behind`
      return `stage ${Math.round(fps)} fps, slowest ${Math.round(p95Ms)} ms, ${late} of ${frames} late, ${canvas.width}x${canvas.height}${voice}`
    },
  }
}

const module: PartyStageModule = { start }
window.PartyStage = module
