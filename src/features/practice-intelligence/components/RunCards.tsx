// ============================================================
// The cards a run ends with: its result, and a whole session's
// ============================================================
//
// The website's alone. A setting turns the result's card on, and it comes to
// a phone with the account; the Sing room says how a take went in a sheet of
// its own. App decides when a card is up (features/practice/result-card.ts).

import type { JSX } from 'solid-js'
import { createMemo, For, Show } from 'solid-js'
import styles from '@/components/App.module.css'
import { SparklineChart } from '@/features/practice-intelligence/components/SparklineChart'
import { computeImprovementRate, computePracticeStats, getRecentScores, } from '@/features/practice-intelligence/trends-computer'
import { generateWeaknessReport } from '@/features/practice-intelligence/weakness-analyzer'
import { centSign, formatFixed, formatHundredths, formatPlain, } from '@/lib/i18n/format'
import { getSessionHistory } from '@/stores/practice-session-store'
import type { NoteResult, PracticeResult } from '@/types'
import { RUN_CARDS } from './run-cards.messages'

/** The card's frame: a click beside it, or on its cross, closes it. */
function Card(props: {
  id: string
  onClose: () => void
  children: JSX.Element
}): JSX.Element {
  return (
    <div class={styles.overlay} onClick={() => props.onClose()}>
      <div
        id={props.id}
        onClick={(e) => {
          e.stopPropagation()
        }}
      >
        <button class={styles.overlayClose} onClick={() => props.onClose()}>
          &times;
        </button>
        {props.children}
      </div>
    </div>
  )
}

/** An icon of the result's two buttons. */
function ButtonIcon(props: { children: JSX.Element }): JSX.Element {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      {props.children}
    </svg>
  )
}

/** How each rating is counted on the card, best first. */
const RATINGS = [
  { rating: 'perfect', class: styles.scoreStatPerfect },
  { rating: 'excellent', class: styles.scoreStatExcellent },
  { rating: 'good', class: styles.scoreStatGood },
  { rating: 'okay', class: styles.scoreStatOkay },
  { rating: 'off', class: styles.scoreStatOff },
] as const

/** Each grade a run can get, with the class that colours it. */
const GRADE_CLASS = {
  perfect: 'grade-perfect',
  excellent: 'grade-excellent',
  good: 'grade-good',
  okay: 'grade-okay',
  needsWork: 'grade-needs-work',
} as const

function gradeOf(score: number): keyof typeof GRADE_CLASS {
  if (score >= 90) return 'perfect'
  if (score >= 80) return 'excellent'
  if (score >= 65) return 'good'
  if (score >= 50) return 'okay'
  return 'needsWork'
}

/** How far off a note was: "32.5¢". */
const inCents = (figure: string): string => `${figure}${centSign()}`

/** How the score moves from week to week. */
function paceOf(improvement: number): string {
  return RUN_CARDS.perWeek({
    arrow: improvement > 0 ? '↑' : improvement < 0 ? '↓' : '→',
    points: formatFixed(Math.abs(improvement), 1),
  })
}

/** The last weeks under the bars: the line, the pace, the weak notes. */
function Trend(): JSX.Element {
  const scores = createMemo(() => getRecentScores(20))
  const stats = createMemo(() => computePracticeStats())
  const improvement = createMemo(() => computeImprovementRate())
  const weakest = createMemo(() =>
    generateWeaknessReport().weakPitches.slice(0, 3),
  )
  return (
    <Show when={scores().length > 0}>
      <div class={styles.trendSection}>
        <div class={styles.trendSparkline}>
          <SparklineChart data={scores()} width={180} height={36} />
        </div>
        <div class={styles.trendStats}>
          <span>
            {RUN_CARDS.thisWeek(stats().sessionsThisWeek, {
              percent: formatHundredths(stats().overallAvg),
            })}
          </span>
          <Show when={improvement() !== null}>
            <span
              classList={{
                [styles.trendUp]: improvement()! > 0,
                [styles.trendDown]: improvement()! < 0,
              }}
            >
              {paceOf(improvement()!)}
            </span>
          </Show>
        </div>
        <Show when={weakest().length > 0}>
          <div class={styles.weakNoteRow}>
            <For each={weakest()}>
              {(p) => (
                <span
                  class={styles.weakNoteBadge}
                  title={RUN_CARDS.deviation({
                    cents: inCents(formatPlain(p.avgDeviation)),
                  })}
                >
                  {p.noteName} {inCents(formatPlain(p.avgDeviation))}
                </span>
              )}
            </For>
          </div>
        </Show>
      </div>
    </Show>
  )
}

export interface RunResultCardProps {
  result: PracticeResult
  notes: readonly NoteResult[]
  onClose: () => void
  /** The same run once more. The card is closed already. */
  onAgain: () => void
}

/** The result of a run on the Sing page. */
export function RunResultCard(props: RunResultCardProps): JSX.Element {
  const grade = (): keyof typeof GRADE_CLASS => gradeOf(props.result.score)
  const count = (rating: NoteResult['rating']): number =>
    props.notes.filter((note) => note.rating === rating).length
  return (
    <Card id="score-card" onClose={() => props.onClose()}>
      <h2 id="score-title">{RUN_CARDS.runComplete}</h2>
      <div id="score-grade" class={GRADE_CLASS[grade()]}>
        {RUN_CARDS.grade(grade())}
      </div>
      <div id="score-pct">{formatHundredths(props.result.score)}</div>
      <div id="score-detail">
        {RUN_CARDS.notes(props.result.noteCount, {
          cents: inCents(formatFixed(props.result.avgCents, 1)),
        })}
      </div>
      <div id="score-stats">
        <For each={RATINGS}>
          {(stat) => (
            <div class={stat.class}>
              <div class={styles.scoreStatValue}>{count(stat.rating)}</div>
              <div class={styles.scoreStatLabel}>
                {RUN_CARDS.rating(stat.rating)}
              </div>
            </div>
          )}
        </For>
      </div>
      <div id="score-actions">
        <button
          class={[styles.overlayBtn, 'primary'].join(' ')}
          onClick={() => {
            props.onClose()
            props.onAgain()
          }}
          aria-label={RUN_CARDS.againName}
          title={RUN_CARDS.againName}
        >
          <ButtonIcon>
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </ButtonIcon>{' '}
          {RUN_CARDS.again}
        </button>
        <button
          class={styles.overlayBtn}
          onClick={() => props.onClose()}
          aria-label={RUN_CARDS.close}
          title={RUN_CARDS.close}
        >
          <ButtonIcon>
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </ButtonIcon>{' '}
          {RUN_CARDS.close}
        </button>
      </div>

      <Show when={getSessionHistory().length > 0}>
        <div id="score-history">
          <h3 class={styles.historyTitle}>{RUN_CARDS.recent}</h3>
          <div class={styles.historyChart}>
            <For each={getSessionHistory().slice(0, 10)}>
              {(session) => (
                <div
                  class={styles.historyBar}
                  style={{ height: `${session.score}%` }}
                  title={RUN_CARDS.score({
                    percent: formatHundredths(session.score),
                  })}
                />
              )}
            </For>
          </div>
          <Trend />
        </div>
      </Show>
    </Card>
  )
}

export interface SessionSummaryCardProps {
  /** The session's name, its score of a hundred, how many steps it had. */
  summary: { name: string; score: number; items: number }
  onClose: () => void
  /** Opens the list a new session is picked from. The card is closed. */
  onNew: () => void
}

/** The summary of a whole practice session. */
export function SessionSummaryCard(
  props: SessionSummaryCardProps,
): JSX.Element {
  return (
    <Card id="session-summary-card" onClose={() => props.onClose()}>
      <h2>{RUN_CARDS.sessionComplete}</h2>
      <p id="session-summary-name">{props.summary.name}</p>
      <div id="session-summary-score">
        {formatHundredths(props.summary.score)}
      </div>
      <div id="session-summary-items">
        {RUN_CARDS.items(props.summary.items)}
      </div>
      <div id="score-actions">
        <button
          class={[styles.overlayBtn, 'primary'].join(' ')}
          onClick={() => {
            props.onClose()
            props.onNew()
          }}
        >
          {RUN_CARDS.newSession}
        </button>
        <button class={styles.overlayBtn} onClick={() => props.onClose()}>
          {RUN_CARDS.close}
        </button>
      </div>
    </Card>
  )
}
