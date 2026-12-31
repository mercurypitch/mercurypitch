// ============================================================
// StaleBuildRecovery — shown when this build's chunks are gone from the origin
// ============================================================
// A lazy import that fails during render never reaches the window-level
// stale-build filters in global-error-handler.ts — Solid's ErrorBoundary
// catches it first. Landing that failure in the CrashModal is doubly wrong:
// it is not an app bug, and the modal's plain reload cannot fix it (the
// controlling worker re-serves the same dead shell from its precache, so the
// page crashes identically on every click — seen on dev, 2026-08-16).
//
// This screen does the one thing that helps: `reloadToLatest`, which escapes
// the worker's cache. It fires automatically once; if the page lands here
// again within the cooldown the automatic path clearly is not sticking, so it
// asks instead of looping.
//
// A page on its way to another document is not stale: the browser dropped the
// load, and a reload would cancel the way there (lib/page-leave.ts). It turns
// a spinner until that page is here, and reloads if Back shows this one again.
// If the link comes to nothing, the person decides.
//
// The phone app is whole on the phone, and no server replaces a part of it. A
// load can fail there all the same, so the card says that a part is missing
// and speaks of no new version.

import type { Component } from 'solid-js'
import { createSignal, Match, onCleanup, onMount, Show, Switch } from 'solid-js'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { isLeaving, LEAVING_MS, onShownAgain } from '@/lib/page-leave'
import { reloadToLatest, requestUpdateCheck } from '@/lib/pwa-service-worker'
import { Spinner } from './shared/Spinner'
import { STALE_BUILD } from './stale-build.messages'
import styles from './StaleBuildRecovery.module.css'

/** Session-scoped stamp of the last automatic recovery attempt. */
export const STALE_RELOAD_STAMP_KEY = 'mp-stale-reload-at'

/**
 * A second stale crash this soon after an automatic reload means the reload
 * did not move the page to a working build; reloading again would loop.
 */
const AUTO_RELOAD_COOLDOWN_MS = 60_000

export interface StaleBuildRecoveryProps {
  /** Test seam: defaults to `reloadToLatest`. */
  reload?: () => Promise<void>
  /** Test seam: defaults to `sessionStorage`. */
  storage?: Storage
  /** Test seam: defaults to `Date.now`. */
  now?: () => number
}

export const StaleBuildRecovery: Component<StaleBuildRecoveryProps> = (
  props,
) => {
  const now = (): number => (props.now ?? Date.now)()
  const [state, setState] = createSignal<
    'ask' | 'updating' | 'leaving' | 'stayed'
  >(isLeaving(now()) ? 'leaving' : 'ask')
  let waiting: ReturnType<typeof setTimeout> | undefined
  /** What the card says if the page is still here once it had its time. */
  const orElse = (next: 'ask' | 'stayed'): void => {
    clearTimeout(waiting)
    waiting = setTimeout(() => setState(next), LEAVING_MS)
  }
  onCleanup(() => clearTimeout(waiting))

  /** A reload can be called off: "Leave site?", answered with Stay. */
  const reload = (): void => {
    setState('updating')
    void (props.reload ?? reloadToLatest)().finally(() => orElse('ask'))
  }

  /** Reloads by itself, unless that was tried a moment ago. */
  const recover = (): void => {
    clearTimeout(waiting)
    // Whatever happens next, ask for the new worker now — the prompt flow is a
    // second rescue path and the check is throttled internally.
    requestUpdateCheck()

    let lastAttempt = 0
    let storage: Storage | undefined
    try {
      // Even reading `sessionStorage` can throw (cookies fully disabled), so
      // the default lives inside the try. Denied storage means a loop cannot
      // be detected — treated as a first attempt, and a reload that fails to
      // stick still lands back here with the prompt flow as the way out.
      storage = props.storage ?? sessionStorage
      lastAttempt = Number(storage.getItem(STALE_RELOAD_STAMP_KEY) ?? 0)
    } catch {
      storage = undefined
    }
    const at = now()
    if (
      Number.isFinite(lastAttempt) &&
      at - lastAttempt < AUTO_RELOAD_COOLDOWN_MS
    ) {
      setState('ask')
      return
    }
    try {
      storage?.setItem(STALE_RELOAD_STAMP_KEY, String(at))
    } catch {
      // The attempt still proceeds; only loop detection is lost.
    }
    reload()
  }

  onMount(() => {
    if (state() !== 'leaving') {
      recover()
      return
    }
    orElse('stayed')
    onCleanup(onShownAgain(recover))
  })

  return (
    <div class={styles.overlay} role="alert" aria-live="assertive">
      <div class={styles.card}>
        {/* The one spinner. This used to rotate the refresh glyph, whose
            arrowhead the eye tracks all the way round — it read as a
            tumbling object, not as progress. */}
        <Show when={state() === 'updating' || state() === 'leaving'}>
          <Spinner class={styles.icon} size={32} />
        </Show>
        <Switch>
          <Match when={state() === 'updating'}>
            <h2 class={styles.title}>
              {IS_NATIVE_BUILD ? STALE_BUILD.partMissing : STALE_BUILD.ready}
            </h2>
            <p class={styles.detail}>
              {IS_NATIVE_BUILD
                ? STALE_BUILD.loadingAgain
                : STALE_BUILD.updating}
            </p>
          </Match>
          <Match when={state() === 'ask' && !IS_NATIVE_BUILD}>
            <h2 class={styles.title}>{STALE_BUILD.ready}</h2>
            <p class={styles.detail}>{STALE_BUILD.notStuck}</p>
            <button class={styles.reloadBtn} onClick={reload}>
              {STALE_BUILD.reload}
            </button>
          </Match>
          <Match when={state() === 'ask' || state() === 'stayed'}>
            <h2 class={styles.title}>{STALE_BUILD.partMissing}</h2>
            <p class={styles.detail}>{STALE_BUILD.reloadForRest}</p>
            <button class={styles.reloadBtn} onClick={reload}>
              {STALE_BUILD.reload}
            </button>
          </Match>
        </Switch>
      </div>
    </div>
  )
}
