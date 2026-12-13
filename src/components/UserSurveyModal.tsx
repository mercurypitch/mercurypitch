// ============================================================
// UserSurveyModal — The GH #97 feedback survey: two optional questions
// ============================================================
//
// It asks who the singer is ("I am a…", pick any) and what they were trying to
// do the last time the app got in their way, and saves
// `{ kind: 'gh97-v2', background, gotInTheWay }`. `background` is always
// there, `[]` when no role is picked, so a report can tell a row that skipped
// the roles from one saved before they were asked again.
//
// The roles are the older survey's five, under its ids, so its answers and
// these count together. They were dropped on 23 Oct 2026 as if the plan asked
// them up front, but the plan asks what the singer wants to work on, not who
// they are. maff's rule since 12 Dec 2026: the role is asked here, and never
// among the plan's four questions. The older survey's use question is the
// plan's, and a feature request is an idea taken at face value where this asks
// for a problem. The rows the older questions wrote are still in the table,
// and still read.

import type { Component } from 'solid-js'
import { createSignal, createUniqueId, For, onCleanup, onMount, Show, } from 'solid-js'
import { CheckSmall, X } from '@/components/icons'
import { submitSurvey } from '@/db/services/survey-service'
import type { SurveyOpening } from '@/lib/feedback-survey-funnel'
import { trackSurveyOpening } from '@/lib/feedback-survey-funnel'
import { isolateKeys } from '@/lib/keyboard-isolation'
import { skipArmSecondsLeft, SURVEY_SKIP_ARM_MS, surveyHasContent, } from '@/lib/survey-timing'
import { useFocusTrap } from '@/lib/use-focus-trap'
import { showNotification } from '@/stores/notifications-store'
import styles from './UserSurveyModal.module.css'

/**
 * "I am a…", pick any. The ids are the ones the older survey saved, so a
 * report counts its answers and these together: never rename one. A row
 * lists them in this order, whatever order they were tapped in.
 */
const ROLES = [
  { id: 'singer', label: 'Singer / Vocalist' },
  { id: 'guitarist', label: 'Guitarist' },
  { id: 'musician', label: 'Musician (multi-instrument)' },
  { id: 'producer', label: 'Producer / Songwriter' },
  { id: 'exploring', label: 'Just exploring' },
] as const

type RoleId = (typeof ROLES)[number]['id']

interface Props {
  onClose: () => void
  /**
   * 'onboarding' is the automatic first-run prompt; 'feedback' is the user
   * opening it themselves from Settings, where the app's own title ("Two
   * questions") and a dismissal delay would both be wrong.
   */
  mode?: 'onboarding' | 'feedback'
}

const UserSurveyModal: Component<Props> = (props) => {
  /** The roles picked, always in ROLES' order. */
  const [background, setBackground] = createSignal<RoleId[]>([])
  const [gotInTheWay, setGotInTheWay] = createSignal('')
  const [submitting, setSubmitting] = createSignal(false)
  const [visible, setVisible] = createSignal(false)
  const [armMsLeft, setArmMsLeft] = createSignal(0)
  const answerId = createUniqueId()
  const rolesId = createUniqueId()
  const rolesHintId = createUniqueId()

  // The user opened this themselves — no arming delay, they are looking at it.
  const selfOpened = (): boolean => props.mode === 'feedback'
  /** Skip, the X and Escape are inert until this passes. */
  const dismissable = (): boolean => selfOpened() || armMsLeft() <= 0
  /** Why a close control does nothing yet, for its tooltip. */
  const armingTitle = (): string | undefined =>
    dismissable()
      ? undefined
      : 'Just a moment, so this is not dismissed by accident'

  // The funnel hears of this opening as it opens and once more as it ends,
  // sent or skipped (feedback-survey-funnel.ts). A close while the answer is
  // sending leaves the ending to the send: only the send knows whether an
  // answer was saved.
  let opening: SurveyOpening | undefined
  /** A close that came while the answer was sending, and what it held then. */
  let closedWhileSending: { typed: boolean; picked: boolean } | null = null

  onMount(() => {
    opening = trackSurveyOpening({ self: selfOpened() })
    requestAnimationFrame(() => setVisible(true))
    if (selfOpened()) return
    // Count down rather than a single timeout, so the button can SAY why it
    // is disabled. A greyed-out control with no explanation reads as broken.
    const startedAt = Date.now()
    setArmMsLeft(SURVEY_SKIP_ARM_MS)
    const id = window.setInterval(() => {
      const left = SURVEY_SKIP_ARM_MS - (Date.now() - startedAt)
      setArmMsLeft(left > 0 ? left : 0)
      if (left <= 0) window.clearInterval(id)
    }, 200)
    onCleanup(() => window.clearInterval(id))
  })

  /** The box holds more than spaces. */
  const typed = (): boolean => surveyHasContent({ gotInTheWay: gotInTheWay() })
  /** At least one role is picked. */
  const picked = (): boolean => background().length > 0
  /** Something to send: a role picked, words typed, or both. */
  const hasContent = (): boolean =>
    surveyHasContent({ background: background(), gotInTheWay: gotInTheWay() })

  /** Picks a role, or unpicks it. The list keeps ROLES' order, not the taps'. */
  const toggleRole = (id: RoleId): void => {
    const was = background()
    setBackground(
      ROLES.map((role) => role.id).filter((each) =>
        each === id ? !was.includes(each) : was.includes(each),
      ),
    )
  }

  /**
   * Skip (Close, when opened from Account), the X in the corner, or Escape:
   * it closes with no answer saved.
   */
  const dismiss = () => {
    const closing = { typed: typed(), picked: picked() }
    if (submitting()) closedWhileSending = closing
    else opening?.skipped(closing)
    props.onClose()
  }

  // It opens by itself, over a tab that may be playing, and the app's
  // shortcuts listen on the window: a Space that left it played the tab behind
  // and M opened the microphone. So it takes the focus and keeps its keys. It
  // opens on its heading, not the field, so a phone keeps its keyboard down.
  // The roles are native buttons, so Space and Enter press them with no key
  // handler of ours, which the isolation would silence (MISTAKES.md).
  // Escape is Skip, so it waits as Skip does, and only while nothing is picked
  // or typed: Escape also puts a field's suggestions away, and closing on it
  // would lose the answer (and, in the prompt, mark the survey seen for good).
  let dialog: HTMLDivElement | undefined
  let heading: HTMLHeadingElement | undefined
  useFocusTrap(() => dialog, {
    isOpen: () => true,
    isolateKeyboard: isolateKeys,
    onClose: () => {
      if (dismissable() && !hasContent()) dismiss()
    },
    initialFocus: () => heading,
  })

  const handleSubmit = async () => {
    // Guard as well as disable: an empty response is indistinguishable from
    // a mis-click, and storing it would quietly poison the results.
    if (!hasContent() || submitting()) return
    setSubmitting(true)
    // `finally` puts the button back whatever happens below: a send that goes
    // wrong must leave the singer able to send again, not stuck on "Sending...".
    try {
      // Submit is a press: sent even while the API is out of reach.
      // `background` goes even when empty: `[]` is a row that was asked.
      const saved = await submitSurvey(
        {
          kind: 'gh97-v2',
          background: background(),
          gotInTheWay: gotInTheWay().trim(),
        },
        { userAction: true },
      )
      // Only thank the user if the response was actually persisted. On a
      // failure, keep the modal open with their text intact and say so -
      // closing "quietly" would discard typed feedback, and in survey mode
      // onClose marks the prompt seen forever.
      if (!saved) {
        // A close that came while this was sending ends the opening unsent,
        // and the answer went with the survey: say where to send it again.
        if (closedWhileSending !== null) {
          opening?.skipped(closedWhileSending)
          showNotification(
            "Your answer didn't send, and the survey has closed. Send it again from Share feedback in Settings → Account.",
            'error',
          )
          return
        }
        showNotification(
          'Could not send right now. Your answer is still here, so try again.',
          'error',
        )
        return
      }
      opening?.sent()
      showNotification('Thank you for sharing!', 'success')
      props.onClose()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      ref={dialog}
      class={styles.overlay}
      classList={{ [styles.visible]: visible() }}
      role="dialog"
      aria-modal="true"
      // Takes the focus from a press on its words, never from Tab, so the keys
      // after the press stay in it (keyboard-isolation.ts).
      tabIndex={-1}
      aria-label={selfOpened() ? 'Share feedback' : 'Quick survey'}
      data-testid="user-survey-modal"
      // A click outside never closes it: that click lost the answer given so
      // far, and the timed prompt, once closed, never comes back. Skip (Close,
      // when opened from Account) and the X in the corner close it, both held
      // through the same arming delay, and Escape while nothing is picked or
      // typed.
    >
      <div class={styles.card} onClick={(e) => e.stopPropagation()}>
        {/* First in the card, as the other modals' close buttons are, so Tab
            from the heading goes on to the questions and the X is the first
            stop of the cycle. It waits as Skip does, marked aria-disabled
            rather than disabled, so it keeps its place in the Tab cycle and
            a screen reader still finds it. */}
        <button
          type="button"
          class={styles.closeX}
          aria-label="Close survey"
          aria-disabled={dismissable() ? undefined : 'true'}
          title={armingTitle()}
          onClick={() => {
            if (dismissable()) dismiss()
          }}
          data-testid="survey-close-x"
        >
          <X />
        </button>
        <div class={styles.header}>
          <h2 ref={heading} class={styles.title} tabIndex={-1}>
            {selfOpened() ? 'Share your feedback' : 'Two questions'}
          </h2>
          <p class={styles.subtitle}>
            {selfOpened()
              ? 'Tell us what would make Mercury Pitch better. No account needed.'
              : 'Both optional. One answer is enough.'}
          </p>
        </div>

        <div class={styles.questions}>
          <div class={styles.question}>
            <div class={styles.questionHead}>
              <span id={rolesId} class={styles.questionLabel}>
                I am a…
              </span>
              <span id={rolesHintId} class={styles.hint}>
                Pick any
              </span>
            </div>
            <div
              class={styles.options}
              role="group"
              aria-labelledby={rolesId}
              aria-describedby={rolesHintId}
            >
              <For each={ROLES}>
                {(role) => (
                  <button
                    type="button"
                    class={styles.option}
                    aria-pressed={background().includes(role.id)}
                    data-role={role.id}
                    onClick={() => toggleRole(role.id)}
                  >
                    <span class={styles.check} aria-hidden="true">
                      <CheckSmall size={12} />
                    </span>
                    {role.label}
                  </button>
                )}
              </For>
            </div>
          </div>

          <div class={styles.question}>
            <label class={styles.questionLabel} for={answerId}>
              What were you trying to do the last time the app got in your way?
            </label>
            <textarea
              id={answerId}
              class={styles.textarea}
              value={gotInTheWay()}
              onInput={(e) => setGotInTheWay(e.currentTarget.value)}
              placeholder="For example, load my own song"
              rows={2}
              maxLength={500}
            />
          </div>
        </div>

        <div class={styles.actions}>
          <button
            class={styles.skipBtn}
            onClick={() => {
              if (dismissable()) dismiss()
            }}
            disabled={!dismissable()}
            title={armingTitle()}
            data-testid="survey-skip"
            type="button"
          >
            <Show
              when={dismissable()}
              fallback={`Skip (${skipArmSecondsLeft(armMsLeft())})`}
            >
              {selfOpened() ? 'Close' : 'Skip'}
            </Show>
          </button>
          <button
            class={styles.submitBtn}
            onClick={() => void handleSubmit()}
            disabled={submitting() || !hasContent()}
            title={hasContent() ? undefined : 'Answer a question first'}
            data-testid="survey-submit"
            type="button"
          >
            {submitting() ? 'Sending...' : 'Submit'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default UserSurveyModal
