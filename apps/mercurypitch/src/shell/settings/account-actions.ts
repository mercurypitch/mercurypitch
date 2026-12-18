// ============================================================
// Account actions — what the Account screens change
// ============================================================
//
// The name, product news and sign-out, each through the service the web's
// account section already uses, so the account ends up exactly as the web
// would leave it. Every change reads the account again afterwards: the card
// shows what the server holds, never what was only asked for.
//
// Each is a press on an Account screen, so the request that starts it goes as
// the singer's, even while the API is out of reach (api-reachability.ts).
// Its answer opens the way for the writes after it.

import { getDb } from '@/db'
import type { UserProfile } from '@/db/entities'
import { isRegisteredProvider, logout, storedTokenProvider, } from '@/db/services/auth-service'
import { setNewsletterOptIn } from '@/db/services/newsletter-service'
import { getUserId } from '@/db/services/user-service'
import { signOutOfGoogle } from '@/features/account/native-sign-in'
import { grantBoardConsent, revokeBoardConsent, } from '@/features/challenges/board-consent'
import { showNotification } from '@/stores/notifications-store'
import { ACCOUNT } from './account.messages'
import { forgetAccountFill } from './account-fill'
import { forgetAccountCard, keepBoardsAnswer, refreshAccount, } from './account-state'

/**
 * The profile's display name: the one leaderboards and shared content show.
 * Written the way the web's account section writes it, to the profile row
 * whose id is the account's. Throws when the write fails.
 */
export async function saveAccountName(name: string): Promise<void> {
  const db = await getDb()
  const profiles = db.getRepository<UserProfile>('userProfiles')
  const userId = getUserId()
  if ((await profiles.findById(userId, { userAction: true })) != null) {
    await profiles.update(userId, { displayName: name })
  } else {
    await profiles.create({
      displayName: name,
      joinDate: new Date().toISOString(),
      lastPracticeDate: null,
      currentStreak: 0,
    })
  }
  await refreshAccount()
}

/** Product news by email, on or off. Throws when the account refuses. */
export async function setProductNews(on: boolean): Promise<void> {
  await setNewsletterOptIn(on)
  await refreshAccount()
}

/**
 * The singer's name on public boards, on or off: one consent for every
 * board, Leagues and Legends and the leaderboard alike (board-consent.ts).
 * Throws when it could not be stored.
 */
export async function setPublicBoards(on: boolean): Promise<void> {
  const pressed = { userAction: true }
  const stored = on
    ? await grantBoardConsent(pressed)
    : await revokeBoardConsent(pressed)
  if (!stored) throw new Error(ACCOUNT.boardsNotSaved)
  keepBoardsAnswer(on)
  await refreshAccount()
}

/**
 * Sign this phone out (REQ-NAM-054). Only this phone's session ends: the
 * token goes, and the card the phone kept for the account with it. Every
 * record on the phone stays.
 *
 * Then the phone signs out of Google too, so the next "Continue with Google"
 * shows the sheet instead of restoring this singer (native-sign-in.ts). It
 * runs for every account session, not only a token that says 'google': a
 * Google sign-in that reaches an existing account by its address gets a token
 * naming the account's first provider (the Worker's handleGoogle issues it
 * with `row.authProvider`), so 'password' or 'apple' does not mean the Google
 * SDK is idle. An anonymous identity has no sign-out to offer and is left
 * alone. The provider is read before `logout()` clears the token, and the
 * app's own sign-out never waits on the plugin.
 */
export function signOutHere(): void {
  const hadAccount = isRegisteredProvider(storedTokenProvider())
  logout()
  forgetAccountCard()
  forgetAccountFill()
  showNotification(ACCOUNT.signedOut, 'info')
  if (hadAccount) void signOutOfGoogle()
}
