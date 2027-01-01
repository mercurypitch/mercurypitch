// ============================================================
// CrashModal — Error handling modal for app crashes
// ============================================================

import type { Component } from 'solid-js'
import { createMemo, createSignal, Show } from 'solid-js'
import { ConsoleLog } from '@/components/ConsoleLog'
import { accountHeld } from '@/db/services/auth-service'
import { markSettingsReset } from '@/db/services/settings-reset'
import { clearSettingsKeys } from '@/lib/clear-settings'
import { GITHUB_NEW_ISSUE_URL } from '@/lib/contact-links'
import { APP_VERSION } from '@/lib/defaults'
import { replaceHash } from '@/lib/hash-router'
import { formatDate } from '@/lib/i18n/format'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { reloadToLatest } from '@/lib/pwa-service-worker'
import { unregisterWorkers } from '@/lib/unregister-workers'
import { appError } from '@/stores'
import { CRASH } from './crash.messages'
import styles from './CrashModal.module.css'

/** Test seams for {@link hardResetAppData} — the defaults are the page's. */
export interface HardResetEnv {
  cacheStorage?: CacheStorage
  swContainer?: ServiceWorkerContainer
  reload?: () => void
}

/**
 * The "Reset App Data" action, and why it is more than clearing storage:
 * the reset is only as hard as what it deletes. Leaving the service worker
 * registered and its precache intact meant the follow-up reload was
 * answered from the cache of the very build that was crashing — the
 * owner's "regular reload doesn't work when the app crashes like that"
 * (2026-08-17). Tearing down the worker and every cache forces the next
 * load to come from the origin.
 *
 * The device's identity and its sign-in stay: the songs in the database are
 * theirs, and without them nobody could open one again.
 */
export async function hardResetAppData(env: HardResetEnv = {}): Promise<void> {
  try {
    clearSettingsKeys(localStorage)
    sessionStorage.clear()
    // Or the account brings back what was just cleared, and with it, maybe,
    // the setting that crashed the app.
    markSettingsReset()
    const cacheStorage =
      env.cacheStorage ?? ('caches' in window ? window.caches : undefined)
    if (cacheStorage !== undefined) {
      const names = await cacheStorage.keys()
      await Promise.all(names.map((name) => cacheStorage.delete(name)))
    }
    const container =
      env.swContainer ??
      ('serviceWorker' in navigator ? navigator.serviceWorker : undefined)
    if (container !== undefined) {
      const registrations = await container.getRegistrations()
      await unregisterWorkers(registrations)
    }
  } catch (e) {
    console.error('Failed to clear storage:', e)
    // Fall through: a reload is still better than a dead modal.
  }
  const reload =
    env.reload ??
    (() => {
      window.location.reload()
    })
  reload()
}

/**
 * The browser's older way to copy, for an insecure origin or an old WebView,
 * which have no clipboard: it takes what is selected in the page. False where
 * that is refused too.
 */
function copySelected(text: string): boolean {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  try {
    return document.execCommand('copy')
  } finally {
    document.body.removeChild(textarea)
  }
}

/**
 * App crashed modal shown when an unhandled error occurs.
 * Displays error info, version, and provides recovery options.
 */
export const CrashModal: Component = () => {
  const error = createMemo(() => appError())
  const [copied, setCopied] = createSignal(false)
  const [copyFailed, setCopyFailed] = createSignal(false)

  const handleReload = (): void => {
    replaceHash({ type: 'tab', tab: 'singing' })
    // Not location.reload(): the controlling service worker answers that from
    // its own precache, so a crash caused by a replaced build reloads into the
    // exact same crash (seen on dev, 2026-08-16). reloadToLatest escapes the
    // cache — and for an ordinary crash it degrades to the same plain reload.
    void reloadToLatest()
  }

  const handleCopy = async (): Promise<void> => {
    setCopyFailed(false)
    try {
      // Absent at runtime where the origin is insecure, whatever its type says.
      const clipboard = navigator.clipboard as Clipboard | undefined
      if (clipboard !== undefined) await clipboard.writeText(errorStack())
      else if (!copySelected(errorStack())) {
        setCopyFailed(true)
        return
      }
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy to clipboard:', err)
      setCopyFailed(true)
    }
  }

  const handleClearStorage = (): void => {
    void hardResetAppData()
  }

  // The reset clears a singer's record, and its button stands beside the one
  // that reports a bug: the first press asks. The question is part of the
  // card, for the app's own dialog lies under it.
  const [asking, setAsking] = createSignal(false)
  let resetButton: HTMLButtonElement | undefined
  let cancelButton: HTMLButtonElement | undefined
  const ask = (): void => {
    setAsking(true)
    cancelButton?.focus()
  }
  const dontReset = (): void => {
    setAsking(false)
    resetButton?.focus()
  }

  const copyLabel = (): string => {
    if (copyFailed()) return CRASH.notCopied
    return copied() ? CRASH.copied : CRASH.copy
  }

  const [showLogs, setShowLogs] = createSignal(false)

  // In English in every language: what Copy hands over is for support.
  const errorStack = createMemo(() => {
    const err = error()
    if (err === null) return ''
    if (err.error?.stack !== undefined && err.error.stack !== '')
      return err.error.stack

    // Fallback for browsers/environments (like iOS Safari) that may omit .stack
    try {
      const serialized = JSON.stringify(
        err.error,
        Object.getOwnPropertyNames(err.error),
        2,
      )
      return `No stack trace available. Error details:\n${serialized}`
    } catch {
      return 'No stack trace available.'
    }
  })

  return (
    <Show when={error() !== null}>
      <div
        class={styles.crashModalOverlay}
        role="dialog"
        aria-modal="true"
        aria-label={CRASH.name}
      >
        <div class={styles.crashModalGlass}>
          <div class="crash-modal-content">
            <div class={styles.crashHeader}>
              <div class={styles.crashIconContainer}>
                <svg
                  viewBox="0 0 24 24"
                  class={styles.crashSvgIcon}
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                  <line x1="12" y1="9" x2="12" y2="13"></line>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
              </div>
              <div class={styles.crashHeaderText}>
                <h2 class={styles.crashTitle}>{CRASH.title}</h2>
                <p class={styles.crashSubtitle}>{CRASH.line}</p>
              </div>
            </div>

            <div class={styles.crashErrorPanel}>
              <div class={styles.crashErrorMessageBox}>
                <svg
                  class={styles.crashErrorBullet}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <code class={styles.crashErrorMessage}>
                  {error()?.error.message}
                </code>
              </div>
              <div class={styles.crashStacktraceWrapper}>
                <div class={styles.crashStacktraceHeader}>
                  <pre class={styles.crashStacktraceContent}>
                    {errorStack()}
                  </pre>
                  <button
                    classList={{
                      [styles.crashCopyBtn]: true,
                      [styles.crashCopyBtnError]: copyFailed(),
                    }}
                    onClick={() => {
                      void handleCopy()
                    }}
                    title={CRASH.copyTip}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <rect
                        x="9"
                        y="9"
                        width="13"
                        height="13"
                        rx="2"
                        ry="2"
                      ></rect>
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                    </svg>
                    <span class={styles.crashCopyText}>{copyLabel()}</span>
                  </button>
                </div>
              </div>
            </div>

            <div class={styles.crashMetadata}>
              <div class={styles.crashMetaBadge}>
                <span class={styles.crashMetaLabel}>{CRASH.version}</span>
                <span class={styles.crashMetaValue}>{APP_VERSION}</span>
              </div>
              <div class={styles.crashMetaBadge}>
                <span class={styles.crashMetaLabel}>{CRASH.time}</span>
                <span class={styles.crashMetaValue}>
                  {formatDate(error()!.time, {
                    hour: 'numeric',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
              </div>
            </div>

            <Show when={showLogs()}>
              <div style="margin-top: 1rem; width: 100%;">
                <ConsoleLog />
              </div>
            </Show>

            <div class={styles.crashActionsContainer}>
              <button
                onClick={() => setShowLogs(!showLogs())}
                class={styles.crashBtn}
                style="background: transparent; border: 1px solid var(--border); color: var(--text-primary);"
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
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
                {showLogs() ? CRASH.hideLogs : CRASH.showLogs}
              </button>

              <button
                onClick={handleReload}
                class={`${styles.crashBtn} ${styles.crashBtnPrimary}`}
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
                  <polyline points="1 4 1 10 7 10"></polyline>
                  <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
                </svg>
                {CRASH.reload}
              </button>

              <Show
                when={asking()}
                fallback={
                  <div class={styles.crashSecondaryActions}>
                    <a
                      href={GITHUB_NEW_ISSUE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      class={styles.crashActionLink}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="14"
                        height="14"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
                      </svg>
                      {CRASH.report}
                    </a>
                    <span class={styles.crashActionDivider}>•</span>
                    <button
                      ref={resetButton}
                      onClick={ask}
                      class={styles.crashDangerLink}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="14"
                        height="14"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                      </svg>
                      {CRASH.reset}
                    </button>
                  </div>
                }
              >
                <div
                  class={styles.crashAsk}
                  data-testid="crash-reset-ask"
                  data-confirm-open
                >
                  <p id="crash-reset-line" class={styles.crashAskLine}>
                    {CRASH.resetLine(IS_NATIVE_BUILD ? 'app' : 'web')}
                    <Show when={accountHeld()}> {CRASH.resetAccount}</Show>
                  </p>
                  <div class={styles.crashSecondaryActions}>
                    <button
                      ref={cancelButton}
                      onClick={dontReset}
                      class={styles.crashActionLink}
                      aria-describedby="crash-reset-line"
                    >
                      {CRASH.resetCancel}
                    </button>
                    <button
                      onClick={handleClearStorage}
                      class={styles.crashAskReset}
                    >
                      {CRASH.reset}
                    </button>
                  </div>
                </div>
              </Show>
            </div>
          </div>
        </div>
      </div>
    </Show>
  )
}
