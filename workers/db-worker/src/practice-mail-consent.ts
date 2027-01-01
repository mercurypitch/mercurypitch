// ============================================================
// Practice-mail consent — who asked for mails about their practice
// ============================================================
//
// The stored answer and nothing else, apart from practice-mails.ts so that
// auth.ts can write the answer given at sign-up without an import cycle
// (newsletter-consent.ts does the same for product updates).

/** Where a yes was given. */
export type PracticeMailSource = 'signup' | 'home' | 'settings'

/** The most of the screen's words a yes keeps. */
const WORDS_MAX = 300

/** The words the yes was given to, or null when none came with it. */
export function consentWords(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const words = raw.replace(/\s+/g, ' ').trim().slice(0, WORDS_MAX)
  return words === '' ? null : words
}

/** Record a yes: when, where, and the words on the screen. */
export async function allowPracticeMails(
  db: D1Database,
  userId: string,
  source: PracticeMailSource,
  words: string,
): Promise<void> {
  const now = new Date().toISOString()
  await db
    .prepare(
      `UPDATE users
          SET practiceMailOptIn = 1,
              practiceMailOptInAt = ?,
              practiceMailOptInSource = ?,
              practiceMailOptInWords = ?,
              practiceMailPromptedAt = COALESCE(practiceMailPromptedAt, ?),
              updatedAt = ?
        WHERE id = ?`,
    )
    .bind(now, source, words, now, now, userId)
    .run()
}

/** Record a no. The yes before it keeps its time and its words. */
export async function stopPracticeMails(
  db: D1Database,
  userId: string,
): Promise<void> {
  const now = new Date().toISOString()
  await db
    .prepare(
      `UPDATE users
          SET practiceMailOptIn = 0,
              practiceMailOptOutAt = ?,
              practiceMailPromptedAt = COALESCE(practiceMailPromptedAt, ?),
              updatedAt = ?
        WHERE id = ?`,
    )
    .bind(now, now, now, userId)
    .run()
}

/** The register form showed the box, and it stayed empty: Home does not ask
 *  the same question again. */
async function markPracticeMailPrompted(
  db: D1Database,
  userId: string,
): Promise<void> {
  const now = new Date().toISOString()
  await db
    .prepare(
      `UPDATE users
          SET practiceMailPromptedAt = COALESCE(practiceMailPromptedAt, ?),
              updatedAt = ?
        WHERE id = ?`,
    )
    .bind(now, now, userId)
    .run()
}

/**
 * The register form's answer. Only a literal `true` with the words beside the
 * box is a yes; a literal `false` says the box was shown. Anything else, as
 * from a form without the box, leaves the question to Home.
 */
export async function recordSignUpPracticeMails(
  db: D1Database,
  userId: string,
  answer: { practiceMailOptIn?: unknown; practiceMailWords?: unknown },
): Promise<void> {
  const words = consentWords(answer.practiceMailWords)
  if (answer.practiceMailOptIn === true && words !== null) {
    await allowPracticeMails(db, userId, 'signup', words)
  } else if (answer.practiceMailOptIn === false) {
    await markPracticeMailPrompted(db, userId)
  }
}
