// ============================================================
// The Sing room's HUD — two rows, and nothing that scores you
// ============================================================
//
// Row 1, under the header: the key, what the microphone is doing, the song
// once one is loaded, and room for more. Row 2: the pitch pill, centred — the
// note and how far from it you are, in cents. No score percentage anywhere:
// the mock shows none during a run, and the numbers come at the end (owner
// answer 6).
//
// WHY TWO ROWS (device round 2, R3). One row held all four, and at 390pt with
// a song chip in it they were squeezed edge to edge with nothing between
// them. The pill is also the biggest thing here and the one a singer actually
// watches, so it gets a row of its own, centred, where a glance finds it.
//
// AND ROW 1 WRAPS RATHER THAN SQUEEZES. The key and the microphone never give
// width up — a clipped "C chromati…" or "Listeni…" is the room lying about
// the two things it must be honest about — so the song name is the only thing
// that ellipsizes, down to a floor, and below that floor it takes a second
// line to itself. The stylesheet says how; `sing-room.module.css` `.hud`.
//
// THE PILL IS A BUTTON, and its tap opens "Your takes" (R4). The coach mark
// promised a tap that did nothing; this is what it now promises instead.
//
// AND THE COACH MARK HANGS FROM IT (device round 5). The room placed the mark
// from its own top edge, a measurement of a HUD that has since grown a row:
// its arrow landed on the key chip, and upright it covered most of the pill
// it described. The room hands the mark in, and it shares one box with the
// pill, so it points at the pill wherever this row puts it.
//
// Every one of these is a thin reading of `hud-signals.ts`. Nothing here
// decides anything.

import type { Component, JSX } from 'solid-js'
import { Show } from 'solid-js'
import { MicFace } from '@/components/mic/MicFace'
import { PauseIcon } from '@/components/mobile/icons'
import { levelFromRms } from '@/components/room-kit/voice-level'
import type { MicChipState, NoteChipSignal } from './hud-signals'
import { stateChipLabel } from './hud-signals'
import type { MicChipAction } from './room-machine'
import { SING_ROOM } from './sing-room.messages'
import styles from './sing-room.module.css'

/** The kit's key glyph: two barlines and the two slanted staff strokes. */
const KeyGlyph: Component = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <path d="M9 4v16M15 4v16M5 9.5l14-3M5 16.5l14-3" />
  </svg>
)

interface StateGlyphProps {
  state: MicChipState
  /** How loud the mic hears the singer: RMS, 0..1. */
  level: () => number
}

/** What stands before the state chip's word: the mic every place draws, in
 *  miniature (components/mic/MicFace.tsx), or the pause a held run is in. */
const StateGlyph: Component<StateGlyphProps> = (props) => (
  <Show when={props.state !== 'paused'} fallback={<PauseIcon size={16} />}>
    <span class={styles.chipMic}>
      <MicFace
        small
        state={props.state === 'listening' ? 'sing' : 'ready'}
        level={() => levelFromRms(props.level())}
      />
    </span>
  </Show>
)

interface NoteChipProps {
  signal: NoteChipSignal
  onOpenTakes: () => void
}

/**
 * The pitch pill.
 *
 * ITS CONTENT IS CENTRED BY A BOX, not by the pill's own alignment. The pill
 * used to be one flex row at `align-items: baseline`, which lines the pieces
 * up with each other and then leaves the group wherever the tallest of them
 * puts it — at `line-height: 1` that is hard against the top, which is what
 * the owner saw ("the — and the note text sit at the top of the pill"). The
 * pieces still share a baseline; the box that holds them is what the pill
 * centres.
 */
export const NoteChip: Component<NoteChipProps> = (props) => (
  <button
    type="button"
    classList={{
      [styles.noteChip]: true,
      [styles.noteChipIn]: props.signal.variant === 'in',
      [styles.noteChipFlat]: props.signal.variant === 'flat',
      [styles.noteChipSharp]: props.signal.variant === 'sharp',
      [styles.noteChipQuiet]: props.signal.variant === 'quiet',
    }}
    /* THE VISIBLE WORDS FIRST (Label in Name). R4 made this pill a button,
       and a button's accessible name has to start with what is written on
       it or a voice-control user cannot speak the control they can see: the
       pill reads "A", "3", "+2 cents" and the name said "A3, in tune" — no
       "+2 cents" anywhere in it (review F7). `SessionPill` in the shell
       carries the same rule for the same reason. */
    aria-label={SING_ROOM.pill({
      note: `${props.signal.note}${props.signal.octave}`,
      cents: props.signal.cents,
      heard: props.signal.announce,
    })}
    onClick={() => props.onOpenTakes()}
    data-testid="sing-note-chip"
    data-variant={props.signal.variant}
    data-controls-stay=""
  >
    <span class={styles.noteChipBox} data-testid="sing-note-chip-box">
      <span class={styles.noteChipNote}>
        {props.signal.note}
        <Show when={props.signal.octave !== ''}>
          <sub>{props.signal.octave}</sub>
        </Show>
      </span>
      <span class={styles.noteChipMark} />
      <span class={styles.noteChipCents}>{props.signal.cents}</span>
    </span>
  </button>
)

interface SingRoomHudProps {
  note: () => NoteChipSignal
  keyLabel: () => string
  micState: () => MicChipState
  /** How loud the mic hears the singer: RMS, 0..1. Read a frame at a time. */
  micLevel?: () => number
  /** What a tap does, or null where it would do nothing. */
  micAction: () => MicChipAction
  songName: () => string | null
  onOpenKey: () => void
  onToggleMic: () => void
  onOpenSong: () => void
  onOpenTakes: () => void
  /** The first-run coach mark, hung from the pitch pill it describes. */
  coachMark?: JSX.Element
}

/** What the state chip promises a tap will do. Null is not a promise. */
function micChipHint(action: MicChipAction): string | undefined {
  if (action === 'mute') return SING_ROOM.micListening
  if (action === 'listen') return SING_ROOM.micOffListen
  if (action === 'start') return SING_ROOM.micOffStart
  return undefined
}

export const SingRoomHud: Component<SingRoomHudProps> = (props) => (
  <>
    <div class={styles.hud} data-testid="sing-hud">
      <button
        type="button"
        classList={{ [styles.chip]: true, [styles.chipReach]: true }}
        onClick={() => props.onOpenKey()}
        aria-label={SING_ROOM.keyChip({ key: props.keyLabel() })}
        data-testid="sing-key-chip"
      >
        <KeyGlyph />
        <span class={styles.chipText}>{props.keyLabel()}</span>
      </button>

      {/* The only visible microphone control in the whole room (owner answer
          8): it says what the mic is doing and a tap mutes or resumes it. A
          mute is not a stop — the take keeps running underneath.

          Where a tap would do NOTHING it is not a button at all. The chip used
          to read "Microphone off. Tap to listen again" in `ended` and
          `denied`, where there is no microphone to listen with and the tap was
          ignored — a promise the room could not keep, announced to a screen
          reader.

          It never shrinks: one word, and the word is the state of the
          microphone. Row 1 gives its width up from the key and the song. */}
      <Show
        when={props.micAction() !== null}
        fallback={
          <span class={styles.chip} data-testid="sing-state-chip">
            <StateGlyph
              state={props.micState()}
              level={() => props.micLevel?.() ?? 0}
            />
            {stateChipLabel(props.micState())}
          </span>
        }
      >
        <button
          type="button"
          classList={{ [styles.chip]: true, [styles.chipReach]: true }}
          onClick={() => props.onToggleMic()}
          aria-label={micChipHint(props.micAction())}
          aria-pressed={
            props.micAction() === 'start'
              ? undefined
              : props.micState() === 'listening'
          }
          data-testid="sing-state-chip"
        >
          <StateGlyph
            state={props.micState()}
            level={() => props.micLevel?.() ?? 0}
          />
          {stateChipLabel(props.micState())}
        </button>
      </Show>

      {/* Only once a melody has been chosen IN THE ROOM. The app always has
          one loaded, and a chip naming it on a fresh boot is a melody run
          announced to somebody the brief opens as a free tracker. */}
      <Show when={props.songName()}>
        {(name) => (
          <button
            type="button"
            classList={{ [styles.chip]: true, [styles.chipSong]: true }}
            onClick={() => props.onOpenSong()}
            aria-label={SING_ROOM.songChip({ song: name() })}
            data-testid="sing-song-chip"
          >
            <span class={styles.chipText}>{name()}</span>
          </button>
        )}
      </Show>
    </div>

    <div class={styles.pillRow} data-testid="sing-hud-pill-row">
      <div class={styles.noteAnchor} data-testid="sing-note-anchor">
        <NoteChip signal={props.note()} onOpenTakes={props.onOpenTakes} />
        {props.coachMark}
      </div>
    </div>
  </>
)
