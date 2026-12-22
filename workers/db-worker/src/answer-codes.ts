// ============================================================
// Answer codes: why a phone's call was refused, beside what is said
// ============================================================
//
// Every refusal a phone's calls can meet carries a `code` beside its
// `error`. The sentence is English and stays as it is: the website draws it,
// and so does every app that is out already. An app that knows the code
// draws a sentence of its own, in the language the singer reads
// (src/lib/server-answers.messages.ts); one that does not know it reads the
// answer as it always did.
//
// So a code names the reason and never the sentence. A line reworded here
// keeps its code, and a code once sent is not renamed or put to another use:
// an app in the stores goes on reading it. A test holds each app sentence to
// the line it stands in for, so a rewording shows up there.
//
// A number the sentence is built with stands beside the code as a field of
// its own, so nobody reads it out of English (`retryAfter`, in seconds).
//
// Three refusals had a code before this table and are built where they were:
// `display_name_refused` (auth.ts), `account_suspended` (moderation.ts) and
// `test_account_inactive`, with its `reason` (testing-account-state.ts).
// Answers no phone meets carry none: the website's own forms, the admin's.
//
// Nothing is imported here, so the app's tests can read the table.

/** Each reason's sentence. Two hold a long dash, written as its number. */
export const ANSWERS = {
  // Signing in.
  login_required: 'Account requires login',
  credentials_invalid: 'Invalid email or password',
  email_invalid: 'Valid email required',
  email_reserved: 'Email address is reserved',
  email_code_invalid: 'That code is not valid or has expired',
  captcha_failed: 'CAPTCHA verification failed. Please try again.',
  google_unavailable: 'Google login not configured',
  google_token_invalid: 'Invalid Google token',
  apple_unavailable: 'Apple login not configured',
  two_factor_unavailable:
    'Two-factor authentication is unavailable in this environment',
  two_factor_expired: 'That sign-in expired \u2014 enter your password again',
  two_factor_code_invalid:
    'That code did not match \u2014 check the app and try again',
  // The account signed in.
  signed_out: 'Unauthorized',
  account_missing: 'User not found',
  session_missing: 'Not found',
  email_missing: 'No email on this account',
  email_unavailable: 'Email sending is not configured',
  // Deleting it.
  deletion_held_for_refund:
    'Your refund for a cancelled credit pack is still in progress. You can delete your account once it has gone through.',
  deletion_held_for_mail:
    "The confirmation email for your cancelled credit pack hasn't gone out yet. You can delete your account once it has.",
  deletion_unavailable: 'Account deletion temporarily unavailable',
  // Another singer, blocked or reported.
  account_required_to_block: 'Create an account to block a singer',
  block_self: 'You can’t block yourself',
  singer_missing: 'No such singer',
  blocks_full:
    'You have blocked as many singers as you can. Unblock someone first.',
  account_required_to_report: 'Create an account to report a singer',
  report_target_missing: 'Nothing to report there',
  report_self: 'You can’t report yourself',
} as const

export type AnswerCode = keyof typeof ANSWERS

/** The answer for one reason: its sentence, and the code beside it. */
export function answer(code: AnswerCode): { error: string; code: AnswerCode } {
  return { error: ANSWERS[code], code }
}

/** The two waits, each with its seconds in the sentence. */
export const WAITS = {
  too_many_requests: (seconds: number) =>
    `Too many requests. Retry after ${seconds} seconds.`,
  // The second factor's own budget (twofa-routes.ts).
  too_many_attempts: (seconds: number) =>
    `Too many attempts. Try again in ${seconds} seconds.`,
} as const

/** The 429 of a rate limit: its wait in the sentence, a field and a header. */
export function tooMany(
  respond: (body: object | null, init?: ResponseInit) => Response,
  rl: { retryAfter?: number },
  code: keyof typeof WAITS = 'too_many_requests',
): Response {
  const retryAfter = rl.retryAfter ?? 60
  return respond(
    { error: WAITS[code](retryAfter), code, retryAfter },
    { status: 429, headers: { 'Retry-After': String(retryAfter) } },
  )
}
