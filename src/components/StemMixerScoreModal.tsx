// ============================================================
// StemMixerScoreModal — scoring overlay shown after mic playback
// ============================================================
//
// Visual language matches the karaoke playlist summary (gradient card,
// grade colors) and the Voice Mirror result cards (rounded stat pills).

import type { Component, JSX } from 'solid-js'
import type { Accessor } from 'solid-js'
import { createEffect, createUniqueId, onCleanup, Show } from 'solid-js'
import { Portal } from 'solid-js/web'
import { centSign, formatPlain, percentSign } from '@/lib/i18n/format'
import { KARAOKE_SCORE } from '@/lib/karaoke-score.messages'
import { isolateKeys } from '@/lib/keyboard-isolation'
import type { MicScore } from '@/lib/mic-scoring'
import { hasJudgedComparisons } from '@/lib/mic-scoring'
import { useFocusTrap } from '@/lib/use-focus-trap'
import type { KaraokeVoiceCaptureState } from '@/lib/use-karaoke-voice-capture-controller'
import type { NoScore } from '@/lib/whose-voice'
import { Headphones, Mic } from './icons'

interface StemMixerScoreModalProps {
  showScore: Accessor<boolean>
  score: Accessor<MicScore | null>
  /** Why there is no score, for a run that was heard and has none: the card
      opens to say so. */
  noScore?: Accessor<NoScore | null>
  onViewed?: (score: MicScore) => void
  voiceTakeState?: KaraokeVoiceCaptureState
  voiceTakeMessage?: string
  onKeepVoiceTake?: () => void
  onClose: () => void
  /**
   * The card has gone, however it went: Close, Not now, a tap outside,
   * Escape, a new run that cleared it, or its stage leaving while it showed.
   * Once per showing. Karaoke Night's Merc tour waits for it.
   */
  onClosed?: () => void
  /**
   * Drawn over the Zen stage. The stage is a fixed layer portalled to <body>
   * at --z-stage, so an overlay left in the mixer's tree opened invisibly
   * underneath it -- and still took the keyboard focus. Over a stage the
   * overlay goes to <body> as well and covers the viewport at --z-modal.
   */
  overStage?: boolean
  /**
   * Over the stage of the app's Karaoke room. The shell's bar and tab bar lie
   * over that room, and so they lay over the card: on a short phone, and on
   * any phone on its side, they covered its buttons. It stands above them, and
   * under the shell's sheets: a song that ends while the singer picks the next
   * one puts no card between the finger and the list.
   */
  underSheets?: boolean
}

/** The grade, the percentage and what they are made of. */
const Scored: Component<{ score: MicScore }> = (props) => (
  <>
    <div
      class={`sm-mic-grade sm-mic-grade--${props.score.grade.toLowerCase()}`}
    >
      {props.score.grade}
    </div>
    <div class="sm-mic-score-verdict">
      {KARAOKE_SCORE.verdict(props.score.grade)}
    </div>

    <div class="sm-mic-score-accuracy">
      {props.score.accuracyPct}
      <span class="sm-mic-score-accuracy-unit">{percentSign()}</span>
    </div>
    <div class="sm-mic-score-accuracy-label">{KARAOKE_SCORE.accuracy}</div>

    <div class="sm-mic-score-pills">
      <Show when={(props.score.notesTotal ?? 0) > 0}>
        <span class="sm-mic-score-pill">
          <svg
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="currentColor"
            stroke="none"
          >
            <ellipse cx="7" cy="19" rx="4" ry="3" />
            <rect x="10" y="4" width="2.5" height="15" rx="1" />
            <path d="M12.5 4 C14 4, 19 3, 20 8 C21 12, 17 11, 12.5 10 Z" />
          </svg>
          <strong>
            {props.score.notesHit}/{props.score.notesTotal}
          </strong>
          {KARAOKE_SCORE.notesHit}
        </span>
      </Show>
      <span class="sm-mic-score-pill">
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        >
          <path d="M2 14l4-5 4 4 4-8 4 6 4-3" />
        </svg>
        <strong>
          {formatPlain(props.score.matchedNotes)}/
          {formatPlain(props.score.totalNotes)}
        </strong>
        {KARAOKE_SCORE.inTune}
      </span>
      <span class="sm-mic-score-pill">
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        >
          <path d="M12 3v18" />
          <path d="M7 8l5-5 5 5" />
          <path d="M7 16l5 5 5-5" />
        </svg>
        <strong>
          ±{props.score.avgCentsOff}
          {centSign()}
        </strong>
        {KARAOKE_SCORE.deviation}
      </span>
    </div>
  </>
)

/** In the grade's place: what stood between the singer and a score. */
const Unscored: Component<{ why: NoScore | null; id: string }> = (props) => (
  <Show when={props.why}>
    {(why) => (
      <>
        <div class="sm-mic-grade sm-mic-grade--none" aria-hidden="true">
          <Show when={why() === 'song'} fallback={<Mic />}>
            <Headphones />
          </Show>
        </div>
        <div class="sm-mic-score-verdict">{KARAOKE_SCORE.noScore}</div>
        <p id={props.id} class="sm-mic-score-why">
          {KARAOKE_SCORE.noScoreWhy(why())}
        </p>
      </>
    )}
  </Show>
)

export const StemMixerScoreModal: Component<StemMixerScoreModalProps> = (
  props,
) => {
  let dialogRef: HTMLDivElement | undefined
  let viewedScore: MicScore | null = null
  const whyId = createUniqueId()
  const noScore = (): NoScore | null => props.noScore?.() ?? null
  const isOpen = (): boolean =>
    props.showScore() && (props.score() !== null || noScore() !== null)
  const takeState = (): KaraokeVoiceCaptureState =>
    props.voiceTakeState ?? 'idle'
  const dismissalLocked = (): boolean => takeState() === 'saving'
  const requestClose = (): void => {
    if (dismissalLocked()) return
    props.onClose()
  }

  useFocusTrap(() => dialogRef, {
    isOpen,
    onClose: requestClose,
    isolateKeyboard: isolateKeys,
  })

  // Whichever way the card goes, its closing is heard once.
  let showing = false
  const closed = (): void => {
    if (!showing) return
    showing = false
    props.onClosed?.()
  }
  createEffect(() => {
    if (isOpen()) showing = true
    else closed()
  })
  onCleanup(closed)

  createEffect(() => {
    const score = props.score()
    if (
      !props.showScore() ||
      !hasJudgedComparisons(score) ||
      score === viewedScore
    ) {
      return
    }
    viewedScore = score
    props.onViewed?.(score)
  })

  const showTakeStatus = (): boolean =>
    !['idle', 'recording', 'paused'].includes(takeState())
  const showKeepAction = (): boolean =>
    ['processing', 'ready', 'saving', 'saved'].includes(takeState())
  const keepLabel = (): string => {
    switch (takeState()) {
      case 'processing':
        return KARAOKE_SCORE.preparing
      case 'saving':
        return KARAOKE_SCORE.keeping
      case 'saved':
        return KARAOKE_SCORE.kept
      default:
        return KARAOKE_SCORE.keep
    }
  }

  const overlay = (): JSX.Element => (
    <div
      class="sm-mic-score-overlay"
      classList={{
        'sm-mic-score-overlay--over-stage': props.overStage === true,
        'sm-mic-score-overlay--under-sheets': props.underSheets === true,
      }}
      onClick={requestClose}
    >
      <div
        ref={dialogRef}
        class="sm-mic-score-card mp-dark-stage"
        role="dialog"
        aria-modal="true"
        aria-label={KARAOKE_SCORE.title}
        aria-describedby={props.score() === null ? whyId : undefined}
        aria-busy={dismissalLocked()}
        tabindex="-1"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          class="sm-mic-score-close"
          disabled={dismissalLocked()}
          onClick={requestClose}
          aria-label={KARAOKE_SCORE.closeScore}
        >
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <Show
          when={props.score()}
          fallback={<Unscored why={noScore()} id={whyId} />}
        >
          {(score) => <Scored score={score()} />}
        </Show>

        <Show when={showTakeStatus()}>
          <div class="sm-mic-score-take" aria-live="polite">
            <div class="sm-mic-score-take-kicker">
              {KARAOKE_SCORE.replayHeading}
            </div>
            <p>{props.voiceTakeMessage}</p>
          </div>
        </Show>

        <div class="sm-mic-score-actions">
          <Show when={showKeepAction()}>
            <button
              type="button"
              class="sm-mic-score-keep-btn"
              disabled={takeState() !== 'ready'}
              aria-busy={
                takeState() === 'processing' || takeState() === 'saving'
              }
              onClick={() => props.onKeepVoiceTake?.()}
            >
              {keepLabel()}
            </button>
          </Show>
          <button
            type="button"
            class="sm-mic-score-ok-btn"
            disabled={dismissalLocked()}
            onClick={requestClose}
          >
            {takeState() === 'ready'
              ? KARAOKE_SCORE.notNow
              : KARAOKE_SCORE.close}
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <Show when={isOpen()}>
      {props.overStage === true ? <Portal>{overlay()}</Portal> : overlay()}
    </Show>
  )
}
