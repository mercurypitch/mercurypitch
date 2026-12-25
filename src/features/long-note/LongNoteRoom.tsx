// ============================================================
// LongNoteRoom — hold one note while the lantern fills with light
// ============================================================
//
// The premium Long note (design: premium-exercises/LONG-NOTE-DESIGN.md,
// storyboard 01-long-note). Three screens in one room:
//
//   intro    the empty lantern, the target line through it, Merc beside it
//            breathing in, the note to hold and one big microphone button
//   hold     the voice line flowing along the target, the light rising,
//            Merc floating on it inside the glass, a big timer and one chip;
//            at the goal (half full) he steps out to cheer, and steady
//            singing fills the top (a less steady voice, part of it)
//   result   the lantern as full as the take filled it, the seconds and the
//            steadiness, Merc out of the glass, Again and Done
//
// "How it works" (demo/) plays over the same room: Merc sings two takes
// through it while tooltips explain them. A first visit opens on it, and
// the "?" in the bar plays it again at the start or a result. The level
// beside it (LongNoteLevel.tsx) sets how much room the note has and how
// steady the top asks the voice to be. Both sit in the bar's right side
// (RoomBar.tsx).
//
// The page around the stage is the room kit's shell (RoomShell.tsx): the
// root, the mic and the result's buttons under the stage, the level and
// "?" in the bar, the demo's Skip, the live region and the demo's layer
// (src/components/demo-kit/). This room brings its world (the lantern,
// Merc in it, the line), its words, its stylesheet and its test ids, and
// what only it has: the head over the stage (the timer while the note is
// held, the result, Merc's line), the note picker over the mic and "Pick
// another note" beside Again and Done.
//
// In the Warm-up (`routine`, room-kit routine-stop.ts) the head shows the
// stop's chip before the take, the note picker stays, and the shell holds
// the result (without "Pick another note") until Merc's hop beside the
// lantern has landed.
//
// Merc's canvas sits BETWEEN the lantern's two layers (Lantern.tsx), so in
// the glass he is behind its highlights and frame, and his feet are in the
// liquid. The target line and the voice are drawn on both sides of him
// (VoiceTrace.tsx): in the glass behind him, over the frame and the room in
// front. Everything is placed from one measurement of the stage
// (`layoutStage`), in the lantern's own view-box units.

import type { JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, Match, on, onCleanup, onMount, Show, Switch, untrack, } from 'solid-js'
import { Minus, Plus, Volume2 } from '@/components/icons'
import { MERC_FEET, MercView } from '@/components/room-kit/MercView'
import type { MicState } from '@/components/room-kit/mic-state'
import { micLabel as labelFor } from '@/components/room-kit/mic-state'
import { ROOM_KIT } from '@/components/room-kit/room-kit.messages'
import { createMeasure } from '@/components/room-kit/room-measure'
import { ResultCard, RoomBubble, RoomChip, RoomHeader, RoomTimer, } from '@/components/room-kit/RoomHeader'
import { createRoomShell, RoomShell, ShellBarEnd, ShellDock, ShellSkip, } from '@/components/room-kit/RoomShell'
import surface from '@/components/room-kit/RoomSurface.module.css'
import type { RoutineStop } from '@/components/room-kit/routine-stop'
import { routineRun } from '@/components/room-kit/routine-stop'
import { UnlockChip } from '@/components/room-kit/UnlockChip'
import { EXERCISE_LONG_NOTE_LANTERN } from '@/lib/domain/exercise-contracts'
import { formatFixed } from '@/lib/i18n/format'
import { DEMO_COPY } from './demo/demo-cues'
import { aimLongNoteTip } from './demo/tip-targets'
import type { LongNoteDemo } from './demo/useLongNoteDemo'
import { useLongNoteDemo } from './demo/useLongNoteDemo'
import { LanternBack, LanternFront } from './Lantern'
import { CHIMNEY_BOTTOM, LANTERN_VIEW_H, LANTERN_VIEW_W, surfaceY, TARGET_LINE_Y, } from './lantern-geometry'
import { LONG_NOTE } from './long-note.messages'
import { formatHoldSeconds } from './long-note-entry'
import { longNoteMicState } from './long-note-machine'
import { LongNoteLevel } from './LongNoteLevel'
import styles from './LongNoteRoom.module.css'
import { BESIDE_X, createLayoutGlide, GLIDE_MS, layoutStage, MERC_UNITS, } from './stage-layout'
import type { LongNoteController } from './useLongNoteController'
import { useLongNoteController } from './useLongNoteController'
import { TRACE_PX_PER_CENT, VoiceTrace } from './VoiceTrace'

export interface LongNoteRoomProps {
  /** Leave the room (Done). */
  onDone: () => void
  /**
   * The run, when it is not the room's own: the dev fixtures' pinned
   * frames (fixture/LongNoteFixture.tsx). Read once. A room on another's
   * run has no demo.
   */
  controller?: LongNoteController
  /** No animation at all (the fixtures). */
  still?: boolean
  /** Every picture the room shows has decoded (the fixtures wait for it). */
  onSettled?: () => void
  /**
   * A stop of the Warm-up (room-kit routine-stop.ts): the room in warm-up
   * mode, opening on the stop's note when it has no note of its own, and
   * its demo never starting by itself. Read once.
   */
  routine?: RoutineStop
}

/** Every image under `root` decoded (a failure counts: it will not get better). */
async function imagesDecoded(root: HTMLElement): Promise<void> {
  await Promise.all(
    [...root.querySelectorAll('img')].map((img) =>
      typeof img.decode === 'function'
        ? img.decode().catch(() => undefined)
        : Promise.resolve(),
    ),
  )
}

// ── Where things go, in lantern view-box units ─────────────────

/** How small he gets to float inside the glass. */
const MERC_INSIDE_SCALE = 0.7
/** The ground under the lantern's foot, where he stands beside it. */
const GROUND_Y = 370
/**
 * How far his feet sink into the liquid: he stands on its surface, the
 * bottoms of his feet 5 units under its middle line as in storyboard 2,
 * and the front lip passes under them.
 */
const FLOAT_SINK = 3
/** Where he stands while the liquid is too shallow to float him. */
const BOWL_FLOOR = CHIMNEY_BOTTOM - 4
/**
 * Where the voice's newest point lands: past the glass, where storyboard
 * 2's ribbon ends, short of the note's name.
 */
const TRACE_HEAD_X = 240

export function LongNoteRoom(props: LongNoteRoomProps): JSX.Element {
  // eslint-disable-next-line solid/reactivity -- read once, as documented
  const own = props.controller === undefined
  // eslint-disable-next-line solid/reactivity -- read once, as documented
  const stop = props.routine
  // eslint-disable-next-line solid/reactivity -- read once, as documented
  const room = props.controller ?? useLongNoteController(routineRun(stop))
  const demo: LongNoteDemo | null = own
    ? useLongNoteDemo(room, { autoPlay: stop === undefined })
    : null
  const shell = createRoomShell({
    ids: 'long-note',
    styles,
    run: room,
    demo,
    routine:
      stop === undefined
        ? null
        : {
            stop,
            // Merc's hop out of the glass to beside it has landed.
            settleMs: GLIDE_MS,
            result: () => {
              const summary = room.summary()
              return summary === null
                ? null
                : {
                    id: EXERCISE_LONG_NOTE_LANTERN,
                    line: formatHoldSeconds(summary.inBandSeconds),
                    settledNote: room.settledNote(),
                  }
            },
          },
  })
  let rootEl: HTMLDivElement | undefined
  let stageEl: HTMLDivElement | undefined
  const stageSize = createMeasure(
    () => stageEl,
    (el) => ({ width: el.clientWidth, height: el.clientHeight }),
  )
  // Centred while Merc floats in the glass, moved over for him beside it;
  // gliding between the two. `settled` is where a glide is going.
  const settled = createMemo(() => {
    const { width, height } = stageSize() ?? { width: 0, height: 0 }
    return layoutStage(width, height, room.mercPlace() === 'beside' ? 1 : 0)
  })
  const layout = createLayoutGlide(() => settled())

  onMount(() => {
    if (props.onSettled !== undefined && rootEl !== undefined) {
      // The lantern's plates are in the room from its first frame.
      void imagesDecoded(rootEl).then(props.onSettled)
    }
  })

  const phase = shell.phase

  // A change of place eases across for the length of his hop; the rest of
  // the time his canvas follows the liquid frame by frame, with no easing to
  // lag behind it.
  const [hopping, setHopping] = createSignal(false)
  let hopTimer: ReturnType<typeof setTimeout> | undefined
  const hop = (): void => {
    setHopping(true)
    clearTimeout(hopTimer)
    hopTimer = setTimeout(() => setHopping(false), 700)
  }
  createEffect(on(room.mercPlace, hop, { defer: true }))
  // A stage that moves mid-hop gives him a new end to aim at: the hop runs
  // its full length again from there, so his ease and the glide both land
  // before he takes the new size.
  createEffect(
    on(
      settled,
      () => {
        if (untrack(hopping)) hop()
      },
      { defer: true },
    ),
  )
  onCleanup(() => clearTimeout(hopTimer))

  // The canvas's size, in px per view unit: where a glide ends, but held
  // while he hops. The hop eases his transform in CSS (.mercHop) and a new
  // width and height would land at once: on the hop's first frame the old
  // transform sat on the new box, and he shrank and jumped against the hop
  // (review B2 of PR 973, N1). The hop outlasts the glide, so the size
  // still changes once a move, as the hop ends.
  const [boxK, setBoxK] = createSignal(untrack(() => settled().k))
  createEffect(() => {
    const end = settled().k
    if (!hopping()) setBoxK(end)
  })

  // Merc's canvas: one size, moved and scaled. The transform's origin is his
  // feet, so the same point lands on the ground or on the liquid. The glide
  // itself is in the scale, so the renderer sizes its canvas, and rebuilds
  // its render targets, once a move rather than on each of its frames.
  // While he hops he aims straight at where the glide ends. The hop's CSS
  // ease starts again from where it is at each new transform, so an aim
  // that moved with every glide frame left the ease trailing the glide, and
  // the new size cut the rest short in one frame as the hop ended.
  const mercBox = createMemo(() => {
    const { k } = hopping() ? settled() : layout()
    const end = boxK()
    const size = MERC_UNITS * end
    const inside = room.mercPlace() === 'inside'
    const feetX = inside ? LANTERN_VIEW_W / 2 : BESIDE_X
    const feetY = inside
      ? Math.min(BOWL_FLOOR, surfaceY(room.lanternLevel()) + FLOAT_SINK)
      : GROUND_Y
    return {
      size,
      left: feetX * k - size / 2,
      top: feetY * k - size * MERC_FEET,
      scale: (inside ? MERC_INSIDE_SCALE : 1) * (k / end),
    }
  })

  const lineY = (): number => {
    const { k, top } = layout()
    return top + TARGET_LINE_Y * k
  }
  const anchorX = (): number => {
    const { k, left } = layout()
    return left + TRACE_HEAD_X * k
  }
  /** The tolerance band's half-height either side of the line, px. */
  const band = (): number => room.toleranceCents() * TRACE_PX_PER_CENT
  const tracing = (): boolean => phase() === 'listen' || phase() === 'hold'
  /** The result shows the full lantern, as storyboard 3 does: no line. */
  const lineClass = (base: string): string =>
    phase() === 'result' ? `${base} ${styles.lineAway}` : base

  /** Why the note will not play now, and when it will. */
  const hearLater = (): string =>
    room.script.active()
      ? LONG_NOTE.hearAfterDemo({ note: room.noteName() })
      : LONG_NOTE.hearAfterTake({ note: room.noteName() })
  /** The picker's own Hear button is on screen. */
  const pickerHears = (): boolean =>
    phase() === 'intro' && !room.script.active()

  /**
   * What a screen reader hears, from one polite region that is there from
   * the start: the chip while the voice is held, the result and Merc's line
   * after it, his line otherwise. The demo speaks for itself (its layer's
   * region), so the room keeps quiet while it runs.
   */
  const said = (): string => {
    if (shell.busy() || room.script.active()) return ''
    if (phase() === 'hold') return room.chip() ?? ''
    const summary = phase() === 'result' ? room.summary() : null
    if (summary === null) return room.line()
    // Floored to the tenth, as the card prints them (formatHoldSeconds).
    const held = Math.floor(summary.inBandSeconds * 10) / 10
    const parts = [LONG_NOTE.secondsSaid(held, { n: formatFixed(held, 1) })]
    if (summary.steadiness !== null) {
      const steadiness = Math.round(summary.steadiness)
      parts.push(LONG_NOTE.steadinessSaid({ steadiness }))
    }
    return [...parts, room.line()].join(' ')
  }

  /**
   * The result's line under the seconds. None without a steadiness, and
   * none at 0 or NaN, which the card has always hidden.
   */
  const steadinessLine = (steadiness: number | null): string | null =>
    steadiness === null || steadiness === 0 || Number.isNaN(steadiness)
      ? null
      : LONG_NOTE.steadiness({ steadiness: Math.round(steadiness) })

  /** The mic: ready, waiting through the note, or hearing the hold. */
  const micState = (): MicState =>
    longNoteMicState(room.state().phase, room.script.active())

  /** What the mic says at rest: a tap starts a take. */
  const startLabel = (): string =>
    room.noteName() === ''
      ? LONG_NOTE.startAny
      : LONG_NOTE.startHold({ note: room.noteName() })

  const micLabel = (): string => {
    if (room.script.active()) return startLabel()
    if (phase() === 'starting') return ROOM_KIT.micOpening
    if (phase() === 'hold') return LONG_NOTE.holdListening
    return labelFor(micState(), startLabel())
  }

  return (
    <RoomShell
      shell={shell}
      ref={(el) => (rootEl = el)}
      class={`${styles.room} ${surface.surface} mp-dark-stage`}
      classList={{ [styles.still]: props.still === true }}
      testId="long-note-room"
      said={said()}
      aim={(tip, layer) =>
        aimLongNoteTip(tip.target, layer, room.lanternLevel())
      }
    >
      <RoomHeader inert={shell.busy()}>
        <Switch>
          <Match when={phase() === 'hold'}>
            <RoomTimer testId="long-note-timer">
              {formatHoldSeconds(room.hold().inBandSeconds)}
              <Show when={demo?.fast() === true}>
                <span
                  class={styles.fast}
                  aria-hidden="true"
                  data-testid="long-note-demo-fast"
                >
                  {DEMO_COPY.fast}
                </span>
              </Show>
            </RoomTimer>
            <RoomChip
              text={shell.take() !== null ? null : room.chip()}
              testId="long-note-chip"
            />
          </Match>
          <Match when={phase() === 'result' ? room.summary() : null}>
            {(summary) => (
              <ResultCard
                value={formatHoldSeconds(summary().inBandSeconds)}
                detail={steadinessLine(summary().steadiness)}
                testId="long-note-result"
                detailTestId="long-note-steadiness"
              />
            )}
          </Match>
          <Match when={shell.take() === null ? shell.routineChip() : null}>
            {(chip) => <RoomChip text={chip()} testId="long-note-chip" />}
          </Match>
        </Switch>
        {/* In the Warm-up the routine claims the badges, and its path says
            them (warm-up-store.ts): no chip under the held result. */}
        {stop === undefined ? (
          <UnlockChip
            atResult={phase() === 'result' && !shell.busy()}
            testId="long-note-unlock"
          />
        ) : null}
        <Show
          when={
            room.line() !== '' && phase() !== 'hold' && shell.take() === null
          }
        >
          <RoomBubble testId="long-note-line">{room.line()}</RoomBubble>
        </Show>
      </RoomHeader>

      <div ref={stageEl} class={styles.stage} data-testid="long-note-stage">
        <div
          class={lineClass(styles.band)}
          style={{ top: `${lineY() - band()}px`, height: `${2 * band()}px` }}
          data-testid="long-note-band"
        />
        <Show when={room.noteName() !== ''}>
          {/* The line's note, which plays on a tap. While the take listens
              it cannot, and says so. In the intro the picker's Hear is the
              same control, so a screen reader is offered that one. */}
          <button
            type="button"
            class={styles.noteTag}
            style={{ top: `${lineY()}px` }}
            onClick={() => room.hearNote()}
            disabled={!room.canHear()}
            title={room.canHear() ? undefined : hearLater()}
            aria-label={LONG_NOTE.hear({ note: room.noteName() })}
            aria-hidden={pickerHears() ? 'true' : undefined}
            tabIndex={pickerHears() ? -1 : undefined}
            data-testid="long-note-note"
          >
            {room.noteName()}
          </button>
        </Show>
        <div
          class={styles.lantern}
          data-testid="long-note-lantern"
          style={{
            left: `${layout().left}px`,
            top: `${layout().top}px`,
            width: `${LANTERN_VIEW_W * layout().k}px`,
            height: `${LANTERN_VIEW_H * layout().k}px`,
          }}
        >
          <LanternBack
            level={room.lanternLevel}
            glow={room.lanternGlow}
            shine={room.shine}
            paused={props.still}
          />
          {/* In the glass the line and the voice pass behind Merc. */}
          <VoiceTrace
            class={lineClass(styles.trace)}
            style={{
              left: `${-layout().left}px`,
              top: `${-layout().top}px`,
              width: `${layout().width}px`,
              height: `${layout().height}px`,
            }}
            testId="long-note-trace-inner"
            region="inside"
            trace={room.trace}
            now={room.now}
            lineY={lineY}
            anchorX={anchorX}
            lantern={layout}
            active={tracing}
            muted={() => phase() === 'result'}
            still={props.still}
          />
          {/* He celebrates beside the lantern: his stars go on his far side. */}
          <MercView
            class={hopping() ? `${styles.merc} ${styles.mercHop}` : styles.merc}
            state={room.mercState}
            voice={room.mercVoice}
            sparkles="right"
            testId="long-note-merc"
            style={{
              width: `${mercBox().size}px`,
              height: `${mercBox().size}px`,
              transform: `translate(${mercBox().left}px, ${mercBox().top}px) scale(${mercBox().scale})`,
              'transform-origin': `50% ${MERC_FEET * 100}%`,
            }}
          />
          <LanternFront
            level={room.lanternLevel}
            glow={room.lanternGlow}
            shine={room.shine}
            // Reduced motion: the demo shows the full lantern unsparkled.
            still={() => demo?.still === true && room.script.active()}
            paused={props.still}
          />
        </div>
        {/* Out of the glass they cross the lantern's frame in front. */}
        <VoiceTrace
          class={lineClass(styles.trace)}
          region="outside"
          trace={room.trace}
          now={room.now}
          lineY={lineY}
          anchorX={anchorX}
          lantern={layout}
          active={tracing}
          muted={() => phase() === 'result'}
          still={props.still}
        />
        <ShellSkip shell={shell} />
      </div>

      <ShellBarEnd
        shell={shell}
        showLevel={demo?.canAsk() === true}
        level={<LongNoteLevel />}
      />

      <ShellDock
        shell={shell}
        onAgain={() => room.again()}
        onDone={() => props.onDone()}
        mic={micState()}
        micLabel={micLabel()}
        onMic={() => {
          if (phase() === 'listen' || phase() === 'hold') room.stop()
          else room.start()
        }}
        still={props.still}
        besideResult={
          <button
            type="button"
            class={styles.textButton}
            onClick={() => room.changeNote()}
          >
            {LONG_NOTE.pickAnother}
          </button>
        }
        overMic={
          // The picker keeps its place once the take starts, so the mic
          // button stays under the finger that pressed it. The demo's take
          // pill stands in it while the demo sings.
          <div
            class={styles.picker}
            classList={{
              [styles.pickerAway]: phase() !== 'intro',
              [styles.pickerOut]: room.script.active(),
            }}
            role="group"
            aria-label={LONG_NOTE.noteToHold}
            aria-hidden={phase() !== 'intro'}
            data-testid="long-note-picker"
          >
            <button
              type="button"
              class={styles.step}
              onClick={() => room.nudge(-1)}
              disabled={phase() !== 'intro'}
              aria-label={LONG_NOTE.noteLower}
              data-testid="long-note-lower"
            >
              <Minus size={18} />
            </button>
            <Show
              when={room.noteName() !== ''}
              fallback={
                <span
                  class={`${styles.hear} ${styles.anyNote}`}
                  data-testid="long-note-any"
                >
                  {LONG_NOTE.anyEasy}
                </span>
              }
            >
              <button
                type="button"
                class={styles.hear}
                onClick={() => room.hearNote()}
                disabled={phase() !== 'intro'}
                aria-label={LONG_NOTE.hear({ note: room.noteName() })}
              >
                <Volume2 />
                <span>{room.noteName()}</span>
              </button>
            </Show>
            <button
              type="button"
              class={styles.step}
              onClick={() => room.nudge(1)}
              disabled={phase() !== 'intro'}
              aria-label={LONG_NOTE.noteHigher}
              data-testid="long-note-higher"
            >
              <Plus size={18} />
            </button>
          </div>
        }
      />
    </RoomShell>
  )
}
