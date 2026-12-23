// ============================================================
// launch-offer — the launch gift claimed on confirmation
// ============================================================
//
// While a promo code is featured (GET /api/billing/promo/featured), an
// account claims it the moment its email is confirmed: nobody has to find the
// Promo pill, open Settings and press Claim (owner decision D2, 9 Oct 2026).
// claimLaunchGift is called wherever `users.emailVerified` becomes 1 in
// auth.ts:
//
//   - the emailed confirm link (handleVerifyEmail);
//   - a mailed sign-in code typed by an unconfirmed account
//     (handleEmailCodeVerify);
//   - a sign-up code, which creates a confirmed account (finishSignUpCode);
//   - the password-reset link, which proves the inbox too
//     (handleResetPassword);
//   - Google and Apple, when they create or upgrade an account with a
//     verified address (resolveFederatedUser, steps 3 and 4).
//
// Not on Apple's "email-enabled" notification: that turns relay forwarding
// back on for an address confirmed long before, and is no sign-up.
//
// Accounts confirmed before this shipped keep the one-click Claim card in
// Settings › Credits; nothing here reaches back for them.
//
// Best-effort and silent, like the welcome mail: a claim that fails must
// never fail the sign-in it rides on. The singer learns about it in the app
// (an in-app message, never a mail: D7), which reads the claim from
// GET /api/billing/me.
//
// ── The native app's launch gift (S7b E6) ──
//
// An account made in the native app gets songs the app can spend, besides
// the featured code's credits, which are the web's (S7 D9). The gift is a
// row of its own beside the codes (APP_GIFT_ROW, 0074_app_launch_gift.sql),
// with its own days and its own cap, because the app launches when it does
// and not when the web's code runs. Its claim is a promo claim (claimPromo),
// so it is once per account and once per address, even after the account is
// deleted, and nobody gets it once it is closed or full. Never through a
// code anybody types (App Review 3.1.1): the row grants no credits, and
// POST /api/billing/promo/redeem redeems only rows that do.
//
// "Made in the app" is the request that makes the account coming from the
// app's own origin (signUpFrom): a sign-up code typed there, or Apple or
// Google creating the account, or upgrading the phone's anonymous identity.
// Confirming or signing in to an account made elsewhere is no sign-up, and
// the confirm link, the reset link and an existing account's sign-in code
// never pass it. APP_GIFT_SONGS says how many songs (appGiftSongs); unset,
// the gift is off. GET /api/billing/promo/featured says whether it is live
// (appGiftView), so the app only offers what an account would get.

import type { Env } from './auth'
import { spenderOf } from './app-songs'
import type { PromoRow } from './promo-claim'
import { claimPromo, PROMO_ROW_COLUMNS } from './promo-claim'
import type { PromoWindow } from './promo-rules'
import { promoRefusal } from './promo-rules'
import { isManagedTestEmail } from './testing-account-state'

/** The app's gift among the promo codes, as the migration names it. */
const APP_GIFT_ROW = 'app-gift-2027'

/** The rows a new account may claim from: the web's featured code, and the
 *  app's gift. Neither is checked to be open. */
export interface LaunchRows {
  featured: PromoRow | null
  appGift: PromoRow | null
}

/** Read both in one query. The gift is told by its id, so featuring its row
 *  by mistake offers the web nothing. */
export async function readLaunchRows(db: D1Database): Promise<LaunchRows> {
  const { results } = await db
    .prepare(
      `SELECT ${PROMO_ROW_COLUMNS} FROM promoCodes WHERE featured = 1 OR id = ?`,
    )
    .bind(APP_GIFT_ROW)
    .all<PromoRow>()
  return {
    featured: results.find((row) => row.id !== APP_GIFT_ROW) ?? null,
    appGift: results.find((row) => row.id === APP_GIFT_ROW) ?? null,
  }
}

/** Whether the app's gift is open: a code's own rule, and a last day and a
 *  cap besides, which a code may go without. Each gift is separations
 *  somebody pays for, so a row opened by half stays closed. */
function appGiftOpen(gift: PromoWindow, now: Date): boolean {
  return (
    gift.expiresAt !== null &&
    gift.maxRedemptions !== null &&
    promoRefusal(gift, now) === null
  )
}

/** Where the request making an account came from. */
export type SignUpFrom = 'app' | 'web'

/** The native app, by its origin (the test the app's songs use), else the
 *  web. Only the request that creates the account asks. */
export function signUpFrom(request: Request): SignUpFrom {
  return spenderOf(request) === 'app' ? 'app' : 'web'
}

/** The most APP_GIFT_SONGS can grant: a guard against a typo, not a price. */
const APP_GIFT_MOST = 10

/** The songs the app's launch gift grants: APP_GIFT_SONGS, a whole number
 *  from 1 to 10. Anything else, unset included, is 0, and the gift is off. */
export function appGiftSongs(env: Pick<Env, 'APP_GIFT_SONGS'>): number {
  const raw = env.APP_GIFT_SONGS?.trim() ?? ''
  if (!/^\d+$/.test(raw)) return 0
  const songs = Number(raw)
  return songs <= APP_GIFT_MOST ? songs : 0
}

/** The app's launch gift as GET /api/billing/promo/featured reports it. */
export interface AppGiftView {
  /** The songs a new account made in the app gets. */
  songs: number
  /** When the gift ends. Null only in the shape, which builds already out
   *  read as "no end": an open gift always has a last day. */
  endsAt: string | null
}

/** The gift while it is on and its own row is open at `now`, else null. */
export function appGiftView(
  env: Pick<Env, 'APP_GIFT_SONGS'>,
  gift: PromoWindow | null,
  now: Date,
): AppGiftView | null {
  const songs = appGiftSongs(env)
  if (songs === 0 || gift === null || !appGiftOpen(gift, now)) return null
  return { songs, endsAt: gift.expiresAt }
}

/** What a caller of claimLaunchGift knows about the claim. */
export interface LaunchGiftClaim {
  /** An inbox just proved, before `emailVerified` is written (the confirm
   *  link claims before its flag write). Every other caller leaves it out,
   *  and the stored flag decides. */
  provenEmail?: string
  /** Set by the routes that create an account: `app` adds the app's launch
   *  gift to the claim. Left out, the claim is the web's alone. */
  signUpFrom?: SignUpFrom
}

interface ClaimantRow {
  email: string | null
  emailVerified: number
  authProvider: string
}

/**
 * Claim the featured promo code for `userId`, if the code is open and the
 * account can have it; and the app's launch gift, on the same terms, when
 * the account was just made in the app (`claim.signUpFrom`). Two claims:
 * either can be closed, full or taken without the other. Never throws.
 */
export async function claimLaunchGift(
  env: Env,
  userId: string,
  claim: LaunchGiftClaim = {},
): Promise<void> {
  try {
    const account = await env.DB.prepare(
      'SELECT email, emailVerified, authProvider FROM users WHERE id = ?',
    )
      .bind(userId)
      .first<ClaimantRow>()
    const email = claimableEmail(account, claim.provenEmail)
    if (email === null) return

    const { featured, appGift } = await readLaunchRows(env.DB)
    const now = new Date()
    const singer = { userId, email }
    if (featured !== null && promoRefusal(featured, now) === null) {
      await claimOnConfirmation(env, featured, singer, now)
    }
    const songs = claim.signUpFrom === 'app' ? appGiftSongs(env) : 0
    if (songs > 0 && appGift !== null && appGiftOpen(appGift, now)) {
      await claimOnConfirmation(env, appGift, singer, now, songs)
    }
  } catch (err) {
    console.error(
      `[promo] claim on confirmation failed (non-fatal): ${String(err)}`,
    )
  }
}

/** One of the two claims, logged. It keeps its own failure, so the other is
 *  still made. */
async function claimOnConfirmation(
  env: Env,
  promo: PromoRow,
  singer: { userId: string; email: string },
  now: Date,
  songs = 0,
): Promise<void> {
  try {
    const outcome = await claimPromo(env, promo, singer, now, songs)
    const songsNote = songs > 0 ? `, ${songs} songs for the app` : ''
    console.log(
      `[promo] ${promo.code} on confirmation: ${outcome}${songsNote} (${singer.userId})`,
    )
  } catch (err) {
    console.error(
      `[promo] claim on confirmation failed (non-fatal): ${promo.code}, ${String(err)}`,
    )
  }
}

/** The confirmed address a claim may be made for, or null when there is
 *  none: no account, an anonymous one, a managed tester, or an address
 *  nobody has confirmed. */
function claimableEmail(
  account: ClaimantRow | null,
  provenEmail: string | undefined,
): string | null {
  if (account === null || account.email === null) return null
  if (account.authProvider === 'anonymous') return null
  if (isManagedTestEmail(account.email)) return null
  const proven =
    provenEmail !== undefined &&
    provenEmail.toLowerCase() === account.email.toLowerCase()
  return account.emailVerified === 1 || proven ? account.email : null
}
