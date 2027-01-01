// ============================================================
// Songs waiting, mounted: only a signed-in visitor of the website loads it
// ============================================================

import type { Component } from 'solid-js'
import { lazy, Show, Suspense } from 'solid-js'
import { accountHeld } from '@/db/services/auth-service'
import { IS_NATIVE_BUILD } from '@/lib/native-build'

/**
 * The phone app brings songs in through rooms of its own, so its build leaves
 * the import out as well, and with it the words behind it.
 */
const SongsWaiting: Component = IS_NATIVE_BUILD
  ? () => null
  : lazy(async () =>
      import('./SongsWaiting').then((m) => ({ default: m.SongsWaiting })),
    )

export const SongsWaitingMount: Component = IS_NATIVE_BUILD
  ? () => null
  : () => (
      <Show when={accountHeld()}>
        <Suspense>
          <SongsWaiting />
        </Suspense>
      </Show>
    )
