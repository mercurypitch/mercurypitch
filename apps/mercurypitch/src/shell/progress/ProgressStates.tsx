// ============================================================
// The native Progress page before it has a record to draw
// ============================================================
//
// Opening (the record is being read), a first visit (nothing is recorded
// yet) and a failure (nothing could be read). The words are the web page's
// (ProgressPage.tsx) in the native rooms' plainer voice; the way in from an
// empty record is the route's own (PROGRESS_EMPTY_ACTION), an exercise,
// which the phone opens from the Sing room's list (progress-lines.ts).

import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import type { ProgressActionView } from '@/features/progress/ProgressPage'
import { PulseIcon, RefreshIcon, WarnIcon } from '../icons'
import { inAppAction } from './progress-lines'
import { PROGRESS_PAGE } from './progress-page.messages'
import { ActionLink } from './progress-parts'

/** The record being read: the cards' shapes, and one line for a screen reader. */
export function ProgressLoading(): JSX.Element {
  return (
    <div
      class="mp-prog-loading"
      aria-busy="true"
      data-testid="progress-loading"
    >
      <span class="mp-prog-skel mp-prog-skel--moment" aria-hidden="true" />
      <span class="mp-prog-skel mp-prog-skel--card" aria-hidden="true" />
      <span class="mp-prog-skel mp-prog-skel--card" aria-hidden="true" />
      <p class="mp-prog-sr" role="status">
        {PROGRESS_PAGE.opening}
      </p>
    </div>
  )
}

export interface ProgressEmptyProps {
  action?: ProgressActionView
  onAction?: (action: ProgressActionView) => void
  onWhatCounts: () => void
}

/** A first visit: what lands here, and the way to the first run. */
export function ProgressEmpty(props: ProgressEmptyProps): JSX.Element {
  return (
    <div class="mp-prog-empty" data-testid="progress-empty">
      <div class="mp-prog-empty__art" aria-hidden="true">
        <div class="mp-prog-empty__orb">
          <i />
          <i />
          <i />
          <b />
        </div>
      </div>
      <h2 class="mp-prog-empty__title">{PROGRESS_PAGE.emptyTitle}</h2>
      <p class="mp-prog-empty__text">{PROGRESS_PAGE.emptyText}</p>
      <div class="mp-prog-empty__actions">
        <Show when={inAppAction(props.action)}>
          {(action) => (
            <ActionLink
              class="mp-prog-button"
              action={action()}
              data-testid="progress-empty-action"
              onAction={props.onAction}
            >
              <PulseIcon size={20} />
              {action().label}
            </ActionLink>
          )}
        </Show>
        <button
          type="button"
          class="mp-prog-button mp-prog-button--line"
          aria-haspopup="dialog"
          onClick={() => props.onWhatCounts()}
        >
          {PROGRESS_PAGE.whatCountsAsProgress}
        </button>
      </div>
    </div>
  )
}

export interface ProgressFailureProps {
  message?: string
  onRetry?: () => void
}

/** Nothing could be read: the record is untouched, and Try again reads it again. */
export function ProgressFailure(props: ProgressFailureProps): JSX.Element {
  return (
    <div class="mp-prog-failure" role="alert" data-testid="progress-failure">
      <span class="mp-prog-failure__icon" aria-hidden="true">
        <WarnIcon size={28} />
      </span>
      <h2 class="mp-prog-failure__title">{PROGRESS_PAGE.failedTitle}</h2>
      <p class="mp-prog-failure__text">
        {props.message ?? PROGRESS_PAGE.failedText}
      </p>
      <Show when={props.onRetry !== undefined}>
        <button
          type="button"
          class="mp-prog-button"
          data-testid="progress-retry"
          onClick={() => props.onRetry?.()}
        >
          <RefreshIcon size={20} />
          {PROGRESS_PAGE.tryAgain}
        </button>
      </Show>
    </div>
  )
}

export interface ProgressPartialFailureProps {
  message?: string
  onRetry?: () => void
}

/** Some of the record could not be read: what is shown, and Retry. */
export function ProgressPartialFailure(
  props: ProgressPartialFailureProps,
): JSX.Element {
  return (
    <div class="mp-prog-note mp-prog-note--warn" role="alert">
      <WarnIcon size={20} />
      <div class="mp-prog-note__text">
        <strong>{PROGRESS_PAGE.partTitle}</strong>
        <p>{props.message ?? PROGRESS_PAGE.partText}</p>
      </div>
      <Show when={props.onRetry !== undefined}>
        <button
          type="button"
          class="mp-prog-note__action"
          onClick={() => props.onRetry?.()}
        >
          {PROGRESS_PAGE.retry}
        </button>
      </Show>
    </div>
  )
}
