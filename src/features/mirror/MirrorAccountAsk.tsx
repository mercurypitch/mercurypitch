// ============================================================
// Voice Mirror — "Keep your voiceprints", under the results
// ============================================================
//
// The last thing on the results, for a browser that has never met an
// account (account-ask.ts has the rule). It says what an account does for
// the voiceprint just made, names the launch gift while the server features
// one, and opens the shared account dialog on its sign-up pane. Nothing is
// held back to make the case: without an account the voiceprint stays saved
// in this browser, and creating one moves it in (REQ-VPR-014).
//
// Cheap on purpose. The Mirror is an ad landing page with a first-paint
// budget, so this file holds the words and the button: the promo store
// loads when the ask first shows, and the dialog only when it is needed
// (MirrorAccountHostSlot below).

import type { Component } from 'solid-js'
import { createSignal, createUniqueId, ErrorBoundary, lazy, onMount, Show, Suspense, } from 'solid-js'
import type { FeaturedPromo } from '@/db/services/billing-service'
import { formatDay } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { LAUNCH_GIFT } from '@/lib/launch-gift.messages'
import { giftOfferLine, giftTitle } from '@/lib/launch-gift-copy'
import type * as PromoStoreModule from '@/stores/promo-store'
import { askForAccount, asksForAccount, hostDidNotLoad, hostFailed, hostWanted, signUpAsked, } from './account-ask'
import { trackFunnel } from './funnel'
import { MIRROR_ACCOUNT } from './mirror-account.messages'

type PromoStore = typeof PromoStoreModule

const MirrorAccountHost = lazy(() => import('./MirrorAccountHost'))

/** "1 January": the day the offer ends, in UTC, where the server ends it. */
export function offerEndDay(expiresAt: string | null): string | null {
  if (expiresAt === null) return null
  const at = Date.parse(expiresAt)
  if (!Number.isFinite(at)) return null
  return formatDay(at, { day: 'numeric', month: 'long', timeZone: 'UTC' })
}

/** The ask, when this browser has no account. Renders nothing otherwise. */
export const MirrorAccountAsk: Component = () => (
  <Show when={asksForAccount()}>
    <AccountAsk />
  </Show>
)

const AccountAsk: Component = () => {
  const titleId = createUniqueId()
  const [promoStore, setPromoStore] = createSignal<PromoStore | null>(null)

  onMount(() => {
    // Asked only once the ask is on screen, and never in the first paint.
    // Shared with the dialog, which reads the same answer for its sign-up
    // toast. A failure means no gift line; the ask stands without one.
    import('@/stores/promo-store')
      .then((store) => {
        setPromoStore(() => store)
        return store.loadFeaturedPromo()
      })
      .catch(() => undefined)
  })

  const gift = (): FeaturedPromo | null => promoStore()?.offeredPromo() ?? null

  return (
    <section
      class="mirror-keep"
      aria-labelledby={titleId}
      data-testid="mirror-account-ask"
    >
      <h2 class="mirror-keep-title" id={titleId}>
        {MIRROR_ACCOUNT.title}
      </h2>
      <p class="mirror-keep-line">{MIRROR_ACCOUNT.body}</p>
      <Show when={gift()}>{(promo) => <GiftLine promo={promo()} />}</Show>
      {/* aria-disabled, not disabled: a disabled button drops focus to the
          page, and the dialog hands focus back to whatever held it as it
          opened. The guard keeps a double tap to one count. */}
      <button
        type="button"
        class="mirror-cta mirror-keep-button"
        aria-disabled={signUpAsked() ? 'true' : undefined}
        onClick={() => {
          if (signUpAsked()) return
          trackFunnel('cta_account_click')
          askForAccount()
        }}
      >
        {signUpAsked() ? MIRROR_ACCOUNT.opening : MIRROR_ACCOUNT.create}
      </button>
      <Show when={hostFailed()}>
        <p class="mirror-keep-fine mirror-error" role="status">
          {MIRROR_ACCOUNT.noForm}
        </p>
      </Show>
      <Show when={gift() !== null && !hostFailed()}>
        <p class="mirror-keep-fine">{LAUNCH_GIFT.arrives}</p>
      </Show>
    </section>
  )
}

/** The launch gift, in the words onboarding's Keep uses for it
 *  (src/lib/launch-gift-copy.ts), and what using it earns while the server
 *  states the launch offer. */
const GiftLine: Component<{ promo: FeaturedPromo }> = (props) => {
  const until = () => offerEndDay(props.promo.expiresAt)
  return (
    <div class="mirror-keep-gift" data-testid="mirror-account-gift">
      <p class="mirror-keep-gift-tag">
        {MIRROR_ACCOUNT.gift}
        {/* The space stays outside the nowrap span, so the tag can still
            break before the date. */}
        <Show when={until()}>
          {(day) => (
            <>
              {' '}
              <span class="mirror-keep-gift-until">
                {withSlots(`· ${MIRROR_ACCOUNT.until(slots('date'))}`, {
                  date: () => day(),
                })}
              </span>
            </>
          )}
        </Show>
      </p>
      <p class="mirror-keep-gift-line">{giftTitle(props.promo.credits)}</p>
      <p class="mirror-keep-gift-body">{LAUNCH_GIFT.body}</p>
      <Show when={giftOfferLine(props.promo)}>
        {(line) => (
          <p class="mirror-keep-gift-offer" data-testid="gift-offer-line">
            {line()}
          </p>
        )}
      </Show>
    </div>
  )
}

/**
 * The account dialog and its toasts, mounted once something needs them.
 * Beside MirrorApp rather than inside the results, so a sign-in that outlives
 * the results screen (Start over with the form open) keeps its dialog.
 */
export const MirrorAccountHostSlot: Component = () => (
  <Show when={hostWanted()}>
    <ErrorBoundary fallback={() => <HostDidNotLoad />}>
      <Suspense>
        <MirrorAccountHost />
      </Suspense>
    </ErrorBoundary>
  </Show>
)

function HostDidNotLoad() {
  onMount(hostDidNotLoad)
  return null
}
