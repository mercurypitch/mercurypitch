// ============================================================
// A stand-in for the mixer on the Karaoke room's stage, for its copy tests
// ============================================================
//
// The room (KaraokeRoomStage.tsx) hands the stem mixer a few words of its
// own, and says others to the shell and to the system's player. The tests of
// their English (karaoke-room-notices-english.test.tsx) and of the same words
// in the pseudo-language (karaoke-room-pseudo.test.tsx) put this in the
// mixer's place: it draws nothing, keeps what the room handed it, and says a
// song is playing.

import type { Component } from 'solid-js'
import { onMount, untrack } from 'solid-js'
import type { HostedMixerControls, StemMixerHosting, } from '@/components/stem-mixer-hosting'
import { NO_LYRIC_GLANCE } from '@/lib/lyric-glance'
import type { NativeDeviceApi, NativeNowPlaying, } from '@/stores/native-shell-store'

const nothing = (): void => undefined
const zero = (): number => 0
const no = (): boolean => false

/** What the room handed the mixer it put on its stage. */
export const staged: { hosted?: StemMixerHosting } = {}

const PLAYING: HostedMixerControls = {
  playing: () => true,
  interrupted: no,
  stalled: no,
  loading: no,
  loadError: () => '',
  elapsed: () => 12,
  positionNow: () => 12,
  audibleElapsed: () => 12,
  jumps: zero,
  clockStarts: zero,
  speed: () => 1,
  duration: () => 246,
  hasNotes: () => true,
  heardNoNotes: no,
  laneNotes: () => [],
  canFindNotes: no,
  findNotes: nothing,
  findingNotes: no,
  notesProgress: zero,
  musicLevel: () => 0.7,
  play: nothing,
  pause: nothing,
  prepareToSuspend: zero,
  seek: nothing,
  resetMusicLevel: nothing,
  releaseMic: nothing,
  micOn: no,
  resumeMic: nothing,
  closeVoicePicker: no,
  closeScore: no,
  guide: () => ({ volume: 0.8, muted: false }),
  setGuide: nothing,
  lyricGlance: () => NO_LYRIC_GLANCE,
  lyricWindowScript: (title) => ({ title, duration: 246, segments: [] }),
  key: {
    value: zero,
    heard: zero,
    onChange: nothing,
    keyLabel: () => undefined,
    suggestion: () => null,
    onFindKey: nothing,
    disabledReason: () => undefined,
  },
}

export const MixerStandIn: Component<{ hosted: StemMixerHosting }> = (
  props,
) => {
  const hosted = untrack(() => props.hosted)
  staged.hosted = hosted
  onMount(() => hosted.attach(PLAYING))
  return null
}

/** A phone whose player keeps every song it is told of, the last one last. */
export function phoneHearing(told: (NativeNowPlaying | null)[]) {
  const stop = (): (() => void) => nothing
  return {
    micStopsOtherApps: false,
    acquireAudio: () => ({
      ensure: () => null,
      unlock: async () => Promise.resolve(true),
      release: nothing,
    }),
    keepAwake: nothing,
    holdAudioInBackground: stop,
    nowPlaying: (song: NativeNowPlaying | null) => told.push(song),
    onMediaAction: stop,
    pictureInPictureAutoEnter: nothing,
    onPictureInPicture: stop,
    pictureInPictureLyrics: null,
  } as unknown as NativeDeviceApi
}
