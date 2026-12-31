// ============================================================
// FriendCodePanel — share your code, redeem someone else's
// ============================================================
//
// Adding a friend used to mean finding them on the public leaderboard. That
// board is now opt-in and threshold-gated, so it is no longer a discovery
// surface: friends need their own way in. A short code covers how people
// actually share — read it out, paste it into a chat, or send the link that
// carries it.
//
// Registered accounts only. An anonymous identity disappears with a cleared
// browser, and a dead entry in someone else's friend list is worse than no
// entry at all.

import type { Component } from 'solid-js'
import { createSignal, onMount, Show } from 'solid-js'
import { Copy, UserPlus } from '@/components/icons'
import type { RedeemResult } from '@/db/services/follow-service'
import { formatFriendCode, friendInviteUrl, getMyFriendCode, redeemFriendCode, } from '@/db/services/follow-service'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { failureLine } from '@/lib/no-answer-copy'
import { takePendingFriendCode } from '@/lib/pending-friend-code'
import { showNotification } from '@/stores/notifications-store'
import { openAuthModal } from '@/stores/ui-store'
import styles from './FriendCodePanel.module.css'
import { FRIENDS } from './friends.messages'

interface FriendCodePanelProps {
  /** Called after a successful redeem so the caller can refresh its list. */
  onFriendAdded?: () => void
}

/**
 * Pull `?add=CODE` out of the hash route (`#/leaderboard?add=K7QM2X4B`).
 * Invite links land here, so the code is prefilled rather than retyped.
 */
function codeFromHash(): string {
  const hash = window.location.hash
  const q = hash.indexOf('?')
  if (q === -1) return ''
  return new URLSearchParams(hash.slice(q + 1)).get('add') ?? ''
}

/** Why the friend was not added, in the language of the moment. */
function lineOf({ error, why }: RedeemResult): string {
  return typeof why === 'string'
    ? FRIENDS.stopped(why)
    : failureLine(why ?? new Error(error), FRIENDS.notAdded)
}

const WebFriendCodePanel: Component<FriendCodePanelProps> = (props) => {
  const [myCode, setMyCode] = createSignal<string | null>(null)
  const [entry, setEntry] = createSignal('')
  const [busy, setBusy] = createSignal(false)
  const [refused, setRefused] = createSignal<RedeemResult | null>(null)
  const error = (): string => {
    const result = refused()
    return result === null ? '' : lineOf(result)
  }

  onMount(() => {
    void (async () => {
      setMyCode(await getMyFriendCode())
      // Invite links arrive two ways: the raw hash query (when this panel
      // mounts before the router canonicalises it away) and the stash that
      // parseHash fills for exactly that erasure. Check both.
      const invited = codeFromHash() || (takePendingFriendCode() ?? '')
      if (invited !== '') {
        // Prefill rather than auto-redeem: following someone is a real
        // action, and a link shouldn't perform it just by being opened.
        setEntry(formatFriendCode(invited))
      }
    })()
  })

  async function copy(text: string, what: 'code' | 'link'): Promise<void> {
    try {
      await navigator.clipboard.writeText(text)
      showNotification(FRIENDS.copied(what), 'info')
    } catch {
      // Clipboard is permission-gated and blocked outright in some contexts;
      // the code is selectable, so say so instead of failing silently. In
      // English: no message may hold a dash (lib/i18n/catalog-rules.ts).
      showNotification(
        what === 'code'
          ? "Couldn't copy — select the code"
          : "Couldn't copy — select the invite link",
        'warning',
      )
    }
  }

  async function add(): Promise<void> {
    const code = entry().trim()
    if (code === '' || busy()) return
    setBusy(true)
    setRefused(null)
    try {
      const result = await redeemFriendCode(code)
      if (!result.ok) {
        setRefused(result)
        return
      }
      setEntry('')
      showNotification(
        result.displayName != null && result.displayName !== ''
          ? FRIENDS.added({ name: result.displayName })
          : FRIENDS.addedNoName,
        'success',
      )
      props.onFriendAdded?.()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div class={styles.panel} data-testid="friend-code-panel">
      <Show
        when={myCode() != null}
        fallback={
          /* This was one long sentence explaining why anonymous profiles
             can't hold a friend code, and then left the reader to go find
             the sign-in themselves. The reason is a footnote; the door is
             the point. */
          <div class={styles.signin} data-testid="friend-code-signin">
            <div class={styles.signinCopy}>
              <span class={styles.signinTitle}>{FRIENDS.accountTitle}</span>
              <span class={styles.signinWhy}>{FRIENDS.accountWhy}</span>
            </div>
            <button
              class={styles.primary}
              onClick={() => openAuthModal('register')}
              data-testid="friend-code-signin-cta"
            >
              <UserPlus /> {FRIENDS.createAccount}
            </button>
          </div>
        }
      >
        <div class={styles.row}>
          <span class={styles.label}>{FRIENDS.yourCode}</span>
          <div class={styles.controls}>
            <span class={styles.code} data-testid="my-friend-code">
              {formatFriendCode(myCode() ?? '')}
            </span>
            <button
              class={styles.button}
              onClick={() =>
                void copy(formatFriendCode(myCode() ?? ''), 'code')
              }
              data-testid="copy-code"
            >
              <Copy /> {FRIENDS.copyCode}
            </button>
            <button
              class={styles.button}
              onClick={() => void copy(friendInviteUrl(myCode() ?? ''), 'link')}
              data-testid="copy-invite"
            >
              <Copy /> {FRIENDS.copyLink}
            </button>
          </div>
        </div>

        <div class={styles.row}>
          <span class={styles.label}>{FRIENDS.addTitle}</span>
          <div class={styles.controls}>
            <input
              class={styles.input}
              type="text"
              placeholder="XXXX-XXXX"
              aria-label={FRIENDS.codeField}
              autocomplete="off"
              autocapitalize="characters"
              spellcheck={false}
              maxLength={9}
              value={entry()}
              disabled={busy()}
              data-testid="friend-code-input"
              onInput={(e) => setEntry(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void add()
              }}
            />
            <button
              class={styles.primary}
              onClick={() => void add()}
              disabled={busy() || entry().trim() === ''}
              data-testid="add-friend"
            >
              <UserPlus /> {FRIENDS.add}
            </button>
          </div>
          <Show when={error() !== ''}>
            <p class={styles.error} data-testid="friend-code-error">
              {error()}
            </p>
          </Show>
        </div>
      </Show>
    </div>
  )
}

/**
 * The website's leaderboard has it. A native build never opens that page (it
 * has a Leagues screen of its own), but App.tsx compiles it in, so there the
 * constant leaves nothing of the panel, nor of its words
 * (src/lib/native-build.ts).
 */
export const FriendCodePanel: Component<FriendCodePanelProps> = IS_NATIVE_BUILD
  ? () => null
  : WebFriendCodePanel
