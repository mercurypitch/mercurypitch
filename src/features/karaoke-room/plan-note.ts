// ============================================================
// The plan as the server last said it, for when it cannot be asked
// ============================================================
//
// Two moments need it. Signed out of an account, the server names nobody, so
// Settings and the onboarding say where the subscription is instead of "Not
// subscribed", and nobody is offered what their account already has
// (planSignedOut). And after a start with the server out of reach, the
// account that pays still reads what it has (planNoted, which karaokeSongs
// answers with until the server does).
//
// This phone keeps that the account has the subscription, and the day the
// paid month ends. Written with every answer about the songs
// (karaoke-songs.ts): an account without the subscription clears it.
// Somebody else signing in clears it as the server is asked about them, so a
// server that never answers leaves the last person's plan to nobody. Past
// the day nothing is claimed: whether the month was renewed is the server's
// to say. Where storage is blocked nothing is kept, and nothing is claimed.
//
// This phone's own (`mp:`), never synced.

import { needsSignIn } from '@/db/services/auth-service'
import { authVersion } from '@/db/services/user-service'

const KEY = 'mp:cloud-plan-note'

interface PlanNote {
  /** When the paid month ends; null for a subscription that has no end. */
  readonly until: string | null
  readonly who: string | null
}

/** What is kept, in a month already paid; null for nothing to claim. */
function readNote(): PlanNote | null {
  try {
    const kept = localStorage.getItem(KEY)
    if (kept === null) return null
    const note = JSON.parse(kept) as PlanNote
    const runs = note.until === null || Date.parse(note.until) > Date.now()
    return runs ? note : null
  } catch {
    // Blocked storage, or a value that is not ours.
    return null
  }
}

export function forgetPlan(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Blocked storage: nothing was kept.
  }
}

/** Keep how the plan of `who` stands, as the server just said it. */
export function notePlan(
  plan: { readonly subscribed: boolean; readonly renewsAt: string | null },
  who: string | null = null,
): void {
  if (!plan.subscribed) {
    forgetPlan()
    return
  }
  try {
    const note: PlanNote = { until: plan.renewsAt, who }
    localStorage.setItem(KEY, JSON.stringify(note))
  } catch {
    // Blocked storage: nothing is kept.
  }
}

/** The server is about to be asked about `who`: what is kept of anybody
 *  else is over. Signed out (null), the note is what there is to go by. */
export function forgetPlanOfOthers(who: string | null): void {
  if (who !== null && readNote()?.who !== who) forgetPlan()
}

/** The plan of `who` as the server last said it on this phone. Null where
 *  it said nothing of them, or the month is over. */
export function planNoted(
  who: string | null,
): { readonly renewsAt: string | null } | null {
  const note = who === null ? null : readNote()
  return note !== null && note.who === who ? { renewsAt: note.until } : null
}

/**
 * This phone is signed out of an account that has the subscription, in a
 * month already paid. Reactive on the session.
 */
export function planSignedOut(): boolean {
  authVersion()
  return needsSignIn() && readNote() !== null
}
