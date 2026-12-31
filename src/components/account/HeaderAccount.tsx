// ============================================================
// HeaderAccount — compact account control in the header (right slot)
// ============================================================
// Sits next to the version + Ko-fi pill. Signed in: a double-pill with the
// username (opens Settings → Account) and a sign-out icon. Signed out /
// anonymous: a "Sign in" pill that opens the same place. Hidden entirely
// when no cloud API is configured.

import type { Component } from 'solid-js'
import { createEffect, createSignal, onMount, Show } from 'solid-js'
import { GiftIcon } from '@/components/billing/GiftIcon'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import type { MeResponse } from '@/db/services/auth-service'
import { fetchMe, isRegisteredProvider, logout, restoreAuth, } from '@/db/services/auth-service'
import { authVersion } from '@/db/services/user-service'
import { API_BASE_URL } from '@/lib/defaults'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { giftClaimed, syncPromoClaims } from '@/stores/launch-gift-store'
import { showNotification } from '@/stores/notifications-store'
import { loadFeaturedPromo, offeredPromo } from '@/stores/promo-store'
import { openAuthModal } from '@/stores/ui-store'
import { HEADER_ACCOUNT } from './header-account.messages'
import styles from './HeaderAccount.module.css'
import { RESET_PASSWORD } from './reset-password.messages'

function SignOutIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
      <path
        fill="currentColor"
        d="M16 13v-2H7V8l-5 4 5 4v-3h9zm3-10H10c-1.1 0-2 .9-2 2v4h2V5h9v14h-9v-4H8v4c0 1.1.9 2 2 2h9c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"
      />
    </svg>
  )
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
      />
    </svg>
  )
}

const WebHeaderAccount: Component = () => {
  const cloudConfigured = API_BASE_URL != null && API_BASE_URL !== ''
  const [me, setMe] = createSignal<MeResponse | null>(null)
  // Until the first restore+fetch lands, "Sign in" would be a guess — on a
  // slow connection the pill said it for seconds to people who were signed
  // in. A neutral probe pill holds the slot instead.
  const [authResolved, setAuthResolved] = createSignal(false)
  // Sign-out is one tap from the button people press to check who they are
  // signed in as, and it drops them out of a session mid-practice. It asks.
  const [confirming, setConfirming] = createSignal(false)

  // Re-fetch on every auth transition (sign-in from Settings, Google
  // redirect return, restored session, sign-out) — a one-shot onMount left
  // the pill saying "Sign in" while the user was actually signed in.
  createEffect(() => {
    authVersion()
    if (!cloudConfigured) return
    void (async () => {
      try {
        // Restore only — rendering the header must never provision an
        // identity, or every page load would create an account again.
        await restoreAuth()
        const account = await fetchMe()
        setMe(account)
        // What this account has claimed, for the pill below, and the toast
        // when the launch gift has just landed (launch-gift-store).
        void syncPromoClaims(
          account === null
            ? null
            : {
                upgraded: isRegisteredProvider(account.user.authProvider),
                verified: account.user.emailVerified === true,
              },
        )
      } finally {
        setAuthResolved(true)
      }
    })()
  })

  // Which code is on offer is the server's call (promo-store). Asked once
  // per page load; the pill appears when the answer does.
  onMount(() => {
    void loadFeaturedPromo()
  })

  const isUpgraded = (): boolean =>
    isRegisteredProvider(me()?.user.authProvider)
  const name = (): string => {
    const n = String(me()?.profile?.displayName ?? '').trim()
    return n !== '' ? n : HEADER_ACCOUNT.account
  }

  function openAccount(): void {
    // The full account UI (profile, sign-out) lives in Settings → Account.
    window.location.hash = '#/settings/account'
  }

  function openSignIn(): void {
    // Signed out: straight into the shared sign-in dialog — no detour
    // through Settings.
    openAuthModal('login')
  }

  function handleLogout(): void {
    setConfirming(false)
    logout()
    setMe(null)
    showNotification(HEADER_ACCOUNT.signedOut, 'info')
  }

  return (
    <Show when={cloudConfigured}>
      <Show
        when={authResolved()}
        fallback={
          <div
            class={styles.probePill}
            role="status"
            aria-label={HEADER_ACCOUNT.checking}
            data-testid="header-auth-probe"
          >
            <span class={styles.probeSpinner} aria-hidden="true" />
          </div>
        }
      >
        <div class={styles.accountWrapper}>
          {/* Until the account has it: a pill that leads to "Claimed" is
              a pill with nothing behind it. Its title names the gift as
              onboarding and Karaoke Night do, by what it buys, for
              everyone: "Claim up to 5 free song separations". */}
          <Show when={!giftClaimed() && offeredPromo()}>
            {(promo) => (
              <a
                href="#/settings/credits"
                class={styles.promoPill}
                title={HEADER_ACCOUNT.claim(promo().credits)}
                data-testid="header-promo-pill"
              >
                <GiftIcon size={13} />
                <span>{HEADER_ACCOUNT.promo}</span>
              </a>
            )}
          </Show>

          <Show
            when={isUpgraded()}
            fallback={
              <button
                class={styles.signInPill}
                onClick={openSignIn}
                title={RESET_PASSWORD.signIn}
                data-testid="header-signin"
              >
                <UserIcon />
                {/* Deliberately the same words for everyone. The chip cannot
                    know whether an account is waiting — only that this device
                    signed in once — and "Welcome back" was read as a passkey
                    having been detected, which no browser will tell us. The
                    Home strip carries the returning-visitor message, where
                    there is room to name the method it is actually offering. */}
                <span>{RESET_PASSWORD.signIn}</span>
              </button>
            }
          >
            <div class={styles.pill} data-testid="header-account">
              <button
                class={styles.nameBtn}
                onClick={openAccount}
                title={HEADER_ACCOUNT.settings}
              >
                <UserIcon />
                <span class={styles.name}>{name()}</span>
              </button>
              <button
                class={styles.logoutBtn}
                onClick={() => setConfirming(true)}
                title={HEADER_ACCOUNT.signOut}
                aria-label={HEADER_ACCOUNT.signOut}
                data-testid="header-logout"
              >
                <SignOutIcon />
              </button>
            </div>
          </Show>
        </div>
      </Show>

      <ConfirmDialog
        open={confirming()}
        title={HEADER_ACCOUNT.question}
        message={HEADER_ACCOUNT.questionText}
        confirmLabel={HEADER_ACCOUNT.signOut}
        confirmIcon={<SignOutIcon />}
        onConfirm={handleLogout}
        onCancel={() => setConfirming(false)}
      />
    </Show>
  )
}

/**
 * The website's header has it. A native build never mounts it, but App.tsx
 * compiles it in, so there the constant leaves nothing of it: not its words,
 * and not the launch gift's store, which is the website's alone
 * (src/lib/native-build.ts; apps/mercurypitch/scripts/assert-bundle.mjs,
 * OFFER).
 */
export const HeaderAccount: Component = IS_NATIVE_BUILD
  ? () => null
  : WebHeaderAccount
