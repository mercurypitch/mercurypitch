// ── Supporter perks ──────────────────────────────────────────────────
// Cosmetic unlocks granted to donors (Mercury Rooms editions, etc.).
//
// Grants live in the SHARED perks database (Env.PERKS_DB): one D1 bound
// to both dev and prod so a perk is published once per person. Rows are
// keyed by email because the two environments have separate user-id
// spaces — see migrations-perks/0001_perkGrants.sql for the full
// rationale. Granting/revoking is operator-side only for now
// (dotfiles grant-perks.sh + companyReportViewer); the worker exposes
// just the read path plus the account-deletion purge.

import { BACKGROUND_PERK_IDS } from '../../../src/lib/backgrounds/background-catalog'
import type { Env } from './auth'

/** Catalog of grantable perk ids shared with the app background registry. */
export const PERK_IDS = BACKGROUND_PERK_IDS

export type PerkId = (typeof PERK_IDS)[number]

/**
 * Active perk ids for a signed-in user, resolved via their verified account
 * email. A working session is not proof of mailbox ownership: password
 * accounts are usable before email verification, so an unverified address
 * must never claim an email-keyed grant. Returns [] when no verified email or
 * grant exists, or when the shared perks binding is absent/unavailable.
 */
export async function getPerksForUser(
  env: Env,
  userId: string,
): Promise<string[]> {
  const known = new Set<string>(PERK_IDS)
  let managed: string[] = []
  try {
    const rows = await env.DB.prepare(
      `SELECT p.perkId
         FROM managedTestAccountPerks p
         JOIN managedTestAccounts m ON m.userId = p.userId
        WHERE p.userId = ?1
          AND m.revokedAt IS NULL
          AND m.expiresAt > ?2
          AND p.expiresAt > ?2`,
    )
      .bind(userId, new Date().toISOString())
      .all<{ perkId: string }>()
    managed = (rows.results ?? [])
      .map((row) => row.perkId)
      .filter((id) => known.has(id))
  } catch {
    // Migration lag/local bootstrap: shared perks can still resolve below.
  }

  if (!env.PERKS_DB) return managed
  const user = await env.DB.prepare(
    'SELECT email, emailVerified FROM users WHERE id = ?',
  )
    .bind(userId)
    .first<{ email: string | null; emailVerified: number }>()
  if (!user?.email || user.emailVerified !== 1) return managed
  try {
    const rows = await env.PERKS_DB.prepare(
      'SELECT perkId FROM perkGrants WHERE email = ?1 AND revokedAt IS NULL',
    )
      .bind(user.email)
      .all<{ perkId: string }>()
    // Filter to the catalog rather than returning whatever is in the
    // row. Granting is a shell script typing a string by hand, so a typo
    // would otherwise publish a perk id nothing can render — and the
    // client would have no way to tell that from a real one.
    const shared = (rows.results ?? [])
      .map((r) => r.perkId)
      .filter((id) => known.has(id))
    return [...new Set([...managed, ...shared])]
  } catch {
    // Shared DB unreachable — cosmetic feature, degrade to none.
    return managed
  }
}

export interface PerkGrantSnapshotRow {
  id: string
  email: string
  perkId: string
  source: string
  note: string | null
  grantedAt: string
  revokedAt: string | null
}

/** Shared perkGrants live on one database across environments. Purge only on
 *  the production API origin so dev, local wrangler dev, previews, or unset
 *  origins leave shared grants intact. */
export function shouldPurgeSharedPerks(env: Env): boolean {
  if (env.PR_PREVIEW === 'true') return false
  return (env.PUBLIC_API_ORIGIN ?? '').trim() === 'https://api.mercurypitch.com'
}

/** Account deletion: drop every shared grant, returning a full-row snapshot
 *  that can be restored if a withdrawal hold or DB error aborts erasure.
 *  Throws if the snapshot read or delete fails so deletion answers 503. */
export async function purgePerksByEmail(
  env: Env,
  email: string | null,
): Promise<PerkGrantSnapshotRow[]> {
  if (!email) return []
  if (!env.PERKS_DB) throw new Error('Shared perks database unavailable')
  const deleted = await env.PERKS_DB.prepare(
    'DELETE FROM perkGrants WHERE email = ?1 RETURNING id, email, perkId, source, note, grantedAt, revokedAt',
  )
    .bind(email)
    .all<PerkGrantSnapshotRow>()
  return deleted.results ?? []
}

export async function restorePerksSnapshot(
  env: Env,
  rows: PerkGrantSnapshotRow[],
): Promise<void> {
  if (rows.length === 0 || !env.PERKS_DB) return
  await env.PERKS_DB.batch(
    rows.map((row) =>
      env
        .PERKS_DB!.prepare(
          'INSERT OR IGNORE INTO perkGrants (id, email, perkId, source, note, grantedAt, revokedAt) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)',
        )
        .bind(
          row.id,
          row.email,
          row.perkId,
          row.source,
          row.note,
          row.grantedAt,
          row.revokedAt,
        ),
    ),
  )
}
