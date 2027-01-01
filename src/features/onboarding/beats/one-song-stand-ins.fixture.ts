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

export const heard = {
  levels: {} as Record<string, number>,
  shots: [] as string[],
  left: 0,
  muted: false,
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
}

export const songSoundStandIn = () => ({
  createSongSound: () => ({
    load: () => undefined,
    start: () => undefined,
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
      mic.isOpen = mic.opens
      return mic.opens
    },
    isOpen: () => mic.isOpen,
    hear: () => mic.hears,
    wasSung: () => mic.sure,
    startPhrase: () => undefined,
    close: () => {
      mic.isOpen = false
    },
  }),
})
