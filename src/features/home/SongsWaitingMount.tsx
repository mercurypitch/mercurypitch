// ============================================================
// Songs waiting, mounted: the website loads it for whoever may need it
// ============================================================

import type { Component } from 'solid-js'
import { ErrorBoundary, lazy, Show, Suspense } from 'solid-js'
import { accountHeld } from '@/db/services/auth-service'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import styles from './SongsWaitingMount.module.css'

/**
 * The phone app brings songs in through rooms of its own, so its build leaves
 * the import out as well, and with it the words behind it. A piece that does not
 * load costs Home its card, and nothing else.
 */
const SongsWaiting: Component<{ unpracticed?: boolean }> = IS_NATIVE_BUILD
  ? () => null
  : lazy(async () =>
      import('./SongsWaiting').then((m) => ({ default: m.SongsWaiting })),
    )

/** Whoever has practiced: a line above Home, for an account with free songs. */
export const SongsWaitingMount: Component<{ practiced: boolean }> =
  IS_NATIVE_BUILD
    ? () => null
    : (props) => (
        <Show when={props.practiced && accountHeld()}>
          <ErrorBoundary fallback={() => null}>
            <Suspense>
              <SongsWaiting />
            </Suspense>
          </ErrorBoundary>
        </Show>
      )

/** Whoever has not: the first card of Home, signed in or not. */
export const FirstSongMount: Component<{ practiced: boolean }> = IS_NATIVE_BUILD
  ? () => null
  : (props) => (
      <Show when={!props.practiced}>
        <div class={styles.first}>
          <ErrorBoundary fallback={() => null}>
            <Suspense>
              <SongsWaiting unpracticed />
            </Suspense>
          </ErrorBoundary>
        </div>
      </Show>
    )
