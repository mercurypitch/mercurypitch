// ============================================================
// PricingPanel — plans + credit packs, driven by /api/billing/pricing
// ============================================================
// Prices come from the DB; an unset price renders as "Soon" and its Buy
// button is disabled. On-device separation stays free — this only sells
// faster server-side processing (see docs/plans/premium.md).

import type { Component, JSX } from 'solid-js'
import { createEffect, createResource, For, onCleanup, onMount, Show, untrack, } from 'solid-js'
import { CreditCoin } from '@/components/billing/CreditCoin'
import { CreditCostGuide } from '@/components/billing/CreditCostGuide'
import { DonatePanel } from '@/components/billing/DonatePanel'
import { LaunchOfferProgress } from '@/components/billing/LaunchOfferProgress'
import { PromoCodeCard } from '@/components/billing/PromoCodeCard'
import { PurchaseWithdrawals } from '@/components/billing/PurchaseWithdrawals'
import { accountHeld } from '@/db/services/auth-service'
import type { PricingPlan } from '@/db/services/billing-service'
import { fetchBillingMe, fetchPricing, isTierSoon, priceListUrl, startCheckout, stashExpectedCredits, } from '@/db/services/billing-service'
import { trackEvent } from '@/lib/analytics'
import { stashPendingPurchase } from '@/lib/consent'
import { colorTokenVars } from '@/lib/css-color-token'
import { deviceNoun } from '@/lib/device-noun'
import { formatDay } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { packsAsked, packsShown, takeChosenPack } from '@/lib/launch-offer'
import { LAUNCH_OFFER } from '@/lib/launch-offer.messages'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { leaveFor } from '@/lib/page-leave'
import { formatPrice, referencePriceLine } from '@/lib/price-format'
import { PRICE_FORMAT } from '@/lib/price-format.messages'
import { SONG_NEEDS_SERVER } from '@/lib/song-needs-server.messages'
import { splitsHere } from '@/lib/splits-here'
import type { UvrProcessingMode } from '@/stores/app-store'
import { setUvrProcessingMode, uvrProcessingMode } from '@/stores/app-store'
import { balanceVersion } from '@/stores/billing-store'
import { showNotification } from '@/stores/notifications-store'
import { openAuthModal, setCreditCostGuideRequested } from '@/stores/ui-store'
import type { WithdrawalMode } from '../../../workers/db-worker/src/withdrawal-wording'
import { PACK_FOOTNOTE, WITHDRAWAL_TERMS_URL, } from '../../../workers/db-worker/src/withdrawal-wording'
import { billingFailureLine } from './billing-refusals'
import { PRICING_PANEL } from './pricing-panel.messages'
import styles from './PricingPanel.module.css'
import { formatTierPrice } from './tier-price'

// Distinct, subtle per-card accent hues, cycled by card position. Drive the
// gradient tint, colored outline and animated sheen; kept theme-adaptive via
// color-mix() against the surface in PricingPanel.module.css.
const CARD_ACCENTS = [
  '#5b8def', // blue
  '#28c2a8', // teal
  '#b57bf0', // violet
  '#f2a64d', // amber
  '#ef6f9b', // rose
  '#5fc97a', // green
]

const cardVars = (index: number, offset = 0): Record<string, string> => ({
  ...colorTokenVars(
    '--card-accent',
    CARD_ACCENTS[(index + offset) % CARD_ACCENTS.length],
  ),
  // Negative stagger so the row's sheen ripples left → right from the start.
  '--sheen-delay': `${-index * 0.9}s`,
})

/** "26 December 2026", the day an earlier price list came out. */
const formatListDate = (iso: string): string =>
  formatDay(new Date(iso), { dateStyle: 'long', timeZone: 'Europe/Zagreb' })

/** What a tier costs. A credit price is the least a song costs there, "from
 *  1 credit", with the words small beside it; the guide below the cards says
 *  what adds to it. */
const TierPrice: Component<{ tier: PricingPlan }> = (props) => (
  <Show
    when={props.tier.amount == null && props.tier.credits != null}
    fallback={formatTierPrice(props.tier)}
  >
    <For
      each={withSlots(PRICING_PANEL.from(slots('price')), {
        // In a fragment, so that it is told from the words around it.
        price: () => <>{formatTierPrice(props.tier)}</>,
      })}
    >
      {(part) =>
        typeof part === 'string' ? (
          <span class={styles.unit}>{part}</span>
        ) : (
          part
        )
      }
    </For>
  </Show>
)

export const PricingPanel: Component = () => {
  // Product funnel: purchase interest — the panel only renders when the
  // user opens Settings → Credits (or the deep link).
  onMount(() => trackEvent('pricing_view'))
  // A link that asked for the cost guide is answered by the guide, which
  // renders only once pricing has loaded. If it never did, the ask ends with
  // this visit rather than opening the guide on some later, plain one.
  onCleanup(() => setCreditCostGuideRequested(false))
  const [pricing] = createResource(() => fetchPricing())
  // Credit balance for the signed-in user (null when logged out / no cloud).
  // Keyed on balanceVersion (+1 so the initial 0 still fetches): bumping it
  // after a checkout return re-fetches without remounting the panel.
  const [me] = createResource(
    () => balanceVersion() + 1,
    () => fetchBillingMe(),
  )

  // Reading an errored resource accessor re-throws into the render tree,
  // which crashed Settings to the error screen whenever the billing API was
  // unreachable (e.g. local dev without the db-worker running). Only touch
  // the accessor once the resource settled without error; the error itself
  // renders as the friendly "unavailable" note below.
  const loadedPricing = () =>
    !pricing.loading && pricing.error == null ? pricing() : undefined
  const checkoutUnavailable = (): boolean => me()?.stripeConfigured === false
  /** The 14-day withdrawal model the packs are sold under; an older
   *  db-worker, or pricing still loading, means the default. */
  const withdrawalMode = (): WithdrawalMode =>
    loadedPricing()?.withdrawal?.mode ?? 'refund_unused'
  /** The launch offer's extra credits, while they wait for a pack. */
  const packBonus = (): number | null => {
    const offer = me()?.offer
    return offer?.state === 'unlocked' ? offer.bonusCredits : null
  }

  // "See the packs" sent the singer here: open at the packs, below the claim
  // card and the processing cards, once they are on the page.
  let packsHeading: HTMLHeadingElement | undefined
  /** A pack chosen on the way here. It ends with this visit, with a press on
   *  any pack, and where there is none to buy. */
  let chosenPack: string | null = null
  createEffect(() => {
    if (!packsAsked()) return
    chosenPack = takeChosenPack() ?? chosenPack
    if (pricing.loading) return
    const packs = loadedPricing()?.packs ?? []
    if (packs.length === 0) chosenPack = null
    // The account first: what it holds is part of buying.
    if (packs.length === 0 || me.loading) return
    packsShown()
    const chosen = chosenPack
    // A frame later, once the packs are laid out.
    requestAnimationFrame(() =>
      packsHeading?.scrollIntoView({
        block: 'start',
        behavior:
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ===
          true
            ? 'auto'
            : 'smooth',
      }),
    )
    const pack = packs.find((one) => one.id === chosen)
    if (pack?.purchasable === true && !untrack(checkoutUnavailable))
      untrack(() => packAction(pack))
  })

  async function buy(plan: PricingPlan): Promise<void> {
    try {
      const url = await startCheckout(plan.id)
      // Remember the amount so the Google Ads credits_purchase conversion can
      // be fired with its value when Stripe redirects back to /billing/success.
      if (plan.amount != null) {
        stashPendingPurchase(plan.amount / 100, plan.currency)
      }
      // And the balance to expect, so the success return can VERIFY the
      // credits actually landed (and warn when they didn't). Only when the
      // current balance is actually known: guessing 0 for a user who already
      // holds >= the pack would make the return confirm a grant it never saw.
      const balanceBefore = me()?.creditBalance
      if (balanceBefore != null && plan.credits != null && plan.credits > 0) {
        stashExpectedCredits(balanceBefore, plan.credits)
      }
      leaveFor(url)
    } catch (err) {
      showNotification(
        billingFailureLine(err, PRICING_PANEL.notStarted),
        'error',
      )
    }
  }

  // Checkout needs a real identity — the worker 403s an anonymous or absent
  // token, deliberately, because a receipt without an account is useless. So
  // a signed-out visitor gets the account offer the donation tiers already
  // make, instead of a Buy button that fails after the click. accountHeld()
  // is synchronous and reactive: it decodes the stored token rather than
  // fetching /me, so the label is right on the first paint and corrects
  // itself the moment they sign in.
  const packLabel = (pack: PricingPlan): string => {
    if (!pack.purchasable) return PRICE_FORMAT.soon
    if (checkoutUnavailable()) return PRICING_PANEL.notNow
    return accountHeld() ? PRICING_PANEL.buy : PRICING_PANEL.createAccount
  }

  /** "140 credits", and "140 + 30 credits" while extra ones wait for it. */
  const packContents = (pack: PricingPlan): JSX.Element => {
    const { credits } = pack
    if (credits == null) return PRICING_PANEL.inPackSoon
    const bonus = packBonus()
    if (bonus === null || bonus === 0) return PRICING_PANEL.inPack(credits)
    return withSlots(PRICING_PANEL.inPackWithExtra(credits, slots('extra')), {
      extra: () => <span class={styles.offerPlus}>+ {bonus}</span>,
    })
  }

  const packAction = (pack: PricingPlan): void => {
    chosenPack = null
    if (!accountHeld()) {
      openAuthModal('register')
      return
    }
    void buy(pack)
  }

  const hasBadge = (b: string | null): boolean => b != null && b !== ''

  // The tier cards double as the processing-default picker: clicking
  // On-device or Cloud GPU selects where separation runs (persisted —
  // the Karaoke page mode toggle uses the same signal and stays in sync).
  // Cloud CPU has no endpoint yet, so its card is not selectable.
  const tierMode = (id: string): UvrProcessingMode | null =>
    id === 'tier-ondevice'
      ? 'local'
      : id === 'tier-runpod-gpu'
        ? 'server'
        : null
  const tierSelected = (tier: PricingPlan): boolean =>
    tierMode(tier.id) === uvrProcessingMode()
  const selectTier = (tier: PricingPlan): void => {
    const mode = tierMode(tier.id)
    if (mode !== null) setUvrProcessingMode(mode)
  }

  /** The ways to separate a song, without the one this device doesn't have. */
  const tiers = (all: readonly PricingPlan[]): readonly PricingPlan[] =>
    IS_NATIVE_BUILD || splitsHere()
      ? all
      : all.filter((tier) => tierMode(tier.id) !== 'local')

  return (
    <div class={styles.panel} data-testid="pricing-panel">
      <Show when={me()}>
        {(m) => (
          <div class={styles.balanceRow} data-testid="credit-balance">
            <span class={styles.balanceLabel}>{PRICING_PANEL.yourCredits}</span>
            <span class={styles.balanceValue}>{m().creditBalance}</span>
          </div>
        )}
      </Show>

      {/* The withdrawal function: up top, where the purchase mail sends a
          buyer, whatever WITHDRAWAL_MODE says now (a pack keeps the terms
          it was sold under), and only while there is something to show. */}
      <PurchaseWithdrawals />

      <PromoCodeCard />
      <LaunchOfferProgress offer={me()?.offer} states={['counting']} />

      <p class={styles.intro}>
        {IS_NATIVE_BUILD || splitsHere()
          ? PRICING_PANEL.intro
          : SONG_NEEDS_SERVER.whyServers(deviceNoun())}
      </p>

      <Show when={pricing.loading}>
        <p class={styles.note}>{PRICING_PANEL.loading}</p>
      </Show>
      <Show when={pricing.error != null}>
        <p class={styles.note}>{PRICING_PANEL.notLoaded}</p>
      </Show>
      <Show
        when={
          !pricing.loading && pricing.error == null && loadedPricing() == null
        }
      >
        <p class={styles.note}>{PRICING_PANEL.comingSoon}</p>
      </Show>

      <Show when={loadedPricing()}>
        {(p) => (
          <>
            <Show when={p().tiers.length > 0}>
              <h4 class={styles.heading}>{PRICING_PANEL.processing}</h4>
              <div class={styles.grid}>
                <For each={tiers(p().tiers)}>
                  {(tier, i) => (
                    <button
                      type="button"
                      class={styles.card}
                      classList={{
                        [styles.cardSelectable]: tierMode(tier.id) !== null,
                        [styles.cardSelected]: tierSelected(tier),
                        [styles.cardDisabled]: tierMode(tier.id) === null,
                      }}
                      disabled={tierMode(tier.id) === null}
                      aria-pressed={tierSelected(tier)}
                      onClick={() => selectTier(tier)}
                      data-testid={`pricing-tier-${tier.id}`}
                      title={
                        tierMode(tier.id) === null
                          ? PRICING_PANEL.tierSoon({ tier: tier.label })
                          : PRICING_PANEL.use({ tier: tier.label })
                      }
                      style={cardVars(i())}
                    >
                      <div class={styles.cardHead}>
                        <span class={styles.label}>
                          {tier.label}
                          <Show when={tierMode(tier.id) === 'server'}>
                            <span
                              class={styles.hqTag}
                              title={PRICING_PANEL.hqTip}
                            >
                              {PRICING_PANEL.hq}
                            </span>
                          </Show>
                        </span>
                        <Show
                          when={tierSelected(tier)}
                          fallback={
                            <Show when={hasBadge(tier.badge)}>
                              <span class={styles.badge}>{tier.badge}</span>
                            </Show>
                          }
                        >
                          <span class={styles.selectedTag}>
                            <svg
                              viewBox="0 0 24 24"
                              width="10"
                              height="10"
                              aria-hidden="true"
                            >
                              <path
                                fill="none"
                                stroke="currentColor"
                                stroke-width="4"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                d="M4 12.5l5.5 5.5L20 6.5"
                              />
                            </svg>
                            {PRICING_PANEL.chosen}
                          </span>
                        </Show>
                      </div>
                      <Show when={tier.description != null}>
                        <p class={styles.desc}>{tier.description}</p>
                      </Show>
                      <div
                        class={styles.price}
                        classList={{ [styles.soon]: isTierSoon(tier) }}
                      >
                        <TierPrice tier={tier} />
                        <Show
                          when={
                            tier.unit != null &&
                            (tier.credits != null ||
                              (tier.amount != null && tier.amount > 0))
                          }
                        >
                          <span class={styles.unit}> / {tier.unit}</span>
                        </Show>
                      </div>
                    </button>
                  )}
                </For>
              </div>
              <CreditCostGuide pricing={p()} />
            </Show>

            <Show when={p().packs.length > 0}>
              <h4 ref={packsHeading} class={styles.heading}>
                {PRICING_PANEL.packs}
              </h4>
              <Show when={packBonus()}>
                {(bonus) => (
                  <p class={styles.offerBanner} data-testid="offer-banner">
                    <CreditCoin size={22} />
                    <span>{LAUNCH_OFFER.nextPack(bonus())}</span>
                  </p>
                )}
              </Show>
              <div class={styles.grid}>
                <For each={p().packs}>
                  {(pack, i) => (
                    <div
                      class={styles.card}
                      data-testid="pricing-pack"
                      style={cardVars(i(), 3)}
                    >
                      <div class={styles.cardHead}>
                        <span class={styles.label}>{pack.label}</span>
                        <Show when={hasBadge(pack.badge)}>
                          <span class={styles.badge}>{pack.badge}</span>
                        </Show>
                      </div>
                      <div
                        class={styles.price}
                        classList={{ [styles.soon]: pack.amount == null }}
                      >
                        {formatPrice(pack.amount, pack.currency)}
                      </div>
                      <Show when={referencePriceLine(pack)}>
                        {(line) => (
                          <span
                            class={styles.reference}
                            data-testid="reference-price"
                          >
                            {line()}
                          </span>
                        )}
                      </Show>
                      <p class={styles.desc}>{packContents(pack)}</p>
                      <button
                        class={styles.buyBtn}
                        disabled={!pack.purchasable || checkoutUnavailable()}
                        onClick={() => packAction(pack)}
                        data-testid="pricing-buy"
                      >
                        {packLabel(pack)}
                      </button>
                    </div>
                  )}
                </For>
              </div>
            </Show>
          </>
        )}
      </Show>

      {/* Donations live below the packs: this is where someone who does not
          want to buy credits still has a way to back the project. */}
      <DonatePanel />

      {/* Sits below BOTH panels, so it has to speak to both: what a credit
          purchase can be cancelled for under WITHDRAWAL_MODE, and that a
          donation cannot. The words are withdrawal-wording.ts's. */}
      <p
        style="margin: 14px auto 0; max-width: 46ch; text-align: center; font-size: 0.72rem; line-height: 1.5; color: var(--text-muted);"
        data-testid="pricing-footnote"
      >
        {PACK_FOOTNOTE[withdrawalMode()]}{' '}
        <a
          href={WITHDRAWAL_TERMS_URL}
          target="_blank"
          rel="noopener noreferrer"
          style="color: var(--accent); text-decoration: none;"
        >
          Terms
        </a>
        .
      </p>
      <Show when={(loadedPricing()?.priceLists ?? []).length > 0}>
        <p class={styles.priceLists}>
          <For each={loadedPricing()?.priceLists}>
            {(list, i) => (
              <a
                href={priceListUrl(list.path)}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="price-list"
              >
                {i() === 0
                  ? PRICING_PANEL.priceList
                  : PRICING_PANEL.priceListOf({
                      day: formatListDate(list.publishedAt),
                    })}
              </a>
            )}
          </For>
        </p>
      </Show>
    </div>
  )
}
