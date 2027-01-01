// ============================================================
// AccountSection — cloud account management (settings)
// ============================================================
//
// An identity is created lazily — the first thing worth saving provisions
// it — and this section lets it be upgraded to email/password or Google so
// progress, challenges and leaderboard entries follow the user across
// devices. Karaoke/UVR data stays on-device regardless of login state.
// Sign-in / registration itself lives in the shared AuthModal (opened
// from here and from the header pill); this section shows the state,
// manages the signed-in profile, and can erase an account outright.

import type { Component } from 'solid-js'
import { createEffect, createSignal, Match, Show, Switch } from 'solid-js'
import { SupporterBadge } from '@/components/billing/SupporterBadge'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { CheckSmall, Pencil, X } from '@/components/icons'
import { MercuryCheckbox } from '@/components/MercuryCheckbox'
import { BLOCKED_LIST } from '@/components/moderation/blocked-list.messages'
import { BlockedSingersList } from '@/components/moderation/BlockedSingersList'
import { getDb } from '@/db'
import { CloudRequestError, NoIdentityError, } from '@/db/adapters/server-adapter'
import { ApiUnreachableError } from '@/db/api-fetch'
import type { UserProfile } from '@/db/entities'
import type { MeResponse } from '@/db/services/auth-service'
import { accountHeld, fetchMe, isRegisteredProvider, logout, restoreAuth, } from '@/db/services/auth-service'
import { fetchBillingMe, supporterEntitlement, supporterPlanId, } from '@/db/services/billing-service'
import { setNewsletterOptIn } from '@/db/services/newsletter-service'
import { refusedPublicTextField } from '@/db/services/public-text-refusal'
import { authVersion, getUserId } from '@/db/services/user-service'
import { ACCOUNT_ERRORS } from '@/lib/account-errors.messages'
import { CONTACT_FORM_URL, GITHUB_NEW_ISSUE_URL } from '@/lib/contact-links'
import { API_BASE_URL } from '@/lib/defaults'
import { formatDate } from '@/lib/i18n/format'
import { failureLine } from '@/lib/no-answer-copy'
import { useSupporterFeatures } from '@/lib/use-supporter-features'
import { showNotification } from '@/stores/notifications-store'
import { openAuthModal, openFeedbackSurvey } from '@/stores/ui-store'
import { isApplePrivateRelayAddress } from '../../../workers/db-worker/src/apple-relay'
import { CONFIRM_DIALOG } from '../confirm-dialog.messages'
import { ACCOUNT_SECTION } from './account-section.messages'
import styles from './AccountSection.module.css'
import { EmailVerificationRow } from './EmailVerificationRow'
import { HEADER_ACCOUNT } from './header-account.messages'
import { PasskeySettings } from './PasskeySettings'
import { PracticeMailRow } from './PracticeMailRow'
import { SessionList } from './SessionList'
import { SignOutIcon } from './SignOutIcon'
import { TwoFactorSettings } from './TwoFactorSettings'
import { VoiceSection } from './VoiceSection'

// ── Component ───────────────────────────────────────────────────

type SupporterGrant = NonNullable<ReturnType<typeof supporterEntitlement>>

/** Another account came to hold this browser while a name was on its way. */
class AccountChangedError extends Error {}

/** What did not go through, kept as it was thrown. */
interface Failure {
  readonly what: 'name' | 'listing' | 'news'
  readonly error: unknown
}

/** Its line, in the language of the moment. */
function lineOf({ what, error }: Failure): string {
  if (error instanceof AccountChangedError) {
    return ACCOUNT_SECTION.accountChanged
  }
  if (what === 'name' && refusedPublicTextField(error) !== null) {
    return ACCOUNT_ERRORS.nameNotAllowed
  }
  if (what === 'listing' && error instanceof NoIdentityError) {
    return ACCOUNT_SECTION.boardSignIn
  }
  return failureLine(error, ACCOUNT_SECTION.notSaved)
}

export const AccountSection: Component = () => {
  const cloudConfigured = API_BASE_URL != null && API_BASE_URL !== ''

  const [me, setMe] = createSignal<MeResponse | null>(null)
  // `me` is null both while the session is still being restored and when
  // the user really is signed out — and on a slow connection the two look
  // identical for seconds. Until the first resolution lands, the section
  // shows a probe spinner instead of asserting "signed out" and then
  // flipping (owner report, 2026-08-17).
  const [authResolved, setAuthResolved] = createSignal(false)
  const [failure, setFailure] = createSignal<Failure | null>(null)
  const error = (): string => {
    const failed = failure()
    return failed === null ? '' : lineOf(failed)
  }
  const [busy, setBusy] = createSignal(false)
  const [nameDraft, setNameDraft] = createSignal('')
  // The name is a pill first and a field second: it is only an input while
  // somebody has actually asked to change it.
  const [editingName, setEditingName] = createSignal(false)
  const [confirmingSignOut, setConfirmingSignOut] = createSignal(false)
  // Supporter status rides along with the account fetch — it is the same
  // round trip the header already makes, and drives the badge below.
  const [supporter, setSupporter] = createSignal<SupporterGrant | null>(null)
  // Server-held feature perks: the admin-console shortcut is assigned to the
  // Founders supporter group, so everyone else never sees the link.
  const features = useSupporterFeatures()

  const profileName = (): string =>
    String(me()?.profile?.displayName ?? '').trim()

  /**
   * Keep the draft in step with the loaded profile — except while the editor
   * is open.
   *
   * `refreshMe()` runs on its own schedule (a save elsewhere, an auth bump),
   * and without this guard one landing mid-edit would rewrite the field under
   * the caret. Reading `editingName()` tracked rather than untracking it means
   * closing the editor re-syncs, which is the behaviour wanted on cancel.
   */
  createEffect(() => {
    const name = profileName()
    if (editingName()) return
    setNameDraft(name)
  })

  function assertProfileIdentity(userId: string): void {
    if (getUserId() !== userId) throw new AccountChangedError()
  }

  /**
   * Persist the display name to the cloud profile. The leaderboard reads
   * names from the profile, so no separate update is needed. Google sign-in
   * has no name prompt, so this editor is how Google users pick one.
   */
  async function saveDisplayName(): Promise<boolean> {
    const name = nameDraft().trim()
    if (name === '' || name === profileName()) return false
    setFailure(null)
    setBusy(true)
    try {
      const userId = getUserId()
      const db = await getDb()
      assertProfileIdentity(userId)
      const profiles = db.getRepository<UserProfile>('userProfiles')
      // Cloud row id == userId (the JWT identity). Save is a press, and this
      // read is its first request: it goes even while the API is out of
      // reach (api-reachability.ts), and its answer opens the way for the
      // write. With no answer the write is refused at once, and the save
      // says so without waiting out a second request.
      const profile = await profiles.findById(userId, { userAction: true })
      assertProfileIdentity(userId)
      if (profile != null) {
        await profiles.update(userId, { displayName: name })
      } else {
        try {
          await profiles.create({
            displayName: name,
            joinDate: new Date().toISOString(),
            lastPracticeDate: null,
            currentStreak: 0,
          })
        } catch (err) {
          // Provisioning inside create() already made the profile row.
          if (!(err instanceof CloudRequestError && err.status === 409)) {
            throw err
          }
          assertProfileIdentity(userId)
          await profiles.update(userId, { displayName: name })
        }
      }
      // The leaderboard is server-derived from sessionRecords and pulls the
      // display name from userProfiles, so updating the profile above is
      // enough — there is no client-writable leaderboardEntries table.
      assertProfileIdentity(userId)
      await refreshMe()
      assertProfileIdentity(userId)
      showNotification(ACCOUNT_SECTION.nameSaved, 'info')
      return true
    } catch (err) {
      setFailure({ what: 'name', error: err })
      return false
    } finally {
      setBusy(false)
    }
  }

  // ── The name editor ──────────────────────────────────────────────
  //
  // Focus is moved by hand in both directions. Opening puts the caret in the
  // field somebody just asked for; closing puts it back on the pencil they
  // pressed, so a keyboard user is not dropped at the top of the document.

  let editNameButtonRef: HTMLButtonElement | undefined

  const draftName = (): string => nameDraft().trim()

  /**
   * How wide the field is, in characters.
   *
   * The editor replaces a pill that hugs its text, so a fixed width would
   * make the row jump on the way in and clip anything long on the way out.
   * `size` does this in every browser; `field-sizing: content` does not.
   */
  const nameFieldSize = (): number =>
    Math.min(28, Math.max(8, nameDraft().length + 1))

  /** Empty is the only shape that cannot be saved; length is capped by the input. */
  const nameEmpty = (): boolean => draftName() === ''

  const canConfirmName = (): boolean =>
    !busy() && !nameEmpty() && draftName() !== profileName()

  function beginEditName(): void {
    setNameDraft(profileName())
    setFailure(null)
    setEditingName(true)
  }

  function endEditName(): void {
    setEditingName(false)
    editNameButtonRef?.focus()
  }

  function cancelEditName(): void {
    setFailure(null)
    endEditName()
  }

  async function confirmEditName(): Promise<void> {
    if (nameEmpty()) return
    // Nothing to save. The checkmark is disabled here — correctly, there is
    // no work to do — but Enter still has to resolve the editor, or it reads
    // as stuck to somebody who opened it and changed their mind.
    if (draftName() === profileName()) {
      endEditName()
      return
    }
    if (busy()) return
    if (await saveDisplayName()) endEditName()
    // On failure the editor stays open with the text intact: the error line
    // below it is useless if the field it refers to has already closed.
  }

  function onNameKeyDown(e: KeyboardEvent): void {
    if (e.key === 'Enter') {
      e.preventDefault()
      void confirmEditName()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      cancelEditName()
    }
  }

  /**
   * Read again what the section shows. `fetchMe` gives null for a session
   * that has ended and for servers that were not reached alike. The first
   * drops the token; while the account is still held nobody is signed out, so
   * the last answer stands. It is set as a new object, so a box that was
   * pressed goes back to it.
   */
  async function refreshMe(): Promise<void> {
    const answer = await fetchMe()
    const last = me()
    setMe(answer ?? (accountHeld() && last !== null ? { ...last } : null))
    const billing = await fetchBillingMe()
    if (billing !== null || !accountHeld()) {
      setSupporter(supporterEntitlement(billing))
    }
  }

  const optIn = (): boolean => me()?.profile?.leaderboardOptIn === true

  /** Persist public-board consent. Writes straight to the owned profile row. */
  async function setLeaderboardOptIn(next: boolean): Promise<void> {
    setFailure(null)
    setBusy(true)
    try {
      const db = await getDb()
      const profiles = db.getRepository<UserProfile>('userProfiles')
      // A press: sent even while the API is out of reach.
      await profiles.update(
        getUserId(),
        {
          leaderboardOptIn: next,
          leaderboardOptInAt: next ? new Date().toISOString() : null,
        },
        { userAction: true },
      )
      await refreshMe()
      showNotification(
        next ? ACCOUNT_SECTION.boardOn : ACCOUNT_SECTION.boardOff,
        'info',
      )
    } catch (err) {
      // Re-read the profile so the checkbox snaps back to the stored value —
      // checked={optIn()} does not re-render on a failed write by itself,
      // and a checkbox lying about consent is the one state this section
      // must never show.
      await refreshMe().catch(() => undefined)
      setFailure({ what: 'listing', error: err })
    } finally {
      setBusy(false)
    }
  }

  const wantsUpdates = (): boolean => me()?.user.newsletterOptIn === true

  /**
   * Say yes or no to product updates.
   *
   * Goes through a route of its own rather than the generic table API: the
   * answer lives on the `users` row, which is deliberately absent from the
   * cloud table registry and reachable only through named endpoints.
   */
  async function setWantsUpdates(next: boolean): Promise<void> {
    setFailure(null)
    setBusy(true)
    try {
      await setNewsletterOptIn(next)
      await refreshMe()
      showNotification(
        next ? ACCOUNT_SECTION.newsOn : ACCOUNT_SECTION.newsOff,
        'info',
      )
    } catch (err) {
      // Same snap-back as the leaderboard row above, for the same reason: a
      // checkbox that shows consent the server never accepted is worse than
      // one that shows an error.
      await refreshMe().catch(() => undefined)
      setFailure({ what: 'news', error: err })
    } finally {
      setBusy(false)
    }
  }

  // Re-fetch on every auth transition — sign-in now happens in the shared
  // AuthModal, so this section must notice it from the outside (same
  // pattern as HeaderAccount).
  createEffect(() => {
    authVersion()
    if (!cloudConfigured) return
    void (async () => {
      try {
        // Restore only: opening Settings → Account is not an action worth
        // an account. With no session this shows the signed-out state.
        await restoreAuth()
        await refreshMe()
      } finally {
        // Even a failed fetch is a resolution — the section then shows
        // the signed-out card rather than spinning forever.
        setAuthResolved(true)
      }
    })()
  })

  function handleLogout(): void {
    setConfirmingSignOut(false)
    logout()
    setMe(null)
    setSupporter(null)
    showNotification(HEADER_ACCOUNT.signedOut, 'info')
  }

  const provider = (): string => me()?.user.authProvider ?? 'anonymous'
  const isUpgraded = (): boolean => isRegisteredProvider(provider())
  /** How the card names the way in. A password account says "email". */
  const wayIn = (): 'google' | 'apple' | 'email' => {
    const way = provider()
    return way === 'google' || way === 'apple' ? way : 'email'
  }
  const isTestAccount = (): boolean => me()?.user.isTestAccount === true
  const testAccountExpiry = (): string => {
    const value = me()?.user.testAccountExpiresAt
    if (value == null) return ''
    const parsed = new Date(value)
    if (!Number.isFinite(parsed.getTime())) return ''
    return formatDate(parsed, { dateStyle: 'medium', timeStyle: 'short' })
  }

  return (
    <div class={styles.accountSection} data-testid="account-section">
      <Show
        when={cloudConfigured}
        fallback={<p class={styles.mutedNote}>{ACCOUNT_SECTION.noServer}</p>}
      >
        <Switch>
          {/* Auth state not yet known — neither card would be honest. */}
          <Match when={!authResolved()}>
            <div class={styles.authProbe} role="status">
              <span class={styles.authProbeSpinner} aria-hidden="true" />
              {ACCOUNT_SECTION.checking}
            </div>
          </Match>
          {/* Signed in with a real account */}
          <Match when={me() != null && isUpgraded()}>
            <div class={styles.accountCard}>
              <span class={styles.accountType}>
                {isTestAccount()
                  ? ACCOUNT_SECTION.managedTestAccount
                  : ACCOUNT_SECTION.signedInWith(wayIn())}
              </span>
              <div class={styles.accountIdentity}>
                <Show
                  when={editingName()}
                  fallback={
                    <div class={styles.nameGroup}>
                      <span
                        class={styles.displayNamePill}
                        data-testid="account-display-name"
                      >
                        {profileName() !== ''
                          ? profileName()
                          : ACCOUNT_SECTION.signedIn}
                      </span>
                      <button
                        ref={editNameButtonRef}
                        class={styles.ghostIconButton}
                        onClick={beginEditName}
                        aria-label={ACCOUNT_SECTION.editName}
                        title={ACCOUNT_SECTION.editName}
                        data-testid="display-name-edit"
                      >
                        <Pencil size={13} />
                      </button>
                    </div>
                  }
                >
                  {/* The input is dressed as the pill it replaced, so
                      confirming does not make the row jump. */}
                  <div class={styles.nameGroup}>
                    <input
                      ref={(el) => queueMicrotask(() => el.focus())}
                      class={`${styles.displayNamePill} ${styles.displayNameInput}`}
                      classList={{ [styles.pillInvalid]: nameEmpty() }}
                      type="text"
                      aria-label={ACCOUNT_SECTION.displayName}
                      aria-invalid={nameEmpty() ? 'true' : undefined}
                      aria-describedby="account-display-name-hint"
                      autocomplete="nickname"
                      maxLength={40}
                      size={nameFieldSize()}
                      value={nameDraft()}
                      onInput={(e) => setNameDraft(e.currentTarget.value)}
                      onKeyDown={onNameKeyDown}
                      data-testid="display-name-input"
                    />
                    <button
                      class={styles.ghostIconButton}
                      onClick={() => void confirmEditName()}
                      disabled={!canConfirmName()}
                      aria-label={ACCOUNT_SECTION.saveName}
                      title={ACCOUNT_SECTION.saveName}
                      data-testid="display-name-save"
                    >
                      <CheckSmall size={14} />
                    </button>
                    <button
                      class={styles.ghostIconButton}
                      onClick={cancelEditName}
                      aria-label={CONFIRM_DIALOG.cancel}
                      title={CONFIRM_DIALOG.cancel}
                      data-testid="display-name-cancel"
                    >
                      <span class={styles.smallGlyph}>
                        <X />
                      </span>
                    </button>
                  </div>
                </Show>
                <Show when={isTestAccount()}>
                  <span
                    class={styles.testAccountPill}
                    data-testid="test-account-pill"
                  >
                    {ACCOUNT_SECTION.testAccount}
                  </span>
                </Show>
                <Show when={supporter()}>
                  {(grant) => (
                    <span data-testid="account-supporter-pill">
                      <SupporterBadge
                        planId={supporterPlanId(grant())}
                        label={grant().sourceLabel}
                        expiresAt={grant().expiresAt}
                      />
                    </span>
                  )}
                </Show>
                <div class={styles.identityRight}>
                  <span class={styles.emailValue} data-testid="account-email">
                    {me()?.user.email ?? ''}
                  </span>
                  <button
                    class={styles.iconButton}
                    onClick={() => setConfirmingSignOut(true)}
                    data-testid="logout-button"
                    aria-label={HEADER_ACCOUNT.signOut}
                    title={HEADER_ACCOUNT.signOut}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      aria-hidden="true"
                    >
                      <path
                        fill="currentColor"
                        d="M16 13v-2H7V8l-5 4 5 4v-3h9zm3-10H10c-1.1 0-2 .9-2 2v4h2V5h9v14h-9v-4H8v4c0 1.1.9 2 2 2h9c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"
                      />
                    </svg>
                  </button>
                </div>
              </div>
              {/* Apple minted this address and the singer never typed it,
                  yet an emailed code to it is the only way into the account
                  where there is no Apple sheet. */}
              <Show when={isApplePrivateRelayAddress(me()?.user.email)}>
                <p class={styles.relayNote} data-testid="account-relay-note">
                  {ACCOUNT_SECTION.privateAddress}
                </p>
              </Show>
              <Show when={isTestAccount() && testAccountExpiry() !== ''}>
                <p class={styles.testAccountNote}>
                  {ACCOUNT_SECTION.testAccountEnds({
                    date: testAccountExpiry(),
                  })}
                </p>
              </Show>

              {/* One line, only while editing: what the name is for, or why
                  this one cannot be saved. */}
              <Show when={editingName()}>
                <p
                  id="account-display-name-hint"
                  class={nameEmpty() ? styles.errorNote : styles.fieldHint}
                  data-testid="display-name-hint"
                >
                  {nameEmpty()
                    ? ACCOUNT_SECTION.nameEmpty
                    : ACCOUNT_SECTION.nameHint}
                </p>
              </Show>

              {/* Founders group perk: a shortcut into the Content Studio, so
                  the console does not have to be reached by typed URL. The
                  studio itself still asks for the admin key. */}
              <Show when={features.hasFeature('admin-console')}>
                <div class={styles.accountField}>
                  <span class={styles.fieldLabel}>
                    {ACCOUNT_SECTION.founderTools}
                  </span>
                  <a
                    class={styles.adminConsoleLink}
                    href="#/admin"
                    data-testid="admin-console-link"
                  >
                    <Pencil size={15} />
                    {ACCOUNT_SECTION.adminConsole}
                  </a>
                  <p class={styles.fieldHint}>{ACCOUNT_SECTION.adminKey}</p>
                </div>
              </Show>
            </div>
            <p class={styles.mutedNote}>{ACCOUNT_SECTION.syncs}</p>
            <Show when={error() !== ''}>
              <p class={styles.errorNote} data-testid="auth-error">
                {error()}
              </p>
            </Show>
          </Match>

          {/* An account is held here, and our servers did not say whose. */}
          <Match when={me() === null && accountHeld()}>
            <p class={styles.mutedNote} data-testid="account-not-reached">
              {failureLine(new ApiUnreachableError('/api/auth/me'))}
            </p>
          </Match>
          {/* Anonymous (or signed out) — the actual form lives in AuthModal */}
          <Match when={true}>
            <div class={styles.signedOutCard}>
              <p class={styles.signedOutLead}>
                {me() != null
                  ? ACCOUNT_SECTION.anonymous
                  : ACCOUNT_SECTION.signedOut}
              </p>
              <p class={styles.mutedNote}>{ACCOUNT_SECTION.whyAccount}</p>
              {/* One door, not three. The modal behind it already carries
                  Google, the passkey button and the register toggle, so the
                  old row was a copy of its contents that could drift from it
                  — and the same modal is a click away on the header chip. */}
              <div class={styles.buttonRow}>
                <button
                  class={styles.signInChip}
                  onClick={() => openAuthModal('login')}
                  data-testid="show-login"
                >
                  {ACCOUNT_SECTION.signInOrCreate}
                </button>
              </div>
            </div>
          </Match>
        </Switch>

        {/* Public-board consent. Qualifying on activity is necessary but not
            sufficient — nothing is published until this is on. */}
        <Show when={me() != null}>
          <div class={styles.accountField}>
            <MercuryCheckbox
              checked={optIn()}
              disabled={busy()}
              testId="leaderboard-optin"
              onChange={(next) => void setLeaderboardOptIn(next)}
            >
              {ACCOUNT_SECTION.onBoard}
            </MercuryCheckbox>
            <p class={styles.fieldHint}>{ACCOUNT_SECTION.onBoardNote}</p>
          </div>
        </Show>

        {/* Product updates. Only for a real account: a device identity has no
            address to send anything to. Worded as the sign-up sheet's box is,
            and with no promise of how often: the consent wording history is
            in docs/plans/newsletter-registered-users.md. */}
        <Show when={me() != null && isUpgraded()}>
          <div class={styles.accountField}>
            <MercuryCheckbox
              checked={wantsUpdates()}
              disabled={busy()}
              testId="newsletter-optin"
              onChange={(next) => void setWantsUpdates(next)}
            >
              {ACCOUNT_SECTION.news}
            </MercuryCheckbox>
            <p class={styles.fieldHint}>{ACCOUNT_SECTION.newsNote}</p>
          </div>
        </Show>

        <Show when={me() != null && isUpgraded()}>
          <PracticeMailRow
            on={me()?.user.practiceMailOptIn === true}
            disabled={busy()}
            refresh={refreshMe}
          />
        </Show>

        {/* Where this account is signed in. Only for a real account: a
            lazily provisioned device identity has exactly one session by
            construction, and listing it would be a list of itself. */}
        <Show when={me() != null && isUpgraded()}>
          <div class={styles.accountField}>
            <SessionList />
          </div>
        </Show>

        {/* Where a block made from a board is undone: the singer sheet says
            "Settings, Blocked singers". Blocks are a registered account's. */}
        <Show when={me() != null && isUpgraded()}>
          <div class={styles.accountField}>
            <BlockedSingersList />
          </div>
        </Show>

        {/* A second factor needs a password (or Google) to be a second OF —
            a device identity has no first factor to add one to. Same gate as
            the device list above, for the same reason. */}
        {/* Unconfirmed email: the banner's Resend, kept where it can always
            be found once the banner has been dismissed. */}
        <Show
          when={
            me()?.user.authProvider === 'password' &&
            me()?.user.emailVerified === false &&
            me()?.user.email != null
          }
        >
          <div class={styles.accountField}>
            <EmailVerificationRow email={me()!.user.email!} />
          </div>
        </Show>

        <Show when={me() != null && isUpgraded()}>
          <div class={styles.accountField}>
            <TwoFactorSettings />
          </div>
        </Show>

        {/* Passkeys. The component hides itself where the deployment has no
            relying-party id or the browser has no authenticator, so this gate
            only has to say "a real account". */}
        <Show when={me() != null && isUpgraded()}>
          <div class={styles.accountField}>
            <PasskeySettings />
          </div>
        </Show>

        {/* Account erasure lives in the Danger Zone card below (see
            DeleteAccountRow) with the other destructive actions. */}
      </Show>

      {/* The other half of onboarding's promise: what an account keeps. */}
      <VoiceSection signedIn={isUpgraded()} />
      {/* Say hello — outside the cloud-configured gate on purpose: reaching a
          human never depended on having an account. */}
      <div class={styles.helloBlock} data-testid="say-hello">
        <span class={styles.helloTitle}>{ACCOUNT_SECTION.hello}</span>
        <p class={styles.helloText}>{ACCOUNT_SECTION.helloNote}</p>
        <div class={styles.helloLinks}>
          {/* First, because it is the only one that costs nothing to use:
              anonymous, no account, no email address revealed. */}
          <button
            class={styles.helloLink}
            type="button"
            onClick={openFeedbackSurvey}
            data-testid="say-hello-feedback"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
              <path
                fill="currentColor"
                d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM7 9h10v2H7V9zm6 5H7v-2h6v2zm4-6H7V6h10v2z"
              />
            </svg>
            {ACCOUNT_SECTION.feedback}
          </button>
          <a
            class={styles.helloLink}
            href={CONTACT_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="say-hello-contact"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
              <path
                fill="currentColor"
                d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"
              />
            </svg>
            {BLOCKED_LIST.contactUs}
          </a>
          <a
            class={styles.helloLink}
            href={GITHUB_NEW_ISSUE_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="say-hello-issue"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"
              />
            </svg>
            {ACCOUNT_SECTION.bug}
          </a>
          <a
            class={styles.helloLink}
            href="#/settings/credits"
            data-testid="say-hello-support"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              />
            </svg>
            {ACCOUNT_SECTION.support}
          </a>
        </div>
      </div>

      {/* Signing out is one press away from the button that shows who you
          are, and it drops a session mid-practice. The header already asks
          before doing it; this asks in the same words. */}
      <ConfirmDialog
        open={confirmingSignOut()}
        title={HEADER_ACCOUNT.question}
        message={HEADER_ACCOUNT.questionText}
        confirmLabel={HEADER_ACCOUNT.signOut}
        confirmIcon={<SignOutIcon />}
        onConfirm={handleLogout}
        onCancel={() => setConfirmingSignOut(false)}
      />
    </div>
  )
}
