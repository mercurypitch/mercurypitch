// ============================================================
// One song's sound and microphone, stood in for
// ============================================================
//
// Nothing plays and nothing listens in a test: what the rooms ask of the
// sound is written down in `heard`, and `mic` says how the microphone
// behaves. Each test file mocks the two modules with these. The component is
// not imported here, and must not be: it imports the two modules, whose
// stand-ins would then wait for themselves.

import type { Levels } from '../one-song/rooms'
import type { SoundState } from '../one-song/song-sound'
import type { VoiceLine } from '../one-song/sung-line'

export const heard = {
  levels: {} as Record<string, number>,
  shots: [] as string[],
  left: 0,
  muted: false,
  /** How often a tap asked for the song. */
  starts: 0,
  /** What the song says of itself from its first tap on. */
  says: 'awake' as SoundState,
  tell: (_state: SoundState): void => undefined,
}

export const mic = {
  opens: true,
  isOpen: false,
  asked: 0,
  allowed: false,
  /** What the microphone hears in every frame from now on. */
  hears: { singing: false, level: 0 },
  /** It is sure that a person sang. */
  sure: true,
  /** The pitch it puts on the line, where there is one. */
  midi: null as number | null,
  /** The browser still asks: the answer comes with `answer`. */
  asks: false,
  answer: (): void => undefined,
}

export const songSoundStandIn = () => ({
  createSongSound: (onState: (state: SoundState) => void) => ({
    load: () => {
      heard.tell = onState
    },
    start: () => {
      heard.starts += 1
      onState(heard.says)
    },
    now: () => performance.now() / 1000,
    setLevels: (levels: Levels) => {
      heard.levels = { ...levels }
    },
    setMuted: (muted: boolean) => {
      heard.muted = muted
    },
    play: (shot: string) => heard.shots.push(shot),
    playKey: (midi: number) => heard.shots.push(`key ${midi}`),
    playPluck: () => undefined,
    isPlaying: () => true,
    leave: () => {
      heard.left += 1
    },
  }),
})

export const visitorVoiceStandIn = () => ({
  microphoneAllowed: async () => mic.allowed,
  createVisitorVoice: () => ({
    open: async () => {
      mic.asked += 1
      if (mic.asks) {
        await new Promise<void>((resolve) => {
          mic.answer = resolve
        })
      }
      mic.isOpen = mic.opens
      return mic.opens
    },
    isOpen: () => mic.isOpen,
    hear: (line: VoiceLine, clock: number) => {
      if (mic.midi !== null) line.add(clock, mic.midi)
      return mic.hears
    },
    wasSung: () => mic.sure,
    startPhrase: () => undefined,
    close: () => {
      mic.isOpen = false
    },
  }),
})
