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
import type { TvStageLayout, TvStageLayoutMode, TvStageSize, } from '@/lib/tv-stage/layout'
import { setStageFace, tvStageLayout } from '@/lib/tv-stage/layout'
import { tvStagePosition } from '@/lib/tv-stage/model'
import { hasNoVocals } from '@/lib/tv-stage/no-vocals'
import type { TvStageFrame } from '@/lib/tv-stage/protocol'
import { readTvStageValue, TV_STAGE_IDLE } from '@/lib/tv-stage/protocol'
import { remembered } from '@/lib/tv-stage/remembered'
import { createTvStageView, drawTvStage, TV_STAGE_COLORS, } from '@/lib/tv-stage/renderer'
import { startTvStageLoop } from '@/lib/tv-stage/stage-loop'
import type { TvStageWords } from '@/lib/tv-stage/stage-words'
import { STAGE_ENGLISH } from '@/lib/tv-stage/stage-words'
import type { MicSignState, PaintBehind, PartyStage, PartyStageModule, } from '../client/stage-api'
import { NEXT_LINE_SHARE } from '../client/stage-api'
import { finePitchesOf } from './fine-pitches'
import { legendFaces } from './legend-faces'
import type { TvMicSign } from './mic-sign'
import { createMicSign } from './mic-sign'
import { drawParty, partyHeaderRightWidth } from './party-paint'
import { stageClock } from './stage-clock'
import { createStageLag } from './stage-lag'
import { createPaceMeter, withPace } from './stage-pace'
import { createVoiceJudge, unscoredReason, voiceEndLine } from './voice-judge'

/** The most pixels a side: a 4K canvas would cost a TV four times the work. */
const MAX_WIDTH = 1920

const WORDS: TvStageWords = {
  ...STAGE_ENGLISH,
  press: 'Press OK to start',
  // The singer's name stands there (party-paint.ts). An empty line would
  // bring back the stage's own.
  sing: ' ',
}

/** The same layout for as long as nothing in it changes: what the stage works
 * out for one is kept by it. */
const layoutFor = remembered(
  (
    width: number,
    height: number,
    mode: TvStageLayoutMode,
    isAlone: boolean,
    noLane: boolean,
    unit: number,
    ground: string,
  ): TvStageLayout =>
    tvStageLayout(width, height, {
      mode,
      noLane,
      inset: isAlone ? 0.05 : 0.025,
      hideHeader: !isAlone,
      ...{ unit, ground },
    }),
)

/** What the page's theme stands on: no edge shows round the stage then. */
const groundOf = (page: HTMLElement): string =>
  window.getComputedStyle(page).backgroundColor || TV_STAGE_COLORS.background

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
  // A TV page that was open before this script was deployed has none.
  paintBehind: PaintBehind = () => undefined,
  measures = false,
): Promise<PartyStage> {
  await loadTypeface()
  const meter = createFrameMeter(performance as object)
  const pace = measures ? createPaceMeter() : null
  let singer = ''
  let ink = ''
  let listening = false
  let mic: MicSignState | null = null
  let micLevel = 0
  let micLevelAt = 0
  let layoutMode: TvStageLayoutMode = 'both'
  const view = createTvStageView()
  const micSign = createMicSign({ sprites: view.sprites })
  /** It is drawn between the singer's name and score, and the count-in. */
  const timedSign: TvMicSign = {
    draw(...args) {
      pace?.drawn('score')
      micSign.draw(...args)
      pace?.drawn('sign')
    },
  }
  const stageLag = createStageLag()
  let judge = createVoiceJudge([])
  /** Beside the queue, the card there already names the singer and title, and
   * the cheers go up over that. Read once per frame, as it begins. */
  let isAlone = false
  /** Worked out once per frame for both the stage renderer and drawParty. */
  let frameLayout: TvStageLayout | null = null
  /** Nobody sings in the song that is up: no lane, whatever was chosen. */
  let noVocals = false
  let ground = groundOf(document.body)
  const layoutOf = ({ width, height }: TvStageSize): TvStageLayout => {
    const shown = canvas.clientWidth
    isAlone = shown > window.innerWidth * 0.9
    // By the window's height, not the stage's own: type stays as large beside
    // the queue, where the stage is smaller.
    const unit = (window.innerHeight / 1080) * (width / Math.max(1, shown))
    const mode = layoutMode
    frameLayout = layoutFor(
      width,
      height,
      mode,
      isAlone,
      noVocals,
      unit,
      ground,
    )
    return frameLayout
  }
  const loop = startTvStageLoop(canvas, {
    view: {
      ...view,
      ...(pace !== null && { drawn: pace.drawn }),
      behindWords: (ctx, size, nextWidth) => {
        pace?.drawn('words')
        if (isAlone) paintBehind(ctx, size, nextWidth)
        pace?.drawn('cheers')
      },
      nextLineShare: () => (isAlone ? NEXT_LINE_SHARE : 1),
      layoutOf,
      headerRightWidth: (ctx, layout) =>
        partyHeaderRightWidth(ctx, layout, {
          singer: isAlone ? singer : '',
          listening,
        }),
      stageLag: (nowMs) =>
        stageLag.step(
          nowMs,
          loop.state().clock?.playing === true,
          listening,
          judge.lag(),
        ),
    },
    pixelRatio: () => {
      // A picture begins here. The canvas's size comes next, and the browser
      // lays out all that changed on the page before it says that.
      pace?.begin()
      const ratio = window.devicePixelRatio || 1
      return Math.min(ratio, MAX_WIDTH / Math.max(1, canvas.clientWidth))
    },
    ...(pace !== null && {
      draw: (...frame: Parameters<typeof drawTvStage>) => {
        pace.drawn('layout')
        drawTvStage(...frame)
      },
    }),
    afterDraw: (ctx, size, time) => {
      const now = Date.now()
      const liveLevel = now - micLevelAt < 400 ? micLevel : 0
      const state = loop.state()
      const lag = stageLag.read()
      const position = Math.max(0, tvStagePosition(state, now) - lag.lyrics)
      const score = judge.score()
      drawParty(ctx, frameLayout ?? layoutOf(size), state, {
        singer: isAlone ? singer : '',
        ink,
        listening,
        score,
        now,
        position,
        mic,
        micLevel: liveLevel,
        micSign: timedSign,
        stills: view.sprites.stills,
      })
      meter.tick(time)
      pace?.drawn('score')
      pace?.shown(time)
    },
  })
  let last: TvStageFrame | null = null
  /** The song runs, so what the singer sings belongs to it. */
  let isHeard = false
  const stage: PartyStage = {
    song(message, sungBy, inkOfSinger) {
      const song = readTvStageValue(message)
      if (song === null || song.kind !== 'song') return false
      last = null
      ground = groundOf(document.body)
      singer = sungBy
      ink = inkOfSinger
      stageLag.reset()
      judge = createVoiceJudge(song.notes, finePitchesOf(message))
      noVocals = hasNoVocals(song)
      // Idle first: the same song sung twice in a row starts afresh.
      loop.receive(TV_STAGE_IDLE)
      loop.receive({ ...song, words: WORDS })
      return true
    },
    frame(position, playing, waits = false, original = false) {
      isHeard = playing
      if (playing) judge.pass(position, original)
      const heard = { singer: judge.takeTrail(), score: null }
      last = tvStageFrame(
        { ...stageClock(Date.now(), position, playing, waits), ...heard },
        last,
      )
      loop.receive(last)
    },
    hear(at, midi, counts = true, level) {
      if (typeof level === 'number' && isFinite(level)) {
        micLevel = level
        micLevelAt = Date.now()
      }
      if (last === null || !isHeard) return
      judge.hear(last.position + (at - last.at) / 1000, midi, counts)
    },
    listen(isOn) {
      listening = isOn
      if (!isOn) micLevel = 0
    },
    micState(next) {
      mic = next
      if (next !== 'listening') micLevel = 0
    },
    layout(mode) {
      layoutMode = mode
    },
    singer(sungBy, inkOfSinger) {
      singer = sungBy
      ink = inkOfSinger
    },
    score: () => judge.score(),
    finish() {
      const summary = judge.summary()
      const reason = unscoredReason(summary)
      return {
        voice: reason !== null && noVocals ? 'no-vocals' : reason,
        line: voiceEndLine(summary),
      }
    },
    print: (own) => ({
      points: judge.print(),
      faces: legendFaces(judge.sung(), own),
    }),
    idle() {
      last = null
      stageLag.reset()
      loop.receive(TV_STAGE_IDLE)
    },
    describe() {
      const { fps, p95Ms, late, frames } = meter.reading()
      const score = judge.score()
      const voice =
        score === null
          ? ''
          : ` | voice ${score}%, ${judge.lag().toFixed(2)} s behind`
      return `stage ${Math.round(fps)} fps, 95% within ${Math.round(p95Ms)} ms, ${late} of ${frames} late, ${canvas.width}x${canvas.height}${voice}`
    },
  }
  return pace === null ? stage : withPace(stage, pace, canvas)
}

const module: PartyStageModule = { start }
window.PartyStage = module
