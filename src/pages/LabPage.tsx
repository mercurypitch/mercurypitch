import type { Component } from 'solid-js'
import { createResource, lazy, Match, onCleanup, onMount, Suspense, Switch, } from 'solid-js'
import { Lock } from '@/components/icons'
import { SkeletonTabContent } from '@/components/Skeleton'
import { authVersion } from '@/db/services/user-service'
import type { LabTab } from '@/features/lab/LabSurface'
import type { PerksMe } from '@/lib/backgrounds/background-access'
import { fetchPerksMe, hasSupporterFeatureAccess, } from '@/lib/backgrounds/background-access'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { isE2ETestMode } from '@/lib/test-utils'
import styles from './LabPage.module.css'

const LabSurface = lazy(async () =>
  import('@/features/lab/LabSurface').then((m) => ({ default: m.LabSurface })),
)

/** Keep the real-mouse Lab specs runnable without putting a supporter token in
 * CI. All three conditions are required: a deliberately compiled E2E build,
 * the pre-boot test marker, and a loopback host. Normal local and production
 * builds therefore continue to fail closed on the server-held grant. */
function hasLocalE2ELabAccess(): boolean {
  if (import.meta.env.VITE_E2E_LAB_ACCESS !== '1' || !isE2ETestMode()) {
    return false
  }
  return ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
}

/** Marks the read Check again asks for: it goes as the person's press, even
 * while the API is out of reach (api-reachability.ts). */
const CHECK_AGAIN = 'check-again'

/** Supporter research surface. The heavy spectral tooling is requested only
 * after the authenticated Worker grants access in every environment. */
export const LabPage: Component<{ initialTab?: LabTab }> = (props) => {
  const authKey = (): string => `auth:${authVersion()}`
  const [access, { refetch }] = createResource(
    authKey,
    async (
      requestedAuthKey,
      info,
    ): Promise<{
      authKey: string
      perks: PerksMe | null
    }> => ({
      authKey: requestedAuthKey,
      perks: await fetchPerksMe(undefined, {
        userAction: info.refetching === CHECK_AGAIN,
      }),
    }),
  )
  const currentPerks = (): PerksMe | null => {
    const resolved = access()
    return resolved?.authKey === authKey() ? resolved.perks : null
  }
  const granted = () =>
    hasLocalE2ELabAccess() ||
    hasSupporterFeatureAccess(currentPerks(), 'lab-access')

  onMount(() => {
    const refreshAccess = (): void => {
      if (document.visibilityState === 'visible') void refetch()
    }
    window.addEventListener('focus', refreshAccess)
    document.addEventListener('visibilitychange', refreshAccess)
    onCleanup(() => {
      window.removeEventListener('focus', refreshAccess)
      document.removeEventListener('visibilitychange', refreshAccess)
    })
  })

  return (
    <Switch>
      <Match when={granted()}>
        <Suspense fallback={<SkeletonTabContent />}>
          <LabSurface initialTab={props.initialTab} />
        </Suspense>
      </Match>
      {/* Both gates carry `data-no-pill`: the native shell's notice pill
          sits under the status bar (NoticePill.tsx), which is where the
          gate's card starts on a phone, so a notice lay over its lock and
          heading. Asked to keep clear, the pill sits under the card. On the
          web, notices are toasts and the attribute means nothing. */}
      <Match when={access.loading}>
        <section
          class={styles.gate}
          aria-live="polite"
          aria-busy="true"
          data-no-pill
        >
          <span class={styles.checking} aria-hidden="true" />
          <div>
            <p class={styles.eyebrow}>Research surface</p>
            <h1>Checking Lab access</h1>
            <p>Confirming your supporter benefits with MercuryPitch.</p>
          </div>
        </section>
      </Match>
      <Match when={true}>
        <section
          class={styles.gate}
          aria-labelledby="lab-access-title"
          data-no-pill
        >
          <span class={styles.lock} aria-hidden="true">
            <Lock size={20} />
          </span>
          <div>
            <p class={styles.eyebrow}>Research surface</p>
            <h1 id="lab-access-title">MercuryPitch Lab</h1>
            <p>
              Lab is an early-access supporter benefit for experimental audio
              tools and development previews. Core singing and practice tools
              remain free.
            </p>
            <div class={styles.actions}>
              {/* The web's Settings has a Credits section that lists the
               * supporter benefits. The native app's Settings has none: the
               * link lands on plain Settings there, and Mercury Pitch Cloud,
               * the one plan that screen can show, does not grant the Lab (a
               * supporter is one by a donation on the web). So a native
               * build keeps Check again and the sign-in line, and draws no
               * link. A plain conditional, so the bundler folds the link out
               * of the app. */}
              {IS_NATIVE_BUILD ? null : (
                <a class={styles.primaryAction} href="#/settings/credits">
                  View supporter benefits
                </a>
              )}
              <button
                type="button"
                class={styles.retryAction}
                disabled={access.loading}
                onClick={() => void refetch(CHECK_AGAIN)}
              >
                Check again
              </button>
            </div>
            <p class={styles.hint}>
              {currentPerks() === null
                ? 'Access could not be verified. Sign in, then try again.'
                : 'Already assigned this perk? Sign in with the matching verified account.'}
            </p>
          </div>
        </section>
      </Match>
    </Switch>
  )
}
