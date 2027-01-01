// ============================================================
// LocalProgressNotice — "your earlier practice is still here"
// ============================================================
//
// Shown once, after signing in to an account that was made on another
// device. See features/account/local-progress-notice.ts for why the
// case exists and why carrying the practice across is not automatic.
//
// It renders next to AuthModal at app level rather than inside it,
// because Google sign-in is a full-page redirect: by the time the
// account is held, the dialog that started it is gone. A top-level
// component catches both paths, and any later one, without either
// remembering to ask. Whether it is up, and what holds it back in the app,
// is progress-notice-state.ts.

import type { Component } from 'solid-js'
import { Show } from 'solid-js'
import { CheckCircle, History } from '@/components/icons'
import { authVersion, getDeviceId, getUserId } from '@/db/services/user-service'
import { describeLocalProgress, dismissProgressNotice, localProgressAtSignIn, localProgressTotal, progressHandoffUrl, progressNoticeUp, } from '@/features/account/progress-notice-state'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { useFocusTrap } from '@/lib/use-focus-trap'
import { LOCAL_PROGRESS } from './local-progress.messages'
import styles from './LocalProgressNotice.module.css'

export const LocalProgressNotice: Component = () => {
  let dialogRef: HTMLDivElement | undefined

  // Counted as of the sign-in, not as of now: the local stores keep growing
  // while the singer practices, and a notice about what was left behind must
  // not grow with them. See local-progress-notice.ts.
  const progress = (): ReturnType<typeof localProgressAtSignIn> => {
    authVersion()
    return localProgressAtSignIn()
  }

  useFocusTrap(() => dialogRef, {
    isOpen: progressNoticeUp,
    onClose: dismissProgressNotice,
  })

  return (
    <Show when={progressNoticeUp()}>
      <div class={styles.overlay} data-testid="local-progress-notice">
        <div
          ref={dialogRef}
          class={styles.dialog}
          role="dialog"
          aria-modal="true"
          aria-labelledby="local-progress-title"
        >
          <div class={styles.head}>
            <span class={styles.headIcon} aria-hidden="true">
              <History />
            </span>
            <h2 id="local-progress-title" class={styles.title}>
              {LOCAL_PROGRESS.title}
            </h2>
          </div>

          <p class={styles.body}>
            {/* The phrase is singular exactly when one thing was counted
                ("1 practice session ... is"; any compound or plural count
                "are"). */}
            {withSlots(
              LOCAL_PROGRESS.stayed(
                localProgressTotal(progress()) === 1 ? 'one' : 'more',
                slots('progress'),
              ),
              {
                progress: () => (
                  <strong>{describeLocalProgress(progress())}</strong>
                ),
              },
            )}
          </p>

          <p class={styles.body}>{LOCAL_PROGRESS.record}</p>

          <p class={styles.keep}>
            <span class={styles.keepIcon} aria-hidden="true">
              <CheckCircle />
            </span>
            <span>{LOCAL_PROGRESS.nothingDeleted}</span>
          </p>

          <p class={styles.body}>{LOCAL_PROGRESS.byHand}</p>

          <div class={styles.actions}>
            <button
              type="button"
              class={styles.primary}
              onClick={dismissProgressNotice}
              data-testid="local-progress-ok"
            >
              {LOCAL_PROGRESS.ok}
            </button>
            <a
              class={styles.secondary}
              href={progressHandoffUrl(getDeviceId(), getUserId(), progress())}
              target="_blank"
              rel="noopener noreferrer"
              onClick={dismissProgressNotice}
              data-testid="local-progress-contact"
            >
              {LOCAL_PROGRESS.ask}
            </a>
          </div>
        </div>
      </div>
    </Show>
  )
}
