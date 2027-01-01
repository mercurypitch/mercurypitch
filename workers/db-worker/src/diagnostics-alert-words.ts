// ============================================================
// Diagnostics alert words — what each finding of the sweep means, in a sentence
// ============================================================
//
// The mail of the diagnostics sweep leads with these: what happened and what
// to do about it, if anything. The check's own name and numbers follow for
// whoever looks into it (diagnostics-sweep.ts).

import type { AlertCandidate } from './diagnostics-cloudflare'

/** Leads the alert name of a check that could not be run. */
export const CHECK_ERROR_PREFIX = 'sweep_check_error:'

interface CheckWords {
  /** The check found something. Absent for the two that never mail a find. */
  found?: string
  /** What the check watches, for the mail that says it could not be run. */
  watches: string
  /** Where it asks. */
  asks: 'database' | 'cloudflare'
}

const CHECK_WORDS: Readonly<Record<string, CheckWords>> = {
  purchase_without_billing_event: {
    found:
      "Credits were added for a purchase, but the payment behind it isn't marked as finished: look it up in Stripe and see that it was paid.",
    watches: 'purchases without a finished payment',
    asks: 'database',
  },
  unverified_mfa_accounts: {
    found:
      "At least one account has a passkey or an authenticator app although its email address isn't confirmed, which shouldn't be possible: the place that turns them on needs a look.",
    watches: 'passkeys on accounts without a confirmed address',
    asks: 'database',
  },
  admin_key_under_strict: {
    found:
      "Someone used or tried the shared admin key, although only Cloudflare Access should open the admin pages: if it wasn't you or one of your scripts, replace the key.",
    watches: 'uses of the shared admin key',
    asks: 'database',
  },
  admin_refused_burst: {
    watches: 'refused admin requests',
    asks: 'database',
  },
  auth_ratelimit_surge: {
    watches: 'sign-in attempts over the limit',
    asks: 'database',
  },
  audit_log_sensitive_actions: {
    found:
      "A database was exported, restored or deleted in the Cloudflare account: if that was you or a release, there is nothing to do, otherwise Cloudflare's audit log says who it was.",
    watches: 'exports, restores and deletions of databases',
    asks: 'cloudflare',
  },
  d1_rows_read_spike: {
    found:
      "The database has read more rows today than this warning allows: Cloudflare's D1 page shows which query reads the most, and whether it should.",
    watches: 'how many rows the database reads in a day',
    asks: 'cloudflare',
  },
}

/** True whatever stopped the check, except that a refusal has its own: it
 *  doesn't pass by itself, and it has a repair. */
function couldNotRun(words: CheckWords, refused: boolean): string {
  const what = `The check for ${words.watches} couldn't be run, two sweeps in a row`
  if (words.asks === 'database') {
    return `${what}: open MercuryPitch and see that you can sign in. If you can, the check itself needs a look.`
  }
  return refused
    ? `${what}, because Cloudflare refused its read token: make a new one, or the check stays off.`
    : `${what}: nothing to do today, but if this mail comes again tomorrow, the check needs a look.`
}

/** One plain sentence for an alert: what it means, and what to do. */
export function alertMeaning(
  alert: Pick<AlertCandidate, 'name' | 'refused'>,
): string {
  const failed = alert.name.startsWith(CHECK_ERROR_PREFIX)
  const name = failed ? alert.name.slice(CHECK_ERROR_PREFIX.length) : alert.name
  // An audit log alert carries the entry's id behind the check's name.
  const words = CHECK_WORDS[name.split(':')[0] ?? '']
  const meaning =
    words !== undefined && failed
      ? couldNotRun(words, alert.refused === true)
      : words?.found
  return (
    meaning ??
    'The sweep found something it has no words for yet: the line below names it.'
  )
}

/** The body of the mail: each meaning once, its technical lines under it. */
export function alertMailLines(
  items: readonly AlertCandidate[],
  closing: string,
): string[] {
  const byMeaning = new Map<string, string[]>()
  for (const item of items) {
    const meaning = alertMeaning(item)
    const line = `- ${item.name}: count=${item.count}${(item.detail ?? '') === '' ? '' : ` (${item.detail})`}`
    byMeaning.set(meaning, [...(byMeaning.get(meaning) ?? []), line])
  }
  return [
    ...[...byMeaning].flatMap(([meaning, lines]) => [meaning, ...lines, '']),
    closing,
  ]
}
