// ============================================================
// The exercises' numbers in Spanish
// ============================================================
//
// Long note's seconds are "9,4 s" there and a glide's share "88 %", with a
// space that does not break. The pseudo-language's walks find a number that
// code writes by hand; here are the real screens in Spanish: a held note and
// each result, Merc's line with its share, the exercise picker with the
// singer's bests, and the Sing room's speeds and the card after a take.
//
// They are walked once, before the tests: a language is loaded once in a file
// and is gone after its first test.

import { cleanup, render } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { detailLine as homeNoteLine } from '@/features/home-note/home-note-run'
import { detailLine as leapLine } from '@/features/leap/leap-run'
import { FIXTURE_SCENES as LIP_SCENES } from '@/features/lip-roll/fixture/fixture-scenes'
import { fixtureController as lipController } from '@/features/lip-roll/fixture/LipFixture'
import { resultLine as lipLine } from '@/features/lip-roll/lip-run'
import { LipRollRoom } from '@/features/lip-roll/LipRollRoom'
import { createLipLines } from '@/features/lip-roll/merc-lines'
import { FIXTURE_SCENES as LONG_SCENES } from '@/features/long-note/fixture/fixture-scenes'
import { fixtureController as longController } from '@/features/long-note/fixture/LongNoteFixture'
import { LongNoteRoom } from '@/features/long-note/LongNoteRoom'
import { FIXTURE_SCENES as NG_SCENES } from '@/features/ng-slides/fixture/fixture-scenes'
import { fixtureController as ngController } from '@/features/ng-slides/fixture/NgFixture'
import { createNgLines } from '@/features/ng-slides/merc-lines'
import { resultLine as ngLine } from '@/features/ng-slides/ng-run'
import { NgSlidesRoom } from '@/features/ng-slides/NgSlidesRoom'
import { ExercisePicker } from '@/features/premium-exercises/ExercisePicker'
import { formatCents } from '@/features/sing-room/hud-signals'
import { SingRoomOptions } from '@/features/sing-room/SingRoomOptions'
import { SingTakeSheet } from '@/features/sing-room/SingTakeSheet'
import type { GlideResult } from '@/lib/glide/glide-metrics'
import { LIP_ROLL_LEVELS, NG_SLIDES_LEVELS } from '@/lib/glide/glide-presets'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { englishNumbersIn } from '@/tests/helpers/english-numbers'
import { saidIn } from '@/tests/helpers/said-in'

// The bests the picker's cards print, read as the stores load.
vi.hoisted(() => {
  localStorage.setItem('mp_long_note_demo_seen', 'true')
  localStorage.setItem('mp_ng_demo_seen', 'true')
  localStorage.setItem('pitchperfect_long_note_lantern_note', '57')
  localStorage.setItem(
    'pitchperfect_long_note_lantern_bests',
    JSON.stringify({ 57: { inBandSeconds: 9.46, steadiness: 80, at: 1 } }),
  )
  localStorage.setItem(
    'pitchperfect_ng_slides_bests',
    JSON.stringify({ singer: { lit: 94, arches: 4, jumps: 0, at: 1 } }),
  )
})

// Merc's renderer is WebGL: a stand-in that does nothing.
vi.mock('@/lib/merc/stage', () => ({
  mountMercStage: () => ({
    ok: true,
    setState: () => undefined,
    setVoice: () => undefined,
    setPaused: () => undefined,
    destroy: () => undefined,
  }),
}))

const nothing = (): void => undefined

/** A run with its share of the world lit and nothing else to say of it. */
const GLIDE: GlideResult = {
  litShare: 0.88,
  arches: [],
  archesLit: 2,
  jumps: [],
  breaks: [],
  flipNote: null,
  meanLagMs: 40,
  topsReached: null,
  topTendencyCents: null,
}

/** Merc's line at Lip roll's result, and at Ng slides'. */
function LinesAtTheResult(): JSX.Element {
  const lip = LIP_SCENES.result.summary
  const ng = NG_SCENES.result.summary
  const singers = { wavesLit: 2, archesLit: 2 }
  const waves = lipLine(GLIDE, { ...lip, ...singers }, LIP_ROLL_LEVELS.singer)
  const slides = ngLine(GLIDE, { ...ng, ...singers }, NG_SLIDES_LEVELS.singer)
  return (
    <>
      <p>{createLipLines(() => 0).line(waves.moment, waves.fields).text}</p>
      <p>{createNgLines(() => 0).line(slides.moment, slides.fields).text}</p>
    </>
  )
}

/** A run of six rounds, its landings' average time under a tenth's edge. */
const ROUNDS = { rounds: 6, seconds: 1.84, cents: 12, voiced: true }

/** Each screen: how it is drawn, and numbers it has to say. */
const SCREENS: Record<string, { draw: () => JSX.Element; says: string[] }> = {
  'a held note': {
    draw: () => (
      <LongNoteRoom
        onDone={nothing}
        controller={longController(LONG_SCENES['mid-take'])}
        still
      />
    ),
    says: ['8,4\u00a0s'],
  },
  "Long note's result": {
    draw: () => (
      <LongNoteRoom
        onDone={nothing}
        controller={longController(LONG_SCENES.result)}
        still
      />
    ),
    says: ['24,6 s', '24,6 segundos.'],
  },
  "Lip roll's result": {
    draw: () => (
      <LipRollRoom
        onDone={nothing}
        controller={lipController(LIP_SCENES.result)}
        still
      />
    ),
    says: ['88\u00a0%'],
  },
  "Ng slides' result": {
    draw: () => (
      <NgSlidesRoom
        onDone={nothing}
        controller={ngController(NG_SCENES.result)}
        still
      />
    ),
    says: ['92\u00a0%'],
  },
  "Merc's line at each": {
    draw: () => <LinesAtTheResult />,
    says: ['88\u00a0%', '92\u00a0%'],
  },
  "Home note's time and Leap's": {
    draw: () => (
      <>
        <p>{homeNoteLine({ ...ROUNDS, found: 5 })}</p>
        <p>{leapLine({ ...ROUNDS, landed: 5 })}</p>
      </>
    ),
    says: ['en 1,8\u00a0s de media'],
  },
  'the exercise picker': {
    draw: () => <ExercisePicker isOpen close={nothing} onPick={nothing} />,
    says: ['9,4\u00a0s', '94\u00a0%'],
  },
  "the Sing room's options": {
    draw: () => (
      <SingRoomOptions
        isOpen
        close={nothing}
        songName={() => 'Do Re Mi'}
        onOpenSong={nothing}
        onChangeKey={nothing}
        onChangeScale={nothing}
        onOctaveShift={nothing}
        speed={() => 1}
        onSpeedChange={nothing}
        volume={() => 65}
        onVolumeChange={nothing}
        metronomeEnabled={() => false}
        onMetronomeToggle={nothing}
        onAutoCalibrate={nothing}
        micOnArrival={() => false}
        onMicOnArrivalChange={nothing}
        perNoteBurn={() => false}
        onPerNoteBurnChange={nothing}
        onSessionSkip={nothing}
        onSessionEnd={nothing}
        onOpenExercises={nothing}
      />
    ),
    says: ['0,25×', '1,5×', '65\u00a0%'],
  },
  "the Sing room's card after a take": {
    draw: () => (
      <SingTakeSheet
        isOpen
        summary={{
          durationMs: 42_000,
          voicedMs: 30_000,
          takeNumber: 2,
          range: { lowMidi: 50, highMidi: 69, lowLabel: 'D3', highLabel: 'A4' },
          heldWithinCents: 7,
        }}
        previous={null}
        startedAt={new Date(2026, 8, 2, 9, 38).getTime()}
        endedAt={new Date(2026, 8, 2, 9, 41).getTime()}
        roomLabel="Retro Analog Studio"
        onKeep={nothing}
        onDismiss={nothing}
        onDiscard={nothing}
      />
    ),
    says: ['42\u00a0s · 2 tomas', '7\u00a0cents'],
  },
  "the Sing room's cents, one and more": {
    draw: () => (
      <>
        <p>{formatCents(1)}</p>
        <p>{formatCents(-12)}</p>
      </>
    ),
    says: ['+1\u00a0cent\n', '−12\u00a0cents'],
  },
}

/** What each screen says, a line each, and the lines with English marks. */
const walked = new Map<string, { said: string; english: string[] }>()

beforeAll(async () => {
  // jsdom has no 2D canvas: the rooms draw nothing.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  await loadLocale('es')
  setAppLocale('es')
  for (const [name, { draw }] of Object.entries(SCREENS)) {
    render(draw)
    walked.set(name, {
      said: saidIn(document.body).join('\n'),
      english: englishNumbersIn(document.body),
    })
    cleanup()
  }
})

afterAll(() => {
  setAppLocale('en')
  vi.restoreAllMocks()
})

describe("the exercises' numbers in Spanish", () => {
  it.each(Object.entries(SCREENS))('are Spanish on %s', (name, { says }) => {
    const { said, english } = walked.get(name) ?? { said: '', english: [name] }
    expect(english).toEqual([])
    for (const number of says) expect(said).toContain(number)
  })
})
