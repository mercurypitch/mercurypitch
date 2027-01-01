// ============================================================
// AccountScreen — what an account adds, or who is signed in
// ============================================================
//
// Pushed from Settings' first row (and from More's Account tile, which
// lands here with Settings under it). Signed out, it says what an account
// is for and what stays on the phone either way, and opens the sign-in
// sheet. Signed in, it shows who, and how they sign in, then the account's
// own settings: the name, two-step sign-in, the devices, product news, and
// Sign out (S6 step 4).
//
// Signed in is the TOKEN's answer (account-state.ts), never the server's:
// with no network this screen says the account could not be reached, keeps
// the card the phone already had, and offers to try again. It never says
// "signed out" for a phone that is not (S6 audit D1, REQ-NAM-049). What
// needs the server waits for it: those rows appear once the account has
// answered, and not before (4g).
//
// A sign-in from here replaces the signed-out view, its Sign in with it,
// so the sign-in sheet has no button to give the focus back to: the
// account's name takes it.

import type { JSX } from 'solid-js'
import { createEffect, createSignal, on, onCleanup, onMount, Show, } from 'solid-js'
import type { TwofaStatus } from '@/db/services/auth-mfa-service'
import { fetchTwofaStatus } from '@/db/services/auth-mfa-service'
import { needsSignIn } from '@/db/services/auth-service'
import type { AuthSession } from '@/db/services/auth-sessions-service'
import { fetchSessions } from '@/db/services/auth-sessions-service'
import { authVersion } from '@/db/services/user-service'
import { deviceNoun } from '@/lib/device-noun'
import { focusLost } from '@/lib/focus-lost'
import { failureLine } from '@/lib/no-answer-copy'
import { showNotification } from '@/stores/notifications-store'
import { isApplePrivateRelayAddress } from '../../../../../workers/db-worker/src/apple-relay'
import { AccountIcon, BlockIcon, CopyIcon, MailIcon, PersonIcon, PhoneIcon, ShieldIcon, SignOutIcon, TrophyIcon, WarnIcon, } from '../icons'
import { pushScreen } from '../run-shell-store'
import { ACCOUNT } from './account.messages'
import { setProductNews, setPublicBoards, signOutHere } from './account-actions'
import { ACCOUNT_OFFLINE, ACCOUNT_SIGNED_OUT, ACCOUNT_SIGNED_OUT_HERE, SIGN_OUT_QUESTION, takesStayHere, TWO_STEP, } from './account-copy'
import { accountCard, accountDisplayName, accountProviderLine, accountReach, accountSignedIn, refreshAccount, } from './account-state'
import { AccountFillNote } from './AccountFillNote'
import { AccountPromises } from './AccountPromises'
import { copyText } from './copy-text'
import { askSettings } from './settings-alert'
import { AccountAvatar, SettingsGroup, SettingsRow } from './SettingsList'
import { SettingsSwitch } from './SettingsSwitch'
import { openSignIn, signInOpen } from './sign-in-state'
import { VoiceprintAskNote } from './VoiceprintAsk'

function NoAccount(): JSX.Element {
  // An account signed out on this phone gets its own card: the history is
  // not shown rather than gone (REQ-NAM-054). `authVersion` makes the flag,
  // which lives in storage, as current as the token it goes with.
  const card = () => {
    authVersion()
    return needsSignIn() ? ACCOUNT_SIGNED_OUT_HERE : ACCOUNT_SIGNED_OUT
  }
  return (
    <div class="mp-account-none">
      <div class="mp-set-card" data-account-card="none">
        <div class="mp-set-card__row">
          <span class="mp-set-avatar">
            <AccountIcon size={22} />
          </span>
          <div class="mp-set-card__text">
            <strong>{card().title}</strong>
            <span>{card().body}</span>
          </div>
        </div>
      </div>
      <AccountPromises title={ACCOUNT.addsTitle} />
      <p class="mp-set__caption">{takesStayHere()}</p>
      <button
        type="button"
        class="mp-set-button"
        data-testid="account-sign-in"
        onClick={openSignIn}
      >
        {ACCOUNT.signInOrCreate}
      </button>
    </div>
  )
}

function IdentityCard(): JSX.Element {
  const relayAddress = (): string | null => {
    const email = accountCard()?.email ?? ''
    return isApplePrivateRelayAddress(email) ? email : null
  }

  async function copyAddress(address: string): Promise<void> {
    if (await copyText(address)) {
      showNotification(ACCOUNT.addressCopied, 'info')
    } else {
      showNotification(ACCOUNT.copyFailed, 'warning')
    }
  }

  return (
    <div class="mp-set-card" data-account-card="held">
      <div class="mp-set-card__row">
        <AccountAvatar large />
        <div class="mp-set-card__text">
          {/* Where Try again hands focus once the account answers. */}
          <strong data-account-focus="" tabindex="-1">
            {accountDisplayName()}
          </strong>
          <Show when={accountCard()?.email}>
            {(email) => <span class="mp-set-card__email">{email()}</span>}
          </Show>
          <span class="mp-set-card__provider">{accountProviderLine()}</span>
        </div>
      </div>
      {/* Apple minted this address and the singer never typed it, yet an
          emailed code to it is the only way in where there is no Apple
          sheet (4c). */}
      <Show when={relayAddress()}>
        {(address) => (
          <>
            <p class="mp-set-card__note" data-testid="account-relay-note">
              {ACCOUNT.relayNote}
            </p>
            <button
              type="button"
              class="mp-set-button mp-set-button--secondary mp-set-button--small mp-set-card__action"
              data-testid="account-copy-address"
              onClick={() => void copyAddress(address())}
            >
              <CopyIcon size={18} />
              {ACCOUNT.copyAddress}
            </button>
          </>
        )}
      </Show>
    </div>
  )
}

/** "This phone and 1 other", from the account's sessions. */
export function devicesLine(sessions: readonly AuthSession[]): string {
  const others = sessions.filter((session) => !session.current).length
  const noun = deviceNoun()
  if (others === 0) return ACCOUNT.devicesHere(noun)
  if (noun === 'iPad') return ACCOUNT.devicesIpad(others)
  if (noun === 'tablet') return ACCOUNT.devicesTablet(others)
  return ACCOUNT.devicesPhone(others)
}

/** The rows that need the server: drawn once the account has answered. */
function AccountSettings(): JSX.Element {
  const [twoStep, setTwoStep] = createSignal<TwofaStatus | null>(null)
  const [sessions, setSessions] = createSignal<AuthSession[] | null>(null)
  // The answer asked for, while the account is being told. Null otherwise,
  // when the switch shows what the account holds.
  const [newsAsked, setNewsAsked] = createSignal<boolean | null>(null)
  // The same for public boards.
  const [boardsAsked, setBoardsAsked] = createSignal<boolean | null>(null)
  // Why the last switch went back, read where it is drawn.
  const [failure, setFailure] = createSignal<{ line: () => string } | null>(
    null,
  )
  let live = true
  onCleanup(() => {
    live = false
  })

  // Each read on its own: a server without two-step sign-in, or a list that
  // cannot be read, leaves its row out (REQ-NAM-028) and the rest standing.
  onMount(() => {
    void fetchTwofaStatus()
      .then((status) => {
        if (live) setTwoStep(status)
      })
      .catch(() => undefined)
    void fetchSessions()
      .then((list) => {
        if (live) setSessions(list)
      })
      .catch(() => undefined)
  })

  const devicesSub = (): string | undefined => {
    const list = sessions()
    return list === null ? undefined : devicesLine(list)
  }

  const newsOn = (): boolean =>
    newsAsked() ?? accountCard()?.newsletter === true

  async function changeNews(next: boolean): Promise<void> {
    if (newsAsked() !== null) return
    setFailure(null)
    setNewsAsked(next)
    try {
      await setProductNews(next)
      showNotification(next ? ACCOUNT.newsOn : ACCOUNT.newsOff, 'info')
    } catch (err) {
      // The switch goes back to what the account holds: a switch showing an
      // answer the account never took is worse than an error line.
      if (live) {
        setFailure({ line: () => failureLine(err, ACCOUNT.boardsNotSaved) })
      }
    } finally {
      if (live) setNewsAsked(null)
    }
  }

  const boardsOn = (): boolean =>
    boardsAsked() ?? accountCard()?.boards === true

  async function changeBoards(next: boolean): Promise<void> {
    if (boardsAsked() !== null) return
    setFailure(null)
    setBoardsAsked(next)
    try {
      await setPublicBoards(next)
      showNotification(next ? ACCOUNT.boardsOn : ACCOUNT.boardsOff, 'info')
    } catch {
      if (live) setFailure({ line: () => ACCOUNT.boardsNotSaved })
    } finally {
      if (live) setBoardsAsked(null)
    }
  }

  return (
    <>
      <SettingsGroup>
        <SettingsRow
          id="account-name"
          icon={<PersonIcon />}
          label={ACCOUNT.name}
          value={accountCard()?.name ?? ''}
          onPress={() => {
            pushScreen('account-name')
          }}
        />
        <Show when={twoStep()?.available === true ? twoStep() : null}>
          {(status) => (
            <SettingsRow
              id="two-step"
              icon={<ShieldIcon />}
              label={TWO_STEP.label}
              sub={status().enabled ? TWO_STEP.onSub : TWO_STEP.offSub}
              value={status().enabled ? ACCOUNT.on : ACCOUNT.off}
            />
          )}
        </Show>
        <SettingsRow
          id="devices"
          icon={<PhoneIcon />}
          label={ACCOUNT.devices}
          sub={devicesSub()}
          onPress={() => {
            pushScreen('devices')
          }}
        />
        {/* Where a block made from a board is undone (the singer sheet
            says so: "Settings, Blocked singers"). */}
        <SettingsRow
          id="blocked-singers"
          icon={<BlockIcon />}
          label={ACCOUNT.blocked}
          onPress={() => {
            pushScreen('blocked-singers')
          }}
        />
        <SettingsRow
          id="product-news"
          icon={<MailIcon />}
          label={ACCOUNT.news}
          accessory={
            <SettingsSwitch
              checked={newsOn()}
              label={ACCOUNT.news}
              disabled={newsAsked() !== null}
              testId="account-news"
              onChange={(next) => void changeNews(next)}
            />
          }
        />
        {/* One consent for every board: Leagues, Legends and the
            leaderboard (board-consent.ts). Off, the name leaves them all,
            past podiums included. */}
        <SettingsRow
          id="public-boards"
          icon={<TrophyIcon />}
          label={ACCOUNT.boards}
          sub={ACCOUNT.boardsSub}
          accessory={
            <SettingsSwitch
              checked={boardsOn()}
              label={ACCOUNT.boards}
              disabled={boardsAsked() !== null}
              testId="account-boards"
              onChange={(next) => void changeBoards(next)}
            />
          }
        />
      </SettingsGroup>
      <Show when={failure()}>
        {(failed) => (
          <p class="mp-set__error" role="alert" data-testid="account-error">
            {failed().line()}
          </p>
        )}
      </Show>
    </>
  )
}

function SignedIn(): JSX.Element {
  const unreachable = (): boolean => accountReach() === 'unreachable'
  /**
   * Try again's read is out. Its note and its button stay until the read
   * lands: a button taken away, or `disabled`, drops the focus it has.
   */
  const [retrying, setRetrying] = createSignal(false)
  let root: HTMLDivElement | undefined
  const retry = (): void => {
    if (retrying()) return
    setRetrying(true)
    void refreshAccount({ userAction: true }).finally(() => {
      setRetrying(false)
      if (accountReach() === 'unreachable') return
      root?.querySelector<HTMLElement>('[data-account-focus]')?.focus()
    })
  }
  // The server's rows, once the account has answered at least once while
  // this screen is up. A later failed read keeps them: they were real.
  const [answered, setAnswered] = createSignal(false)
  createEffect(
    on(accountReach, (reach) => {
      if (reach === 'ok') setAnswered(true)
    }),
  )

  return (
    <div class="mp-set__cols" ref={root}>
      <div class="mp-set__col">
        <Show when={unreachable() || retrying()}>
          <div
            class="mp-set-note mp-set-note--warn"
            role="status"
            data-testid="account-offline"
          >
            <WarnIcon size={20} />
            <p>
              <strong>{ACCOUNT_OFFLINE.title}</strong> {ACCOUNT_OFFLINE.body}
            </p>
          </div>
        </Show>
        {/* Once, after a sign-in to an account that already existed (4b):
            what arrived. Not while the account cannot be reached, whose
            own note already says so. */}
        <Show when={!unreachable()}>
          <AccountFillNote />
        </Show>
        {/* This phone's voiceprints the account could still add: the way
            back for anyone who said Not now to the ask. */}
        <VoiceprintAskNote />
        <IdentityCard />
        <Show when={unreachable() || retrying()}>
          <button
            type="button"
            class="mp-set-button mp-set-button--secondary"
            data-testid="account-retry"
            aria-disabled={retrying() ? 'true' : undefined}
            onClick={retry}
          >
            {ACCOUNT.tryAgain}
          </button>
        </Show>
      </div>
      <div class="mp-set__col">
        <Show when={answered() && !unreachable()}>
          <AccountSettings />
        </Show>
        {/* Local, so never waiting on the server: only this phone's session
            ends (REQ-NAM-054). */}
        <button
          type="button"
          class="mp-set-button mp-set-button--secondary"
          data-testid="account-sign-out"
          onClick={() => {
            askSettings({
              title: SIGN_OUT_QUESTION.title,
              text: SIGN_OUT_QUESTION.text,
              confirmLabel: SIGN_OUT_QUESTION.confirm,
              onConfirm: signOutHere,
            })
          }}
        >
          <SignOutIcon size={20} />
          {ACCOUNT.signOut}
        </button>
      </div>
    </div>
  )
}

export function AccountScreen(): JSX.Element {
  let root: HTMLDivElement | undefined
  onMount(() => {
    if (accountSignedIn()) void refreshAccount()
  })
  // The sign-in sheet closed on an account: its way back went with the
  // signed-out view, so the account's name takes the focus.
  createEffect(
    on(
      signInOpen,
      (open) => {
        if (open) return
        queueMicrotask(() => {
          if (!accountSignedIn() || !focusLost()) return
          root?.querySelector<HTMLElement>('[data-account-focus]')?.focus()
        })
      },
      { defer: true },
    ),
  )

  return (
    <div class="mp-set" data-testid="account-screen" ref={root}>
      <Show when={accountSignedIn()} fallback={<NoAccount />}>
        <SignedIn />
      </Show>
    </div>
  )
}
