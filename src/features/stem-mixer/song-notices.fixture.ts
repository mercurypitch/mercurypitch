// ============================================================
// What can happen to a song in the mixer, for the copy tests of its notices
// ============================================================
//
// Each thing the mixer has words for, made to happen: over the inert audio
// harness, a context that only connects, and a microphone and a key engine
// that fail by hand (failing-audio.fixture.ts, which the test puts in place
// of the two modules). The tests of the English and of the words in the
// pseudo-language both read what is said from here.

import { createRoot, createSignal } from 'solid-js'
import { expect, vi } from 'vitest'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { createAudioHarness, decodedStem, } from '@/tests/helpers/stem-mixer-audio-harness'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { loseKeys, loseMic, nextMic } from './failing-audio.fixture'
import type { StemMixerAudioDeps } from './useStemMixerAudioController'
import { useStemMixerLyricsController } from './useStemMixerLyricsController'
import { useStemMixerMicController } from './useStemMixerMicController'

/**
 * The stage's messages (karaoke-stage.messages.ts) that only the mixer reads,
 * by name: no state of the stage itself comes to one, so the stage's walk in
 * the pseudo-language leaves them to the notices'.
 */
export const SONG_NOTICES = [
  'stemsLost',
  'loadFailed',
  'loadFailedWhy',
  'tooBig.phone',
  'tooBig.iPad',
  'tooBig.tablet',
  'updateSystem',
  'updateWebView',
  'chooseOther',
  'linesTimed',
  'tooLong.phone',
  'tooLong.iPad',
  'tooLong.tablet',
  'micUnavailable',
  'micLost',
  'musicStopped',
  'keyUnavailable',
]

function actAsIphone(): () => void {
  const agent = vi
    .spyOn(navigator, 'userAgent', 'get')
    .mockReturnValue('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)')
  return () => agent.mockRestore()
}

/**
 * The devices the lines about a song too big or too long are read on, each
 * with what makes the navigator its own (and undoes that again).
 */
export const DEVICES = {
  'an iPhone': actAsIphone,
  'an iPad': actAsIpad,
  'an Android tablet': actAsAndroidTablet,
  // A web view that says nothing of its system: jsdom's own.
  'a system it does not know': () => () => undefined,
} satisfies Record<string, () => () => void>

/** A song in the mixer, and every notice raised over it. */
function mixerOver(deps: Partial<StemMixerAudioDeps> = {}) {
  const said: string[] = []
  const song = createAudioHarness({
    deps: { showNotification: (message) => said.push(message), ...deps },
  })
  return { said, song }
}

/** Load a song whose loader meets `what` where it keeps a decoded stem. */
async function loadThrowing(what: unknown): Promise<string[]> {
  const setVocal = (() => {
    throw what
  }) as unknown as StemMixerAudioDeps['setVocal']
  const { said, song } = mixerOver({ setVocal })
  await song.load()
  const card = song.audio.loadError()
  song.dispose()
  return [card, ...said]
}

/** Play a song whose vocal streams, from a decoder that has gone for good. */
async function playBroken(): Promise<string[]> {
  const [vocal, setVocal] = createSignal({
    ...decodedStem('Vocal'),
    stream: {
      sampleRate: 48_000,
      channelCount: 2,
      durationSeconds: 30,
      // eslint-disable-next-line require-yield
      chunks: async function* () {
        await Promise.reject(new Error('Codec reclaimed'))
      },
      dispose: () => undefined,
    },
  })
  const { said, song } = mixerOver({
    vocal,
    setVocal,
    tracks: () => [vocal()],
  } as unknown as Partial<StemMixerAudioDeps>)
  song.audio.handlePlay()
  await vi.waitFor(() => expect(song.audio.playing()).toBe(false))
  song.dispose()
  return said
}

/** The mic controller, on a context that connects and hears nothing. */
function micOver() {
  const node = () => ({ connect: vi.fn(), disconnect: vi.fn() })
  const context = {
    sampleRate: 48_000,
    createMediaStreamSource: node,
    createGain: () => ({ ...node(), gain: { value: 1 } }),
    createAnalyser: () => ({ ...node(), fftSize: 1024 }),
  } as unknown as AudioContext
  return createRoot((dispose) => ({
    dispose,
    mic: useStemMixerMicController({
      getAudioCtx: () => context,
      ensureAudioCtx: () => context,
    }),
  }))
}

/** Paste two lines over a melody of two phrases, which gives them times. */
function pasteTimedLyrics(sessionId: string): () => void {
  return createRoot((dispose) => {
    const controller = useStemMixerLyricsController({
      sessionId,
      songTitle: 'Two lines',
      duration: () => 40,
      playing: () => false,
      elapsed: () => 0,
      seekToWithWindow: () => {},
      vocalNotes: () =>
        [12, 20].flatMap((start) =>
          Array.from({ length: 12 }, (_, i) => ({
            startSec: start + i * 0.25,
            endSec: start + (i + 1) * 0.25,
          })),
        ),
    })
    controller.handleLyricsUpload({
      text: 'First line of the song\n\nSecond line of the song',
      format: 'txt',
      filename: 'song.txt',
    })
    return dispose
  })
}

let pasted = 0

/**
 * What the mixer says of a song, by what happened to it: the line on the
 * stage's card first, where the song cannot play, then the notices.
 */
export const HAPPENED = {
  'its stems did not come': async () => {
    const { said, song } = mixerOver()
    vi.stubGlobal('fetch', async () => Promise.reject(new Error('offline')))
    await song.load()
    const card = song.audio.loadError()
    song.dispose()
    return [card, ...said]
  },
  'its loader stopped and said why': () =>
    loadThrowing(new Error('store is gone')),
  'its loader stopped and said nothing': () => loadThrowing('no reason'),
  'its sound stopped by itself': playBroken,
  'its key cannot be changed': async () => {
    const { said, song } = mixerOver()
    loseKeys()
    song.dispose()
    return Promise.resolve(said)
  },
  'the microphone could not be had': async () => {
    nextMic('nothing')
    const { mic, dispose } = micOver()
    await mic.toggleMic()
    dispose()
    return [mic.micError()]
  },
  'the microphone was taken away': async () => {
    nextMic('a stream')
    const { mic, dispose } = micOver()
    await mic.toggleMic()
    expect(mic.micActive()).toBe(true)
    loseMic('stem-mixer')
    dispose()
    return [mic.micError()]
  },
  'its lyrics got their times from the singing': async () => {
    pasted += 1
    const dispose = pasteTimedLyrics(`song-notices-${pasted}`)
    await vi.waitFor(() => expect(notifications()).not.toEqual([]))
    const said = notifications().map((note) => note.message)
    dispose()
    resetNotifications()
    return said
  },
} satisfies Record<string, () => Promise<string[]>>

export type Happened = keyof typeof HAPPENED
