import type { Component } from 'solid-js'
import { createMemo, createSignal, For, lazy, Show, Suspense } from 'solid-js'
import type { JSX } from 'solid-js/jsx-runtime'
import { Dynamic } from 'solid-js/web'
import { IconArrowUpDown, IconCadence, IconCircleEmpty, IconCircleFill, IconDiamond, IconDrone, IconExpand, IconFire, IconGame, IconInTime, IconLayers, IconList, IconLock, IconMirror, IconMusic, IconReply, IconSiren, IconSlide, IconStaff, IconStar, IconTarget, IconWave, IconZap, } from '@/components/exercise-icons'
import piStyles from '@/features/practice-intelligence/components/PracticeIntelligence.module.css'
import { WeaknessPanel } from '@/features/practice-intelligence/components/WeaknessPanel'
import { percentSign } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { WEB_ROOMS } from '@/lib/native-build'
import { drillName } from '@/stores/drill-name'
import { exerciseHistory, getExerciseStats, } from '@/stores/exercise-history-store'
import { EXERCISE_TITLES } from '@/stores/exercise-titles.messages'
import { EXERCISE_MENU } from './exercise-menu.messages'
import { EXERCISE_SHELL } from './exercise-shell.messages'
import type { ExerciseConfig, ExerciseType } from './types'
import { EXERCISE_ARPEGGIO_JUMPER, EXERCISE_CADENCE, EXERCISE_CALL_RESPONSE, EXERCISE_CHORD_STACKER, EXERCISE_DRONE_INTONATION, EXERCISE_DYNAMIC_SWELL, EXERCISE_ECHO_STARS, EXERCISE_FIRST_NOTE_STAGE, EXERCISE_HARMONY_LAKE, EXERCISE_HOME_NOTE_LIGHTHOUSE, EXERCISE_INTERVAL_TRAINER, EXERCISE_LEAP_CLIFFS, EXERCISE_LIP_ROLL_BAY, EXERCISE_LONG_NOTE, EXERCISE_LONG_NOTE_LANTERN, EXERCISE_MIRROR_MELODY, EXERCISE_NG_SLIDES_BRIDGE, EXERCISE_NOTE_READING, EXERCISE_PITCH_HOLD, EXERCISE_PITCH_PURSUIT, EXERCISE_ROUTINE_RUNNER, EXERCISE_SCALE_RUNNER, EXERCISE_SIGHT_SINGING, EXERCISE_SING_IN_TIME, EXERCISE_SIREN, EXERCISE_SLIDE, EXERCISE_STACCATO, EXERCISE_VIBRATO, EXERCISE_WARM_UP_PATH, EXERCISE_WARMUP, runStoppedEarly, } from './types'

/**
 * The rooms, at the top of the tab, in the web build alone. Behind the
 * constant and lazy, so a native build carries neither the strip nor the
 * catalogue it reads (web-rooms-fold.test.ts).
 */
const RoomsStrip = WEB_ROOMS ? lazy(() => import('./rooms/RoomsStrip')) : null

interface ExerciseMenuProps {
  onSelect: (type: ExerciseType) => void
  onQuickStart?: (type: ExerciseType, config?: ExerciseConfig) => void
  /** Rendered at the right of the page header. The Zen entry lives here: as
   *  a banner above the header it pushed the page's own title down a row and
   *  read as the first thing on the page, which it is not. */
  headerAction?: JSX.Element
}

/** A drill with a card: one that has a name in exercise-titles.messages.ts. */
type DrillOnMenu = Parameters<typeof EXERCISE_TITLES.title>[0]
/** What a drill is good for, by the id its word has in the messages. */
type DrillTag = Parameters<typeof EXERCISE_MENU.tag>[0]

/** A card. Its name, its line and its tags' words are messages, read by these
 *  ids where the card is drawn. */
interface ExerciseCardDef {
  type: DrillOnMenu
  icon: () => JSX.Element
  tags: readonly DrillTag[]
  available: boolean
}

export type ExerciseDifficulty = 'easy' | 'medium' | 'hard'

// Intrinsic difficulty of each drill (how hard the underlying skill is in
// general) — drives the difficulty badge and the Easy/Medium/Hard filter.
// This is separate from the per-user *adaptive* level that scales scoring.
const EXERCISE_DIFFICULTY: Record<ExerciseType, ExerciseDifficulty> = {
  [EXERCISE_WARMUP]: 'easy',
  [EXERCISE_LONG_NOTE]: 'easy',
  [EXERCISE_LONG_NOTE_LANTERN]: 'easy',
  [EXERCISE_ECHO_STARS]: 'medium',
  [EXERCISE_LIP_ROLL_BAY]: 'easy',
  [EXERCISE_NG_SLIDES_BRIDGE]: 'medium',
  [EXERCISE_HOME_NOTE_LIGHTHOUSE]: 'medium',
  [EXERCISE_FIRST_NOTE_STAGE]: 'medium',
  [EXERCISE_LEAP_CLIFFS]: 'medium',
  [EXERCISE_HARMONY_LAKE]: 'hard',
  [EXERCISE_WARM_UP_PATH]: 'easy',
  [EXERCISE_PITCH_HOLD]: 'easy',
  [EXERCISE_SIREN]: 'easy',
  [EXERCISE_SLIDE]: 'medium',
  [EXERCISE_PITCH_PURSUIT]: 'medium',
  [EXERCISE_MIRROR_MELODY]: 'medium',
  [EXERCISE_INTERVAL_TRAINER]: 'medium',
  [EXERCISE_SCALE_RUNNER]: 'medium',
  [EXERCISE_DRONE_INTONATION]: 'medium',
  [EXERCISE_CALL_RESPONSE]: 'medium',
  [EXERCISE_STACCATO]: 'medium',
  [EXERCISE_ROUTINE_RUNNER]: 'medium',
  [EXERCISE_VIBRATO]: 'hard',
  [EXERCISE_ARPEGGIO_JUMPER]: 'hard',
  [EXERCISE_DYNAMIC_SWELL]: 'hard',
  [EXERCISE_CHORD_STACKER]: 'hard',
  [EXERCISE_SIGHT_SINGING]: 'hard',
  [EXERCISE_NOTE_READING]: 'easy',
  [EXERCISE_CADENCE]: 'medium',
  [EXERCISE_SING_IN_TIME]: 'hard',
}

type DifficultyFilter = 'all' | ExerciseDifficulty
const DIFFICULTY_FILTERS = [
  'all',
  'easy',
  'medium',
  'hard',
] as const satisfies readonly DifficultyFilter[]

/** What a pill of the filter says. */
const filterWord = (id: DifficultyFilter): string =>
  id === 'all' ? EXERCISE_MENU.all : EXERCISE_MENU.difficulty(id)

const CARDS: ExerciseCardDef[] = [
  {
    type: EXERCISE_WARMUP,
    icon: () => <IconFire size={24} />,
    tags: ['warm-up', 'routine'],
    available: true,
  },
  {
    type: EXERCISE_LONG_NOTE,
    icon: () => <IconTarget size={24} />,
    tags: ['stability', 'steady-note'],
    available: true,
  },
  {
    type: EXERCISE_VIBRATO,
    icon: () => <IconWave size={24} />,
    tags: ['vibrato', 'control'],
    available: true,
  },
  {
    type: EXERCISE_SLIDE,
    icon: () => <IconSlide size={24} />,
    tags: ['transitions', 'precision'],
    available: true,
  },
  {
    type: EXERCISE_PITCH_PURSUIT,
    icon: () => <IconGame size={24} />,
    tags: ['game', 'speed'],
    available: true,
  },
  {
    type: EXERCISE_MIRROR_MELODY,
    icon: () => <IconMirror size={24} />,
    tags: ['ear-training'],
    available: true,
  },
  {
    type: EXERCISE_PITCH_HOLD,
    icon: () => <IconLock size={24} />,
    tags: ['precision'],
    available: true,
  },
  {
    type: EXERCISE_INTERVAL_TRAINER,
    icon: () => <IconArrowUpDown size={24} />,
    tags: ['intervals', 'ear-training'],
    available: true,
  },
  {
    type: EXERCISE_SCALE_RUNNER,
    icon: () => <IconArrowUpDown size={24} />,
    tags: ['scales', 'agility'],
    available: true,
  },
  {
    type: EXERCISE_ARPEGGIO_JUMPER,
    icon: () => <IconLayers size={24} />,
    tags: ['arpeggios', 'precision'],
    available: true,
  },
  {
    type: EXERCISE_DRONE_INTONATION,
    icon: () => <IconDrone size={24} />,
    tags: ['intonation', 'harmony'],
    available: true,
  },
  {
    type: EXERCISE_SIREN,
    icon: () => <IconSiren size={24} />,
    tags: ['range', 'flexibility'],
    available: true,
  },
  {
    type: EXERCISE_CALL_RESPONSE,
    icon: () => <IconReply size={24} />,
    tags: ['memory', 'phrasing'],
    available: true,
  },
  {
    type: EXERCISE_DYNAMIC_SWELL,
    icon: () => <IconExpand size={24} />,
    tags: ['dynamics', 'intonation'],
    available: true,
  },
  {
    type: EXERCISE_CHORD_STACKER,
    icon: () => <IconLayers size={24} />,
    tags: ['chords', 'harmony'],
    available: true,
  },
  {
    type: EXERCISE_STACCATO,
    icon: () => <IconZap size={24} />,
    tags: ['attack', 'precision'],
    available: true,
  },
  {
    type: EXERCISE_ROUTINE_RUNNER,
    icon: () => <IconList size={24} />,
    tags: ['warm-up', 'endurance'],
    available: true,
  },
  {
    type: EXERCISE_SIGHT_SINGING,
    icon: () => <IconMusic size={24} />,
    tags: ['reading', 'accuracy'],
    available: true,
  },
  {
    type: EXERCISE_NOTE_READING,
    icon: () => <IconStaff size={24} />,
    tags: ['reading', 'theory'],
    available: true,
  },
  {
    type: EXERCISE_CADENCE,
    icon: () => <IconCadence size={24} />,
    tags: ['ear', 'harmony'],
    available: true,
  },
  {
    type: EXERCISE_SING_IN_TIME,
    icon: () => <IconInTime size={24} />,
    tags: ['reading', 'rhythm'],
    available: true,
  },
]

/** How many drills the library offers: what the onboarding map card counts. */
export const LIBRARY_EXERCISE_COUNT = CARDS.length

/** A drill's name as its card shows it ("Long Note"); none for one off the menu. */
export function exerciseTitle(type: ExerciseType): string | undefined {
  const card = CARDS.find((c) => c.type === type)
  return card === undefined ? undefined : EXERCISE_TITLES.title(card.type)
}

function gradeLabel(score: number): JSX.Element {
  if (score >= 90)
    return (
      <>
        <IconStar size={12} />
        {` ${EXERCISE_MENU.grade('elite')}`}
      </>
    )
  if (score >= 80)
    return (
      <>
        <IconDiamond size={12} />
        {` ${EXERCISE_MENU.grade('great')}`}
      </>
    )
  if (score >= 65)
    return (
      <>
        <IconCircleFill size={12} />
        {` ${EXERCISE_MENU.grade('good')}`}
      </>
    )
  if (score >= 50)
    return (
      <>
        <IconCircleEmpty size={12} />
        {` ${EXERCISE_MENU.grade('novice')}`}
      </>
    )
  return <></>
}

function gradeClass(score: number): string {
  if (score >= 90) return 'exercise-grade-elite'
  if (score >= 80) return 'exercise-grade-great'
  if (score >= 65) return 'exercise-grade-good'
  if (score >= 50) return 'exercise-grade-novice'
  // Below 50 gradeLabel renders nothing, so emit no grade class to match.
  return ''
}

function formatTime(ts: number): string {
  if (!ts) return ''
  const d = new Date(ts)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffMin = Math.floor(diffMs / 60000)
  if (diffMin < 1) return EXERCISE_MENU.justNow
  if (diffMin < 60) return EXERCISE_MENU.minutesAgo(diffMin)
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return EXERCISE_MENU.hoursAgo(diffHr)
  const diffDay = Math.floor(diffHr / 24)
  return EXERCISE_MENU.daysAgo(diffDay)
}

/** Beginner-friendly drills to suggest before any history exists. */
const STARTER_TYPES = [
  EXERCISE_LONG_NOTE,
  EXERCISE_SIREN,
  EXERCISE_MIRROR_MELODY,
  EXERCISE_PITCH_HOLD,
]

const ExerciseMenu: Component<ExerciseMenuProps> = (props) => {
  const recentEntries = createMemo(() => exerciseHistory().slice(0, 5))

  const [diffFilter, setDiffFilter] = createSignal<DifficultyFilter>('all')
  const visibleCards = createMemo(() =>
    diffFilter() === 'all'
      ? CARDS
      : CARDS.filter((c) => EXERCISE_DIFFICULTY[c.type] === diffFilter()),
  )

  // Pick a starter once on mount so the suggestion doesn't shuffle each render.
  const starter =
    CARDS.find(
      (c) =>
        c.type ===
        STARTER_TYPES[Math.floor(Math.random() * STARTER_TYPES.length)],
    ) ?? CARDS[0]

  // Shown when there's nothing to suggest yet (no history, or no weak spots) —
  // so the practice-intel area is never empty. A function so each use gets its
  // own element (the two fallbacks are mutually exclusive, but never share a node).
  const gettingStarted = () => (
    <div class={piStyles.weaknessPanel}>
      <div class={piStyles.weaknessPanelTitleRow}>
        <h3 class={piStyles.weaknessPanelTitle}>{EXERCISE_MENU.getStarted}</h3>
      </div>
      <p class={piStyles.weaknessPanelSubtitle}>
        {withSlots(EXERCISE_MENU.warmUpWith(slots('drill')), {
          drill: () => (
            <button
              class="exercise-start-link"
              onClick={() => props.onQuickStart?.(starter.type)}
            >
              {EXERCISE_TITLES.title(starter.type)}
            </button>
          ),
        })}
      </p>
    </div>
  )

  return (
    <div class="exercises-panel">
      <div class="exercises-header">
        <div class="exercises-header-title">
          <h2>{EXERCISE_MENU.heading}</h2>
          <span>{EXERCISE_MENU.lead}</span>
        </div>
        <Show when={props.headerAction}>{props.headerAction}</Show>
      </div>

      <Show when={RoomsStrip}>
        {(Strip) => (
          <Suspense>
            <Dynamic component={Strip()} onOpen={props.onSelect} />
          </Suspense>
        )}
      </Show>

      {/* A frame and the row of pills in it. On a phone the row scrolls,
          and a scroller cuts off whatever reaches past it, so under a
          finger the row grows to hold the pills' presses while the frame,
          which the Exercises tour spotlights, keeps its size (see
          mobile-polish.css). */}
      <div
        class="exercise-filter"
        role="group"
        aria-label={EXERCISE_MENU.filter}
      >
        <div class="exercise-filter-row">
          <For each={DIFFICULTY_FILTERS}>
            {(id) => (
              <button
                type="button"
                class="exercise-filter-pill"
                classList={{ active: diffFilter() === id }}
                onClick={() => setDiffFilter(id)}
              >
                {filterWord(id)}
              </button>
            )}
          </For>
        </div>
      </div>

      {/* Practice intel: suggestions (or a getting-started nudge), then recent
          sessions — always shows something so the area is never empty. */}
      <Show when={exerciseHistory().length > 0} fallback={gettingStarted()}>
        <WeaknessPanel
          onStartDrill={(type, config) => props.onQuickStart?.(type, config)}
          fallback={gettingStarted()}
        />
      </Show>

      <Show when={recentEntries().length > 0}>
        <div class="exercise-recent">
          <h4 class="exercise-recent-title">{EXERCISE_MENU.recent}</h4>
          <div class="exercise-recent-list">
            <For each={recentEntries()}>
              {(entry) => (
                <div class="exercise-recent-item">
                  <span class="exercise-recent-type">
                    {drillName(entry.type)}
                  </span>
                  {/* A stopped run was not scored: its percentage covers
                      only the rounds it reached. A Manual hold under five
                      sung seconds was not stopped early, only too short. */}
                  <Show
                    when={!runStoppedEarly(entry.metrics)}
                    fallback={
                      <span class="exercise-recent-score is-stopped">
                        {(entry.metrics.tooShort ?? 0) > 0
                          ? EXERCISE_MENU.tooShort
                          : EXERCISE_MENU.stopped}
                      </span>
                    }
                  >
                    <span
                      class="exercise-recent-score"
                      style={{
                        color:
                          entry.score >= 80
                            ? 'var(--exercise-score-high)'
                            : entry.score >= 50
                              ? 'var(--exercise-score-mid)'
                              : 'var(--exercise-score-low)',
                      }}
                    >
                      {entry.score}
                      {percentSign()}
                    </span>
                  </Show>
                  <span class="exercise-recent-time">
                    {formatTime(entry.completedAt)}
                  </span>
                </div>
              )}
            </For>
          </div>
        </div>
      </Show>

      <div class="exercises-grid">
        <For each={visibleCards()}>
          {(card) => {
            const stats = createMemo(() => getExerciseStats(card.type))
            return (
              <div
                class="exercise-card"
                classList={{ 'exercise-card-disabled': !card.available }}
                onClick={() => card.available && props.onSelect(card.type)}
                style={
                  card.available ? {} : { opacity: 0.5, cursor: 'not-allowed' }
                }
              >
                <div class="exercise-card-head">
                  <span class="exercise-card-icon">{card.icon()}</span>
                  <h3>
                    {EXERCISE_TITLES.title(card.type)}
                    <span
                      class={`exercise-card-difficulty diff-${EXERCISE_DIFFICULTY[card.type]}`}
                    >
                      {EXERCISE_MENU.difficulty(EXERCISE_DIFFICULTY[card.type])}
                    </span>
                  </h3>
                </div>
                <p>{EXERCISE_MENU.about(card.type)}</p>
                <div class="exercise-card-tags">
                  <For each={card.tags}>
                    {(tag) => <span>{EXERCISE_MENU.tag(tag)}</span>}
                  </For>
                </div>
                <Show when={stats().totalPlays > 0}>
                  <div class="exercise-card-stats">
                    <span
                      class={`exercise-card-grade ${gradeClass(stats().bestScore)}`}
                    >
                      {gradeLabel(stats().bestScore)}
                    </span>
                    <span class="exercise-card-best">
                      {withSlots(EXERCISE_MENU.best(slots('percent')), {
                        percent: () => (
                          <>
                            {stats().bestScore}
                            {percentSign()}
                          </>
                        ),
                      })}
                    </span>
                    <span class="exercise-card-plays">
                      {withSlots(
                        EXERCISE_MENU.plays(stats().totalPlays, slots('n')),
                        { n: () => stats().totalPlays },
                      )}
                    </span>
                  </div>
                </Show>
                <Show when={card.available}>
                  <button
                    class="exercise-card-start-btn"
                    onClick={(e) => {
                      e.stopPropagation()
                      props.onQuickStart?.(card.type)
                    }}
                  >
                    {EXERCISE_SHELL.start}
                  </button>
                </Show>
              </div>
            )
          }}
        </For>
      </div>
    </div>
  )
}

export default ExerciseMenu
