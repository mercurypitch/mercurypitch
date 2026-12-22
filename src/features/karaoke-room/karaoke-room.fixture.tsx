// ============================================================
// The Karaoke room's sheets and notices, opened for a copy test
// ============================================================
//
// Each with what the room hands it (KaraokeRoomStage.tsx), for the tests of
// their English (karaoke-room-english.test.tsx,
// karaoke-room-notices-english.test.tsx) and of their words in the
// pseudo-language (karaoke-room-pseudo.test.tsx). The build, its songs and
// the parts with words of their own are the test's to stand in for.

import { render, screen } from '@solidjs/testing-library'
import type { KeyShiftBinding } from '@/components/key-shift/KeyShiftControl'
import type { HostedMixerControls } from '@/components/stem-mixer-hosting'
import type { BackgroundSurfaceController } from '@/lib/backgrounds/background-surface'
import type { RoomSong } from './karaoke-room-library'
import { KaraokeAirPlayHint } from './KaraokeAirPlayHint'
import { KaraokeLibrarySheet } from './KaraokeLibrarySheet'
import type { KaraokeNotesOption } from './KaraokeRoomOptions'
import { KaraokeRoomOptions } from './KaraokeRoomOptions'
import { KaraokeRoomPicker } from './KaraokeRoomPicker'
import { KaraokeSoundStopped } from './KaraokeSoundStopped'

const nothing = (): void => undefined

export const GOODBYE: RoomSong = {
  sessionId: 'karaoke-night-demo',
  title: 'Goodbye to Spring',
  artist: 'Josh Woodward',
  durationSec: 246,
  credit: 'Josh Woodward · CC BY 4.0',
  kind: 'example',
  stems: { vocal: '/v.m4a', instrumental: '/i.m4a' },
}

/** A song of the singer's own, which has no artist to name. */
export const PAPER: RoomSong = {
  sessionId: 'paper',
  title: 'Paper Moon Waltz',
  artist: null,
  durationSec: 271,
  credit: null,
  kind: 'yours',
  stems: { vocal: 'blob:v', instrumental: 'blob:i' },
}

/** The notes over the lyrics: what the song on the stage has of them. */
export function notesOf(
  song: 'has them' | 'can be read' | 'is being read' | 'has none',
): KaraokeNotesOption {
  return {
    offered: () => song !== 'has none',
    on: () => song === 'has them' || song === 'is being read',
    has: () => song === 'has them',
    finding: () => song === 'is being read',
    progress: () => 42.6,
    toggle: nothing,
  }
}

/** The key of the song on the stage: its own, and nothing to say of it. */
const KEY: KeyShiftBinding = {
  value: () => 0,
  heard: () => 0,
  onChange: nothing,
  keyLabel: () => undefined,
  suggestion: () => null,
  onFindKey: nothing,
  disabledReason: () => undefined,
  notice: () => null,
}

/** The options as a song plays, with every row the room can have. */
export function openOptions(
  notes: KaraokeNotesOption,
  songsRow: { label: string; value: string } | null = null,
): HTMLElement {
  render(() => (
    <KaraokeRoomOptions
      isOpen
      close={nothing}
      notes={notes}
      musicPercent={() => 70}
      onResetMusicLevel={nothing}
      onAllSettings={nothing}
      onManageSongs={nothing}
      keyControl={() => KEY}
      songsRow={() => songsRow}
    />
  ))
  return screen.getByRole('dialog')
}

/** The songs' sheet, with Find by singing at its head. */
export function openSongs(songs: readonly RoomSong[]): HTMLElement {
  render(() => (
    <KaraokeLibrarySheet
      isOpen
      close={nothing}
      songs={() => songs}
      currentId={() => null}
      onPick={nothing}
      onFind={nothing}
    />
  ))
  return screen.getByRole('dialog')
}

/** The room's pictures, over a controller that takes whichever is chosen. */
export function openPicker(): HTMLElement {
  const background = {
    select: () => true,
  } as unknown as BackgroundSurfaceController
  render(() => (
    <KaraokeRoomPicker isOpen close={nothing} background={background} />
  ))
  return screen.getByRole('dialog')
}

/** A mixer whose song plays, or stopped by itself, for the two notices. */
const mixer = (now: 'plays' | 'stopped'): HostedMixerControls =>
  ({
    playing: () => now === 'plays',
    stalled: () => now === 'stopped',
    play: nothing,
  }) as unknown as HostedMixerControls

/** What the room says over a song that stopped by itself. */
export function openStopped(): HTMLElement {
  render(() => <KaraokeSoundStopped mixer={() => mixer('stopped')} />)
  return screen.getByTestId('karaoke-sound-slot')
}

/** What it says while a song plays over AirPlay alone. */
export function openAirPlay(): HTMLElement {
  render(() => <KaraokeAirPlayHint mixer={() => mixer('plays')} />)
  return screen.getByTestId('karaoke-airplay-slot')
}
