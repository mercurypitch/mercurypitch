// ============================================================
// The TV's stage in the phone's language
// ============================================================
//
// The page on the TV does not know what language the phone speaks, so the
// room sends it the lines it writes by itself, and the sign of a percentage:
// with the song and with idle, and again when the app turns to another
// language. In English nothing is sent, and every message is what it was
// before there were words. The walk at the end takes what the room sends over
// to the page and reads what the page paints, so a line that is still plain
// English there shows.

import { createRoot, createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/tv-stage/tv-stage.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { TV_STAGE } = await importOriginal<{ TV_STAGE: object }>()
  return { TV_STAGE: noteAsked('i18n:tv-stage', TV_STAGE) }
})

import type { HostedMixerControls } from '@/components/stem-mixer-hosting'
import { registerCatalog } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { pseudoLocalize } from '@/lib/i18n/pseudo'
import type { TvStageState } from '@/lib/tv-stage/model'
import { applyTvStageMessage, EMPTY_TV_STAGE } from '@/lib/tv-stage/model'
import type { TvStageMessage } from '@/lib/tv-stage/protocol'
import { readTvStageMessage } from '@/lib/tv-stage/protocol'
import { recordingContext, recordingSprites, } from '@/lib/tv-stage/recording-context.fixture'
import { createTvStageView, drawTvStage } from '@/lib/tv-stage/renderer'
import { STAGE_ENGLISH } from '@/lib/tv-stage/stage-words'
import { publishLiveMic } from '@/stores/live-mic-store'
import type { NativeDeviceApi } from '@/stores/native-shell-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { TV_STAGE_FRAME_MS, TV_STAGE_SCORE_EVERY, useKaraokeTvStage, } from './useKaraokeTvStage'

/** The seven lines and the sign as the pseudo-language has them. */
const PSEUDO = {
  paused: pseudoLocalize('Paused'),
  ready: pseudoLocalize('Ready to sing'),
  next: pseudoLocalize('Next line'),
  press: pseudoLocalize('Press play on your phone to start'),
  choose: pseudoLocalize('Choose a song on your phone'),
  sing: pseudoLocalize('Sing along to score'),
  noVocals: pseudoLocalize(
    'No vocals in this song, so there are no notes to follow.',
  ),
  percent: '٪',
}

const [position, setPosition] = createSignal(12)
const [title, setTitle] = createSignal<string | null>('River Road')
let sent: TvStageMessage[] = []
let shows: (showing: boolean) => void = () => undefined
let close = (): void => undefined
/** Gives the test its own navigator back, where it played another device. */
let actBack = (): void => undefined

/** The room, open on a phone with a TV: a song in, paused at `position`. */
function openRoom(): void {
  const device = {
    tvStage: {
      watch: (handler: (showing: boolean) => void) => {
        shows = handler
        return () => undefined
      },
      send: (message: TvStageMessage) => {
        sent.push(message)
      },
    },
  }
  const mixer = {
    audibleElapsed: position,
    duration: () => 180,
    playing: () => false,
    speed: () => 1,
    laneNotes: () => [],
    lyricWindowScript: (song: string) => ({
      title: song,
      duration: 180,
      segments: [{ at: 0, current: [], next: 'Hold the light', words: [] }],
    }),
  }
  createRoot((done) => {
    close = done
    useKaraokeTvStage({
      device: device as unknown as NativeDeviceApi,
      mixer: () =>
        title() === null ? null : (mixer as unknown as HostedMixerControls),
      title,
      noVocals: () => false,
    })
  })
}

/** What was sent, the frames aside: its kind, and its words. */
const told = (): [string, unknown][] =>
  sent
    .filter((message) => message.kind !== 'frame')
    .map((message) => [message.kind, message.words])

/** Nothing sent yet, a song paused part way, and the app in English. */
function openEnglish(): void {
  setAppLocale('en')
  sent = []
  setPosition(12)
  setTitle('River Road')
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(1_790_000_000_000)
  openEnglish()
})

afterEach(() => {
  close()
  actBack()
  actBack = () => undefined
  vi.useRealTimers()
})

describe('the lines the room sends the TV', () => {
  it('are none in English, whose messages are what they were', () => {
    openRoom()
    shows(true)
    setTitle(null)
    close()

    expect(told()).toEqual([
      ['song', undefined],
      ['idle', undefined],
      ['idle', undefined],
    ])
    expect(sent.some((message) => 'words' in message)).toBe(false)
  })

  it('go with the song and with idle in any other language', () => {
    setAppLocale('en-XA')
    openRoom()
    shows(true)
    setTitle(null)
    close()

    expect(told()).toEqual([
      ['song', PSEUDO],
      ['idle', PSEUDO],
      ['idle', PSEUDO],
    ])
  })

  it('go again when the app turns to another language, and leave with it', () => {
    openRoom()
    setAppLocale('en-XA')
    // The TV shows something else still.
    expect(told()).toEqual([])
    shows(true)
    setAppLocale('en')
    setAppLocale('en-XA')

    expect(told()).toEqual([
      ['song', PSEUDO],
      ['song', undefined],
      ['song', PSEUDO],
    ])
  })

  it('do not go again for a part of a language that changes none of them', () => {
    setAppLocale('es')
    registerCatalog('i18n:tv-stage.es', { paused: 'PAUSED?' })
    openRoom()
    shows(true)

    // Every message is read again as each part of a language arrives.
    registerCatalog('i18n:tv-stage-test.es', { other: 'OTHER?' })
    registerCatalog('i18n:tv-stage.es', { paused: 'PAUSED!' })

    expect(told()).toEqual([
      ['song', expect.objectContaining({ paused: 'PAUSED?' })],
      ['song', expect.objectContaining({ paused: 'PAUSED!' })],
    ])
  })
})

describe('a room on an iPad or a tablet', () => {
  it.each([
    ['an iPad', actAsIpad, 'iPad'],
    ['a tablet', actAsAndroidTablet, 'tablet'],
  ])('names %s where the page says phone, in English too', (_a, act, noun) => {
    actBack = act()
    openRoom()
    shows(true)

    expect(told()).toEqual([
      [
        'song',
        {
          ...STAGE_ENGLISH,
          press: `Press play on your ${noun} to start`,
          choose: `Choose a song on your ${noun}`,
        },
      ],
    ])
  })
})

describe('the stage in the pseudo-language', () => {
  /** What the page paints of all that was sent, long after the song stopped. */
  function painted(): string[] {
    const state = sent.reduce<TvStageState>((before, message) => {
      const read = readTvStageMessage(JSON.stringify(message))
      return read === null ? before : applyTvStageMessage(before, read)
    }, EMPTY_TV_STAGE)
    const { ctx, texts } = recordingContext()
    drawTvStage(
      ctx,
      state,
      Date.now() + 60_000,
      { width: 1920, height: 1080 },
      createTvStageView(recordingSprites().factory),
    )
    return texts.map(({ text }) => text)
  }
  /** The name of the app, and what is the song's. */
  const NAMES = ['Mercury Pitch', 'River Road', 'Hold the light']
  const LYRIC = /^(?:Hold|the|light)$/u

  /** Paused, at the start and with no song: turned as the first one stands. */
  async function walk(): Promise<string[][]> {
    openRoom()
    shows(true)
    await vi.advanceTimersByTimeAsync(TV_STAGE_FRAME_MS)
    expect(painted()).toEqual(expect.arrayContaining(['Paused', 'Next line']))

    const screens: string[][] = []
    setAppLocale('en-XA')
    for (const move of [
      () => undefined,
      () => setPosition(0),
      () => setTitle(null),
    ]) {
      move()
      await vi.advanceTimersByTimeAsync(TV_STAGE_FRAME_MS)
      screens.push(painted().filter((text) => !LYRIC.test(text)))
    }
    return screens
  }

  it('shows nothing in plain English, whatever the device in hand', async () => {
    const { paused, ready, next, sing } = PSEUDO
    for (const [noun, act] of [
      ['phone', () => () => undefined],
      ['iPad', actAsIpad],
      ['tablet', actAsAndroidTablet],
    ] as const) {
      openEnglish()
      actBack = act()
      const screens = await walk()

      expect(screens.flat().filter((text) => holdsPlain(text, NAMES))).toEqual(
        [],
      )
      const named = (line: string): string =>
        pseudoLocalize(line.replace('phone', noun))
      expect(screens).toEqual([
        expect.arrayContaining([sing, paused, next]),
        expect.arrayContaining([sing, ready, named(STAGE_ENGLISH.press)]),
        ['Mercury Pitch', named(STAGE_ENGLISH.choose)],
      ])
      close()
      actBack()
    }
    expect(neverAsked('i18n:tv-stage')).toEqual([])
  })

  it("writes the score with the language's own percent sign", async () => {
    const silence = publishLiveMic({
      readings: () => [],
      readingLagSec: () => 0,
      score: () => ({ totalNotes: 10, accuracyPct: 81, grade: 'B' }),
    })
    openRoom()
    shows(true)
    // The score is worked out every half second.
    await vi.advanceTimersByTimeAsync(TV_STAGE_FRAME_MS * TV_STAGE_SCORE_EVERY)
    expect(painted()).toContain('81%  B')
    setAppLocale('en-XA')
    expect(painted()).toContain('81٪  B')
    setAppLocale('es')
    expect(painted()).toContain('81\u00a0%  B')
    silence()
  })
})
