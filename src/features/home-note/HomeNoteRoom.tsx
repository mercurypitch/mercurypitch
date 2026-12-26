// ============================================================
// HomeNoteRoom — hear the band's intro, then sing the note it calls home
// ============================================================
//
// The first Ear room (docs/plans/ear-rooms.md). A run is six keys. In each
// the band plays a short intro, stops, and the singer sings home: the note
// the chords lean on, in any octave. The voice draws its trail over the
// harbour against the lighthouse's beam, which is home's line, and lands
// when it holds in the band of light around it; the band then plays home's
// chord under the voice. After a miss, Merc sings home over that chord.
// The skill is the one a karaoke singer needs when an intro ends: finding
// the first note from the music, not from someone singing it first.
//
// The page around the world is the room kit's shell (RoomShell.tsx): the
// root, the chip or the result in the head, the level in the bar, Merc's
// line in his bubble, the mic or Again and Done in the dock, the live
// region. This room brings its world (HarbourScene.tsx), Merc on the pier,
// its words, its stylesheet and its test ids (`home-note-`), and what only
// it has: the intro's chords as lamps under the chip while the band plays,
// "Hear it again" over the mic in the singer's turn, and the run's keys as
// lamps at the result, each playing its key again (HomeNoteLamps.tsx).
//
// "How it works" (demo/) plays over the same room: the band plays its
// intro, then the voice sings the last chord's note once and home once,
// through the room's own engine, with the demo kit's layer, cards and
// tooltips over the harbour. A first visit opens on it; "?" plays it again.

import type { JSX } from 'solid-js'
import { createMemo, onMount, Show } from 'solid-js'
import { Volume2 } from '@/components/icons'
import { MERC_FEET, MercView } from '@/components/room-kit/MercView'
import type { MicState } from '@/components/room-kit/mic-state'
import { micLabel as labelFor } from '@/components/room-kit/mic-state'
import { ROOM_KIT } from '@/components/room-kit/room-kit.messages'
import { createMeasure } from '@/components/room-kit/room-measure'
import { ResultCard } from '@/components/room-kit/RoomHeader'
import { createRoomShell, RoomShell, ShellBarEnd, ShellBubble, ShellDock, ShellHead, ShellSkip, } from '@/components/room-kit/RoomShell'
import surface from '@/components/room-kit/RoomSurface.module.css'
import type { RoundVoice } from '@/components/room-kit/round-voice'
import { headOf, trailPath, trailY } from '@/components/room-kit/voice-trail'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { createReactiveMatch } from '@/lib/use-viewport'
import type { DemoCueId, DemoTarget } from './demo/demo-cues'
import { aimHomeNoteTip } from './demo/tip-targets'
import { useHomeNoteDemo } from './demo/useHomeNoteDemo'
import { bandHalfHeight, LANDSCAPE_PLATE_MEDIA, layoutHarbour, } from './harbour-layout'
import { HarbourScene } from './HarbourScene'
import { HOME_NOTE } from './home-note.messages'
import type { HomeNoteController } from './home-note-controller-contract'
import type { HomeNotePhase } from './home-note-machine'
import { isLastRound } from './home-note-machine'
import type { HomeNoteSummary } from './home-note-run'
import { detailLine } from './home-note-run'
import { ChordLamps, KeyLamps } from './HomeNoteLamps'
import { HomeNoteLevel } from './HomeNoteLevel'
import styles from './HomeNoteRoom.module.css'
import { useHomeNoteController } from './useHomeNoteController'

export interface HomeNoteRoomProps {
  /** Leave the room (Done). */
  onDone: () => void
  /** Merc's voice: his sampled one on the phone (HomeNoteScreen). */
  voice?: RoundVoice
  /** What that voice needs loaded before the demo sings (his sampled set). */
  voiceReady?: () => Promise<unknown>
  /** The run, when it is not the room's own (a test's). Read once. */
  controller?: HomeNoteController
  /** No animation at all (the fixtures). */
  still?: boolean
}

/** A stage before its first measure: a phone's size, so nothing is zero. */
const FALLBACK_SIZE = { width: 390, height: 760 }

/**
 * The mic for each phase: ready, waiting, the singer's turn, or done. The
 * demo's takes never open it: they wait.
 */
export function homeMicState(phase: HomeNotePhase, demo = false): MicState {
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
function micName(phase: HomeNotePhase, last: boolean, demo: boolean): string {
  if (demo) return HOME_NOTE.start
  switch (phase) {
    case 'starting':
      return ROOM_KIT.micOpening
    case 'band':
      return HOME_NOTE.listenBand
    case 'landed':
    case 'missed':
      return last ? ROOM_KIT.micResult : HOME_NOTE.nextKey
    default:
      return labelFor(homeMicState(phase), HOME_NOTE.start)
  }
}

export function HomeNoteRoom(props: HomeNoteRoomProps): JSX.Element {
  // The run and Merc's voice are the room's from the start: read once.
  // eslint-disable-next-line solid/reactivity -- read once, as documented
  const given = props.controller
  // eslint-disable-next-line solid/reactivity -- read once, as documented
  const voice = { voice: props.voice, ready: props.voiceReady }
  const room = given ?? useHomeNoteController(voice)
  const demo = given === undefined ? useHomeNoteDemo(room) : null
  const shell = createRoomShell<DemoCueId, DemoTarget>({
    ids: 'home-note',
    styles,
    run: room,
    demo,
  })
  const phase = (): HomeNotePhase => room.state().phase

  let stageEl: HTMLDivElement | undefined
  const size = createMeasure(
    () => stageEl,
    (el) => ({ width: el.clientWidth, height: el.clientHeight }),
  )
  // The plate the picture shows, asked as the picture asks it: the screen's
  // orientation, which the room's own box need not share.
  const landscape = createReactiveMatch(LANDSCAPE_PLATE_MEDIA)
  const layout = createMemo(() => {
    const measured = size()
    const { width, height } =
      measured === undefined || measured === null || measured.width === 0
        ? FALLBACK_SIZE
        : measured
    return layoutHarbour(width, height, MERC_FEET, landscape())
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

  /** What a screen reader hears, from the one polite region. */
  const said = (): string => {
    // The demo speaks for itself (its layer's region).
    if (shell.busy() || room.script.active()) return ''
    const round = room.round()
    switch (phase()) {
      case 'band':
        return round === null
          ? ''
          : HOME_NOTE.bandSaid(room.state().rounds.length, {
              index: round.index + 1,
            })
      case 'sing':
        return HOME_NOTE.singSaid
      case 'result': {
        const summary = room.summary()
        if (summary === null) return room.line()
        const detail = detailLine(summary)
        return [
          HOME_NOTE.foundLine(summary.rounds, { found: summary.found }),
          ...(detail === null ? [] : [detail]),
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
      testId="home-note-room"
      said={said()}
      aim={(tip, layer) => aimHomeNoteTip(tip.target, layer)}
    >
      <div ref={stageEl} class={styles.stage}>
        <HarbourScene
          layout={layout()}
          bandHalf={bandHalfHeight(room.rules().tolCents, layout())}
          beat={room.beat()}
          turn={phase() === 'sing'}
          lit={lit()}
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
            sparkles="right"
            testId="home-note-merc"
          />
        </div>
      </div>

      <ShellHead
        shell={shell}
        summary={room.summary}
        chip={room.chip()}
        belowChip={
          <Show when={phase() === 'band'}>
            <ChordLamps
              chords={room.rules().intro}
              begun={room.beat()}
              over={room.chordsOver()}
            />
          </Show>
        }
      >
        {(summary) => (
          <HomeResult summary={summary()} level={room.resultLevel()}>
            <KeyLamps
              outcomes={room.state().outcomes}
              playing={room.replaying()}
              onPlay={(index) => room.replayKey(index)}
            />
          </HomeResult>
        )}
      </ShellHead>

      <ShellBubble
        shell={shell}
        show={bubbleShows()}
        line={room.line()}
        bottom={bubbleBottom()}
      />

      <ShellBarEnd
        shell={shell}
        showLevel={
          !room.script.active() &&
          (phase() === 'intro' || phase() === 'result' || phase() === 'blocked')
        }
        level={<HomeNoteLevel />}
      />
      <ShellSkip shell={shell} />

      <ShellDock
        shell={shell}
        onDone={() => props.onDone()}
        mic={homeMicState(phase(), room.script.active())}
        micLabel={micName(
          phase(),
          isLastRound(room.state()),
          room.script.active(),
        )}
        still={props.still}
        overMic={
          <Show when={room.canHearAgain()}>
            <button
              type="button"
              class={styles.hear}
              onClick={() => room.hearAgain()}
              data-testid="home-note-hear-again"
            >
              <Volume2 />
              <span>{HOME_NOTE.hearAgain}</span>
            </button>
          </Show>
        }
      />
    </RoomShell>
  )
}

interface HomeResultProps {
  summary: HomeNoteSummary
  level: string
  /** The run's keys, as lamps, under the numbers. */
  children: JSX.Element
}

/** The result: keys found, how quickly, at which level, and each key. */
function HomeResult(props: HomeResultProps): JSX.Element {
  return (
    <div class={styles.resultHead}>
      <ResultCard
        value={HOME_NOTE.foundOf(props.summary.rounds, {
          found: props.summary.found,
        })}
        detail={detailLine(props.summary)}
        testId="home-note-result"
        detailTestId="home-note-detail"
      />
      <Show when={props.level !== ''}>
        <p class={styles.levelNote} data-testid="home-note-result-level">
          {withSlots(HOME_NOTE.foundAt(slots('level')), {
            level: () => props.level,
          })}
        </p>
      </Show>
      {props.children}
    </div>
  )
}
