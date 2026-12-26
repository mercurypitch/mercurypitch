// ============================================================
// FirstNoteRoom — a song leads in; come in on the singer's first note
// ============================================================
//
// The second Ear room (docs/plans/ear-rooms.md). A run is up to six entries
// from the example songs the app ships, the singer's own songs, or a mix: the
// pill over the mic at rest opens the Songs sheet (FirstNoteSongs.tsx),
// and the room reads a song of the singer's own for its entries while it
// is at rest (first-note-own-songs.ts). In each entry, the song's band
// plays its lead-in, counting down its last four beats, and stops where
// the singer comes in; the singer sings that first note. Their entry is
// judged by ear: at Singer the note's line shows only once they have come
// in, and the chip says whether they came in on the note. Then the voice
// draws its trail against the line and lands when it holds in the band of
// light around it, and the song carries on from there with its singer
// back in. After a miss, Merc sings the note before the singer comes in.
//
// The skill is the one a karaoke singer needs when an intro ends: coming
// in on the right note, from the band alone. "Show the words", the optional
// hint the owner asked for (28 Oct 2026), puts the words of the line they
// come in on over the stage while the band counts in and in their turn; it
// ships off by default, our choice.
//
// "Sing on in Karaoke", the owner's request (28 Oct 2026), takes the singer
// from a landing, or from a song's row at the result, to the whole song in
// the Karaoke room, from a breath before where they came in. Only the shell
// can change the tab, so the native screen hands the way in (`onSingOn`).
//
// The page around the world is the room kit's shell (RoomShell.tsx): the
// root, the chip or the result in the head, the level in the bar, Merc's
// line in his bubble, the mic or Again and Done in the dock, the live
// region. This room brings its world (StageScene.tsx), Merc on the boards,
// its words, its stylesheet and its test ids (`first-note-`), and what only
// it has: the song and its credit under the chip, "Hear the band again"
// over the mic in the singer's turn, and "Sing on in Karaoke" there after
// a landing.
//
// In the app the song plays through Web Audio alone wherever the phone can
// stream a stem (web-audio-song-player.ts, with the streams the app's
// screen hands in), so it plays over AirPlay alone too. Where the phone
// cannot, the stems are elements, which play nothing there, and the room
// says so under its head (FirstNoteAirPlayNotice.tsx).
//
// In the Warm-up (`routine`, room-kit routine-stop.ts) a run is two entries
// (WARM_UP_ENTRIES), kept in the history but never as a best (a best is a
// whole run's, first-note-run.ts), with no way off to the Karaoke room
// mid-routine, and the shell holds the result until Merc's cheer is done.
//
// "How it works" (demo/) plays over the same room: a song's band leads in,
// then the voice comes in a step under its singer's first note once and on
// it once, through the room's own engine, with the demo kit's layer, cards
// and tooltips over the theatre. A first visit opens on it. "?" in the bar,
// at rest and at the result, opens the room's help (FirstNoteHelp.tsx):
// what a round is, and what a song needs for First note to stop it, in
// plain words, and the help plays the demo again ("See how it works").

import type { JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, For, onCleanup, onMount, Show, untrack, } from 'solid-js'
import { SingMic, Volume2 } from '@/components/icons'
import { CHEER_MS } from '@/components/room-kit/merc-moves'
import { MERC_FEET, MercView } from '@/components/room-kit/MercView'
import type { MicState } from '@/components/room-kit/mic-state'
import { micLabel as labelFor } from '@/components/room-kit/mic-state'
import { ROOM_KIT } from '@/components/room-kit/room-kit.messages'
import { createMeasure } from '@/components/room-kit/room-measure'
import { ResultCard } from '@/components/room-kit/RoomHeader'
import { createRoomShell, RoomShell, ShellBarEnd, ShellBubble, ShellDock, ShellHead, ShellSkip, } from '@/components/room-kit/RoomShell'
import surface from '@/components/room-kit/RoomSurface.module.css'
import type { RoundVoice } from '@/components/room-kit/round-voice'
import type { RoutineStop } from '@/components/room-kit/routine-stop'
import { headOf, trailPath, trailY } from '@/components/room-kit/voice-trail'
import { EXERCISE_FIRST_NOTE_STAGE } from '@/lib/domain/exercise-contracts'
import type { DemoCueId, DemoTarget } from './demo/demo-cues'
import { aimFirstNoteTip } from './demo/tip-targets'
import { useFirstNoteDemo } from './demo/useFirstNoteDemo'
import { FIRST_NOTE } from './first-note.messages'
import { firstNoteShowsWords, sourceHasOwnSongs } from './first-note-choices'
import type { FirstNoteController } from './first-note-controller-contract'
import { WARM_UP_ENTRIES } from './first-note-controller-contract'
import { FIRST_NOTE_HELP } from './first-note-help.messages'
import { bandHalfHeight, layoutStage, RESTING_LINE_SHARE, } from './first-note-layout'
import type { FirstNotePhase } from './first-note-machine'
import { isLastRound, isRunPhase } from './first-note-machine'
import { readOwnSongs, stopReadingOwnSongs, waitingOwnSongs, } from './first-note-own-songs'
import type { FirstNoteSummary, SongResult } from './first-note-run'
import { foundLine, resultsBySong } from './first-note-run'
import type { FirstNoteEntry, FirstNoteSong } from './first-note-songs'
import { singOnFrom } from './first-note-songs'
import { FirstNoteAirPlayNotice } from './FirstNoteAirPlayNotice'
import { FirstNoteHelp } from './FirstNoteHelp'
import { FirstNoteLevel } from './FirstNoteLevel'
import styles from './FirstNoteRoom.module.css'
import { FirstNoteSongsButton, FirstNoteSongsSheet } from './FirstNoteSongs'
import { StageScene } from './StageScene'
import { useFirstNoteController } from './useFirstNoteController'
import type { SongStreams } from './web-audio-song-player'

export interface FirstNoteRoomProps {
  /** Leave the room (Done). */
  onDone: () => void
  /** Merc's voice: his sampled one on the phone (FirstNoteScreen). */
  voice?: RoundVoice
  /** What that voice needs loaded before the demo sings (his sampled set). */
  voiceReady?: () => Promise<unknown>
  /**
   * How Karaoke streams a stem: the app's screen's. A run in the app plays
   * through it wherever the phone can stream (web-audio-song-player.ts).
   * Read once.
   */
  streams?: SongStreams
  /**
   * A stop of the Warm-up (room-kit routine-stop.ts): the room in warm-up
   * mode. Read once.
   */
  routine?: RoutineStop
  /** The run, when it is not the room's own (a test's). Read once. */
  controller?: FirstNoteController
  /** The theatre's picture, when not the native app's (a fixture's). */
  art?: string
  /** No animation at all (the fixtures). */
  still?: boolean
  /**
   * The way to the Karaoke room's songs, where Import is, for a singer
   * with none of their own split yet: the native shell's (only it can
   * change the tab). Absent, the Songs sheet says how and offers no button.
   */
  onOwnSongs?: () => void
  /**
   * "Sing on in Karaoke" (the owner's request, 28 Oct 2026): the whole song
   * in the Karaoke room, from `seconds` into it, a breath before where the
   * singer came in. The native shell's, as `onOwnSongs` is; absent, the
   * room offers none.
   */
  onSingOn?: (sessionId: string, seconds: number) => void
}

/** A stage before its first measure: a phone's size, so nothing is zero. */
const FALLBACK_SIZE = { width: 390, height: 760 }

/**
 * The mic for each phase: ready, waiting, the singer's turn, or done. The
 * demo's takes never open it: they wait.
 */
export function firstMicState(phase: FirstNotePhase, demo = false): MicState {
  if (demo) return 'wait'
  switch (phase) {
    case 'intro':
    case 'blocked':
      return 'ready'
    case 'sing':
      return 'sing'
    case 'result':
      return 'done'
    default:
      return 'wait'
  }
}

/** The mic's name as the phase has it; the demo's start's while it plays. */
function micName(phase: FirstNotePhase, last: boolean, demo: boolean): string {
  if (demo) return FIRST_NOTE.start
  switch (phase) {
    case 'starting':
      return FIRST_NOTE.opening
    case 'band':
      return FIRST_NOTE.band
    case 'landed':
    case 'missed':
      return last ? ROOM_KIT.micResult : FIRST_NOTE.next
    default:
      return labelFor(firstMicState(phase), FIRST_NOTE.start)
  }
}

export function FirstNoteRoom(props: FirstNoteRoomProps): JSX.Element {
  const [songsOpen, setSongsOpen] = createSignal(false)
  const [helpOpen, setHelpOpen] = createSignal(false)
  /* eslint-disable solid/reactivity -- read once, as documented */
  const given = props.controller
  const stop = props.routine
  const room =
    given ??
    useFirstNoteController({
      voice: props.voice,
      ready: props.voiceReady,
      streams: props.streams,
      onNoSongs: () => setSongsOpen(true),
      ...(stop === undefined ? {} : { routine: true, rounds: WARM_UP_ENTRIES }),
    })
  /* eslint-enable solid/reactivity */
  const demo =
    given === undefined
      ? useFirstNoteDemo(room, { autoPlay: stop === undefined })
      : null
  const shell = createRoomShell<DemoCueId, DemoTarget>({
    ids: 'first-note',
    styles,
    run: room,
    demo,
    routine:
      stop === undefined
        ? null
        : {
            stop,
            // Merc's cheer at a good run has settled by then.
            settleMs: CHEER_MS,
            result: () => {
              const summary = room.summary()
              return summary === null
                ? null
                : {
                    id: EXERCISE_FIRST_NOTE_STAGE,
                    line: FIRST_NOTE.onNoteLine(summary.rounds, {
                      onNote: summary.onNote,
                    }),
                    settledNote: null,
                  }
            },
          },
  })
  /** "Sing on in Karaoke", outside the Warm-up only: it leaves the room. */
  const singOnTo = (): FirstNoteRoomProps['onSingOn'] =>
    stop === undefined ? props.onSingOn : undefined
  const phase = (): FirstNotePhase => room.state().phase
  /** The demo's takes are singing through the room. */
  const demoOn = (): boolean => room.script.active()
  /** At rest or at the result: the level, and "?", show. */
  const atRest = (): boolean =>
    !demoOn() &&
    (phase() === 'intro' || phase() === 'result' || phase() === 'blocked')

  // The singer's own songs are read at rest, one at a time, while they are
  // chosen; a run lets go of the read, so it never competes with the mic.
  // A song that turns up waiting at rest is read too: the session store
  // loading after the room opened, or a split finishing while it rests.
  createEffect(() => {
    if (isRunPhase(phase()) || !sourceHasOwnSongs()) {
      untrack(stopReadingOwnSongs)
      return
    }
    waitingOwnSongs()
    untrack(readOwnSongs)
  })
  onCleanup(stopReadingOwnSongs)

  /** The song, whole, in the Karaoke room, from a breath before `entry`. */
  const singOn = (song: FirstNoteSong, entry: FirstNoteEntry): void => {
    const go = singOnTo()
    if (go === undefined) return
    // A run in flight is dropped, as Back drops it: the singer chose to go.
    if (isRunPhase(phase())) room.stop()
    go(song.sessionId, singOnFrom(entry))
  }

  let stageEl: HTMLDivElement | undefined
  const size = createMeasure(
    () => stageEl,
    (el) => ({ width: el.clientWidth, height: el.clientHeight }),
  )
  const layout = createMemo(() => {
    const measured = size()
    const { width, height } =
      measured === undefined || measured === null || measured.width === 0
        ? FALLBACK_SIZE
        : measured
    const share = room.round()?.lineShare ?? RESTING_LINE_SHARE
    return layoutStage(width, height, share, MERC_FEET)
  })

  // The trail is written straight to its path every frame of the turn.
  let trailEl: SVGPathElement | undefined
  let headEl: SVGCircleElement | undefined
  onMount(() => {
    // eslint-disable-next-line solid/reactivity -- the frame loop calls it, reading the layout as it is now
    room.drawTrail((trail) => {
      if (trailEl === undefined || headEl === undefined) return
      if (trail === null) {
        trailEl.setAttribute('d', '')
        headEl.setAttribute('cx', '-20')
        return
      }
      const geometry = layout().trail
      trailEl.setAttribute('d', trailPath(trail.points, trail.now, geometry))
      const head = headOf(trail.points, trail.now)
      if (head === null || head.cents === null) {
        headEl.setAttribute('cx', '-20')
        return
      }
      headEl.setAttribute('cx', geometry.headX.toFixed(1))
      headEl.setAttribute('cy', trailY(head.cents, geometry).toFixed(1))
    })
  })

  const lit = (): boolean => room.inBand() || phase() === 'landed'
  const bubbleShows = (): boolean =>
    room.line() !== '' &&
    (phase() === 'intro' ||
      phase() === 'result' ||
      phase() === 'landed' ||
      phase() === 'missed' ||
      phase() === 'blocked')
  /** Over Merc's head, px up from the room's bottom. */
  const bubbleBottom = (): number => {
    const { merc, height } = layout()
    return height - (merc.top + merc.size * 0.2)
  }

  /**
   * The words of the line the singer comes in on, with "Show the words"
   * on: while the band counts in and in their turn, where Merc's bubble is
   * between rounds (it is not up then). Null without words to show.
   */
  const words = (): string | null => {
    if (!firstNoteShowsWords()) return null
    if (phase() !== 'band' && phase() !== 'sing') return null
    const text = room.round()?.entry.words ?? ''
    return text === '' ? null : text
  }

  /** What a screen reader hears, from the one polite region. */
  const said = (): string => {
    // The demo speaks for itself (its layer's region).
    if (shell.busy() || demoOn()) return ''
    const round = room.round()
    switch (phase()) {
      case 'band': {
        if (round === null) return ''
        const line = words()
        const entry = {
          index: round.index + 1,
          title: round.song.title,
        }
        const rounds = room.state().rounds.length
        return line === null
          ? FIRST_NOTE.bandSaid(rounds, entry)
          : FIRST_NOTE.bandSaidWords(rounds, { ...entry, words: line })
      }
      case 'sing':
        // Whole sentences, joined as sentences are.
        return [room.chip(), FIRST_NOTE.singSaid]
          .filter((part) => part !== null && part !== FIRST_NOTE.yourTurn)
          .join('. ')
      case 'result': {
        const summary = room.summary()
        if (summary === null) return room.line()
        return [
          FIRST_NOTE.onNoteSaid(summary.rounds, { onNote: summary.onNote }),
          foundLine(summary, room.resultLevel()),
          room.line(),
        ].join('. ')
      }
      default:
        return [room.chip(), room.line()]
          .filter((part) => part !== null && part !== '')
          .join('. ')
    }
  }

  return (
    <RoomShell
      shell={shell}
      class={`${styles.room} ${surface.surface} mp-dark-stage`}
      classList={{ [styles.still]: props.still === true }}
      testId="first-note-room"
      said={said()}
      aim={(tip, layer) => aimFirstNoteTip(tip.target, layer)}
    >
      <div ref={stageEl} class={styles.stage}>
        <StageScene
          layout={layout()}
          bandHalf={bandHalfHeight(room.rules().tolCents, layout())}
          lineShown={room.lineShown()}
          turn={phase() === 'sing'}
          lit={lit()}
          countdown={room.countdown()}
          art={props.art}
          still={props.still}
          trailRef={(path, head) => {
            trailEl = path
            headEl = head
          }}
        />
        <div
          class={styles.merc}
          style={{
            width: `${layout().merc.size.toFixed(1)}px`,
            height: `${layout().merc.size.toFixed(1)}px`,
            transform: `translate(${layout().merc.left.toFixed(1)}px, ${layout().merc.top.toFixed(1)}px)`,
          }}
        >
          <MercView
            state={room.mercState}
            voice={room.mercVoice}
            sparkles="left"
            testId="first-note-merc"
          />
        </div>
      </div>

      <ShellHead shell={shell} summary={room.summary} chip={room.chip()}>
        {(summary) => (
          <FirstResult
            summary={summary()}
            level={room.resultLevel()}
            songs={resultsBySong(room.state().outcomes)}
            onSingOn={singOnTo() === undefined ? undefined : singOn}
          />
        )}
      </ShellHead>

      <Show when={phase() !== 'result' ? room.round() : null}>
        {(round) => (
          <p class={styles.song} data-testid="first-note-song">
            <span class={styles.songTitle}>{round().song.title}</span>
            <Show when={round().song.credit !== ''}>
              <span class={styles.songCredit}>{round().song.credit}</span>
            </Show>
          </p>
        )}
      </Show>

      <FirstNoteAirPlayNotice
        streams={props.streams}
        show={!demoOn() && phase() !== 'result'}
      />

      <ShellBubble
        shell={shell}
        show={bubbleShows()}
        line={room.line()}
        bottom={bubbleBottom()}
        atResult={styles.bubbleAtResult}
      />

      <Show when={words()}>
        {(text) => (
          <div
            class={styles.words}
            style={{ bottom: `${bubbleBottom()}px` }}
            data-testid="first-note-words"
          >
            <span class={styles.wordsLabel}>{FIRST_NOTE.yourLine}</span>
            <p class={styles.wordsText}>{text()}</p>
          </div>
        )}
      </Show>

      <ShellBarEnd
        shell={shell}
        showLevel={atRest()}
        level={<FirstNoteLevel />}
        help={
          atRest()
            ? {
                label: FIRST_NOTE_HELP.title,
                open: () => setHelpOpen(true),
              }
            : undefined
        }
        helpFirst
      />
      <ShellSkip shell={shell} />

      <ShellDock
        shell={shell}
        onDone={() => props.onDone()}
        mic={firstMicState(phase(), demoOn())}
        micLabel={micName(phase(), isLastRound(room.state()), demoOn())}
        still={props.still}
        besideResult={
          <button
            type="button"
            class={styles.textButton}
            onClick={() => setSongsOpen(true)}
            data-testid="first-note-change-songs"
          >
            {FIRST_NOTE.changeSongs}
          </button>
        }
        overMic={
          <>
            <Show when={phase() === 'intro' && !demoOn()}>
              <FirstNoteSongsButton onOpen={() => setSongsOpen(true)} />
            </Show>
            <Show when={room.canHearAgain()}>
              <button
                type="button"
                class={styles.hear}
                onClick={() => room.hearAgain()}
                data-testid="first-note-hear-again"
              >
                <Volume2 />
                <span>{FIRST_NOTE.hearAgain}</span>
              </button>
            </Show>
            <Show
              when={
                singOnTo() !== undefined && phase() === 'landed' && !demoOn()
                  ? room.round()
                  : null
              }
            >
              {(round) => (
                <button
                  type="button"
                  class={styles.hear}
                  onClick={() => singOn(round().song, round().entry)}
                  data-testid="first-note-sing-on"
                >
                  <SingMic />
                  <span>{FIRST_NOTE.singOnInKaraoke}</span>
                </button>
              )}
            </Show>
          </>
        }
      />

      <FirstNoteSongsSheet
        isOpen={songsOpen()}
        close={() => setSongsOpen(false)}
        onOwnSongs={props.onOwnSongs}
      />

      <FirstNoteHelp
        isOpen={helpOpen()}
        close={() => setHelpOpen(false)}
        onWatch={
          demo === null
            ? undefined
            : () => {
                setHelpOpen(false)
                demo.ask()
              }
        }
      />
    </RoomShell>
  )
}

interface FirstResultProps {
  summary: FirstNoteSummary
  level: string
  /** Each song of the run, and how its entries went. */
  songs: readonly SongResult[]
  /** Sing a song on in the Karaoke room; absent where the shell has none. */
  onSingOn?: (song: FirstNoteSong, entry: FirstNoteEntry) => void
}

/**
 * The result: entries on the note, then notes found, and at which level;
 * under them each song, how its entries went, and "Sing on" for the whole
 * song from where the singer first came in (the Ear rooms canvas, C4).
 */
function FirstResult(props: FirstResultProps): JSX.Element {
  return (
    <div class={styles.resultHead}>
      <ResultCard
        value={FIRST_NOTE.onNoteOf(props.summary.rounds, {
          onNote: props.summary.onNote,
        })}
        detail={FIRST_NOTE.onNoteDetail}
        testId="first-note-result"
        detailTestId="first-note-detail"
      />
      <p class={styles.levelNote} data-testid="first-note-result-level">
        {foundLine(props.summary, props.level)}
      </p>
      <Show when={props.songs.length > 0}>
        <ul
          class={styles.bySong}
          aria-label={FIRST_NOTE.bySong}
          data-testid="first-note-by-song"
        >
          <For each={props.songs}>
            {(row) => (
              <li class={styles.bySongRow}>
                <span class={styles.bySongTitle}>{row.song.title}</span>
                <span class={styles.bySongCount}>
                  {FIRST_NOTE.onNoteOf(row.rounds, { onNote: row.onNote })}
                </span>
                <Show when={props.onSingOn}>
                  {(go) => (
                    <button
                      type="button"
                      class={styles.singOn}
                      aria-label={FIRST_NOTE.singOnLabel({
                        title: row.song.title,
                      })}
                      onClick={() => go()(row.song, row.first)}
                      data-testid="first-note-result-sing-on"
                    >
                      <SingMic />
                      <span>{FIRST_NOTE.singOn}</span>
                    </button>
                  )}
                </Show>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  )
}
