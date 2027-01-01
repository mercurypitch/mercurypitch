// ============================================================
// PromoCodeCard — Promo code redemption & the code on offer
// ============================================================
//
// Mounted inside Settings → Credits (and accessible via deep-link #/settings/credits).
// Shows:
// 1. For unauthenticated / anonymous users: CTA to sign up to claim promo
//    credits, named as song separations: they have not met a credit yet.
//    Signed in, the card is about the balance, so it says credits and what
//    they buy.
// 2. For unverified accounts: alert to verify email before claiming.
// 3. For verified accounts:
//    - 1-click claim card while the server features an open code
//      (promo-store.ts), or "Claimed" once this account has redeemed it.
// Signed out, and on the claim card until it is claimed, the launch offer's
// line says what using the credits earns while the server states one
// (launch-gift-copy `giftOfferLine`).
//    - Input box to redeem any promo code.
// 4. Product Hunt featured badge with automatic dark/light theme switching.

import type { Component } from 'solid-js'
import { createEffect, createResource, createSignal, onMount, Show, } from 'solid-js'
import { VERIFY_EMAIL } from '@/components/account/verify-email.messages'
import { fetchMe, resendVerificationEmail } from '@/db/services/auth-service'
import { fetchBillingMe, redeemPromoCode } from '@/db/services/billing-service'
import { giftOfferLine } from '@/lib/launch-gift-copy'
import { failureLine } from '@/lib/no-answer-copy'
import { balanceVersion, refreshBalance } from '@/stores/billing-store'
import { recordPromoClaim } from '@/stores/launch-gift-store'
import { showNotification } from '@/stores/notifications-store'
import { loadFeaturedPromo, offeredPromo } from '@/stores/promo-store'
import { theme } from '@/stores/theme-store'
import { openAuthModal } from '@/stores/ui-store'
import { shortDay } from './billing-days'
import { billingFailureLine } from './billing-refusals'
import { PROMO_CODE_CARD } from './promo-code-card.messages'
import styles from './PromoCodeCard.module.css'

export interface PromoCodeCardProps {
  initialCode?: string
}

/** What came of redeeming a code. The words are put to it where it is drawn. */
type Outcome =
  | { kind: 'empty' }
  | { kind: 'redeemed'; code: string; credits: number }
  | { kind: 'failed'; error: unknown }

function outcomeLine(outcome: Outcome): string {
  switch (outcome.kind) {
    case 'empty':
      return PROMO_CODE_CARD.empty
    case 'redeemed':
      return PROMO_CODE_CARD.redeemed(outcome.credits, { code: outcome.code })
    case 'failed':
      return billingFailureLine(outcome.error, PROMO_CODE_CARD.notRedeemed)
  }
}

export const PromoCodeCard: Component<PromoCodeCardProps> = (props) => {
  const [user, { refetch: refetchUser }] = createResource(() => fetchMe())
  const [billingMe, { refetch: refetchBilling }] = createResource(
    () => balanceVersion(),
    () => fetchBillingMe(),
  )

  const [code, setCode] = createSignal(props.initialCode ?? '')
  const [busy, setBusy] = createSignal(false)
  const [resendingEmail, setResendingEmail] = createSignal(false)
  const [outcome, setOutcome] = createSignal<Outcome | null>(null)

  createEffect(() => {
    const init = props.initialCode
    if (init != null && init !== '') {
      setCode(init)
    }
  })

  const isAuthenticated = (): boolean => {
    const u = user()
    return u != null && u.user.authProvider !== 'anonymous'
  }

  const isEmailVerified = (): boolean => {
    return user()?.user.emailVerified === true
  }

  const hasRedeemed = (code: string): boolean => {
    const promos = billingMe()?.redeemedPromos
    return Array.isArray(promos) && promos.includes(code)
  }

  /** "Claimed on 9 Oct", or "Claimed" from a worker that does not say when.
   *  Most of these claims were made for the account when its email was
   *  confirmed, so the date is the one thing that says it happened. */
  const claimedLabel = (code: string): string => {
    const claim = billingMe()?.promoClaims?.find((c) => c.code === code)
    const at = claim === undefined ? Number.NaN : Date.parse(claim.claimedAt)
    if (!Number.isFinite(at)) return PROMO_CODE_CARD.claimed
    return PROMO_CODE_CARD.claimedOn({ day: shortDay(new Date(at)) })
  }

  /** What using the code on offer earns, while the server states it. */
  const giftOffer = (): string | null => {
    const promo = offeredPromo()
    return promo === null ? null : giftOfferLine(promo)
  }

  // Shared with the header pill; a no-op when the header already asked.
  onMount(() => {
    void loadFeaturedPromo()
  })

  const phTheme = (): 'dark' | 'light' => {
    return theme() === 'light' ? 'light' : 'dark'
  }

  async function handleRedeem(targetCode: string): Promise<void> {
    const clean = targetCode.trim()
    if (clean === '') {
      setOutcome({ kind: 'empty' })
      return
    }

    setBusy(true)
    setOutcome(null)
    try {
      const res = await redeemPromoCode(clean)
      // Said here already; the store keeps the header in step and counts it.
      recordPromoClaim({
        code: res.code,
        credits: res.creditsGranted,
        claimedAt: new Date().toISOString(),
      })
      setOutcome({
        kind: 'redeemed',
        code: res.code,
        credits: res.creditsGranted,
      })
      showNotification(PROMO_CODE_CARD.added(res.creditsGranted), 'info')
      setCode('')
      refreshBalance()
      refetchBilling()
      refetchUser()
    } catch (err) {
      const failed: Outcome = { kind: 'failed', error: err }
      setOutcome(failed)
      showNotification(outcomeLine(failed), 'error')
    } finally {
      setBusy(false)
    }
  }

  async function handleResendVerification(): Promise<void> {
    const email = user()?.user.email
    if (email == null || email === '') return
    setResendingEmail(true)
    try {
      await resendVerificationEmail()
      showNotification(PROMO_CODE_CARD.resent, 'info')
    } catch (err) {
      showNotification(failureLine(err, PROMO_CODE_CARD.notResent), 'error')
    } finally {
      setResendingEmail(false)
    }
  }

  return (
    <div class={styles.promoContainer} data-testid="promo-code-card">
      <div class={styles.promoHeader}>
        <div class={styles.promoTitleGroup}>
          <h4 class={styles.promoTitle}>{PROMO_CODE_CARD.title}</h4>
          <Show when={offeredPromo()}>
            {(promo) => <span class={styles.promoBadge}>{promo().code}</span>}
          </Show>
        </div>

        <a
          href="https://www.producthunt.com/products/mercury-pitch?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-mercury-pitch"
          target="_blank"
          rel="noopener noreferrer"
          class={styles.phBadgeLink}
          title={PROMO_CODE_CARD.productHunt}
        >
          <img
            src={`https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1201891&theme=${phTheme()}&t=1789577241428`}
            alt={PROMO_CODE_CARD.productHunt}
            width="180"
            height="38"
            class={styles.phBadgeImg}
          />
        </a>
      </div>

      <p class={styles.promoDesc}>
        <Show when={offeredPromo()} fallback={PROMO_CODE_CARD.lead}>
          {/* In JSX, not a returned string: Show calls its child untracked,
              and the account answers after the first render. */}
          {(promo) => (
            <>
              {isAuthenticated()
                ? PROMO_CODE_CARD.leadGift(promo().credits)
                : PROMO_CODE_CARD.leadGiftVisitor(promo().credits)}
            </>
          )}
        </Show>
      </p>

      {/* 1. Signed-out state */}
      <Show when={!isAuthenticated()}>
        <div class={styles.alertBox}>
          <span class={styles.alertTitle}>{PROMO_CODE_CARD.accountTitle}</span>
          <span>
            <Show when={offeredPromo()} fallback={PROMO_CODE_CARD.accountFirst}>
              {(promo) => (
                <>{PROMO_CODE_CARD.accountForGift(promo().credits)}</>
              )}
            </Show>{' '}
            <button
              type="button"
              class={styles.alertLink}
              onClick={() => openAuthModal('register')}
            >
              {PROMO_CODE_CARD.signUpOrIn}
            </button>
          </span>
          <Show when={giftOffer()}>
            {(line) => (
              <span class={styles.offerLine} data-testid="gift-offer-line">
                {line()}
              </span>
            )}
          </Show>
        </div>
      </Show>

      {/* 2. Unverified email state */}
      <Show when={isAuthenticated() && !isEmailVerified()}>
        <div class={styles.alertBox}>
          <span class={styles.alertTitle}>{PROMO_CODE_CARD.confirmTitle}</span>
          <span>
            {PROMO_CODE_CARD.confirmFirst}{' '}
            <button
              type="button"
              class={styles.alertLink}
              disabled={resendingEmail()}
              onClick={() => {
                void handleResendVerification()
              }}
            >
              {resendingEmail() ? VERIFY_EMAIL.sending : PROMO_CODE_CARD.resend}
            </button>
          </span>
        </div>
      </Show>

      {/* 3. Verified email state: one-click claim while a code is on offer */}
      <Show when={isAuthenticated() && isEmailVerified() && offeredPromo()}>
        {(promo) => (
          <div class={styles.claimCard}>
            <div class={styles.claimInfo}>
              <span class={styles.claimTitle}>
                {PROMO_CODE_CARD.gift(promo().credits)}
              </span>
              <span class={styles.claimSub}>
                {PROMO_CODE_CARD.giftBuys(promo().credits)}
              </span>
              <Show when={!hasRedeemed(promo().code) && giftOffer()}>
                {(line) => (
                  <span class={styles.offerLine} data-testid="gift-offer-line">
                    {line()}
                  </span>
                )}
              </Show>
            </div>

            <Show
              when={!hasRedeemed(promo().code)}
              fallback={
                <span class={styles.claimedPill}>
                  {claimedLabel(promo().code)}
                </span>
              }
            >
              <button
                type="button"
                class={styles.claimBtn}
                disabled={busy()}
                onClick={() => {
                  void handleRedeem(promo().code)
                }}
                data-testid="claim-promo-btn"
              >
                {busy()
                  ? PROMO_CODE_CARD.claiming
                  : PROMO_CODE_CARD.claim(promo().credits)}
              </button>
            </Show>
          </div>
        )}
      </Show>

      {/* 4. Manual promo code input (for any code) */}
      <Show when={isAuthenticated() && isEmailVerified()}>
        <form
          class={styles.formRow}
          onSubmit={(e) => {
            e.preventDefault()
            void handleRedeem(code())
          }}
        >
          <input
            type="text"
            class={styles.input}
            placeholder={PROMO_CODE_CARD.codeHint}
            value={code()}
            onInput={(e) => setCode(e.currentTarget.value)}
            disabled={busy()}
            data-testid="promo-input"
            aria-label={PROMO_CODE_CARD.code}
          />
          <button
            type="submit"
            class={styles.redeemBtn}
            disabled={busy() || code().trim() === ''}
            data-testid="promo-submit-btn"
          >
            {busy() ? PROMO_CODE_CARD.redeeming : PROMO_CODE_CARD.redeem}
          </button>
        </form>
      </Show>

      {/* Feedback messaging */}
      <Show when={outcome()}>
        {(what) => (
          <div
            class={
              what().kind === 'redeemed'
                ? styles.successMessage
                : styles.errorMessage
            }
            role="status"
          >
            {outcomeLine(what())}
          </div>
        )}
      </Show>
    </div>
  )
}
