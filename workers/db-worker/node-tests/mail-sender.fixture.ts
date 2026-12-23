// ── The sender the mail tests name ───────────────────────────────────
//
// Made up, and plainly so: the real name and address are the deploy's
// PUBLIC_COMPANY_* repository variables, never committed. The integration
// tests put these on the worker's env and look for them in the mails it posts.

import { expect } from 'vitest'

export const SENDER_VARS = {
  PUBLIC_COMPANY_NAME: 'Sample Songs, Testing Workshop, prop. Zoë Sample',
  PUBLIC_COMPANY_STREET: 'Test Street 1',
  PUBLIC_COMPANY_CITY: '00000 Testville',
  PUBLIC_COMPANY_COUNTRY: 'Testland',
}

/** The sender as a plain-text part prints it, on one line. */
export const SENDER_LINE =
  'Sample Songs, Testing Workshop, prop. Zoë Sample · Test Street 1, 00000 Testville, Testland'

interface MailParts {
  html: string
  text: string
}

/** The shared footer names the sender in both parts: the name over the
 *  address in the HTML, one line in the text. */
export function expectSenderInFooter(mail: MailParts | undefined): void {
  expect(mail?.html).toMatch(
    />\s*Sample Songs, Testing Workshop, prop\. Zoë Sample<br>\s*Test Street 1, 00000 Testville, Testland\s*<\/p>/,
  )
  expect(mail?.text).toContain(`\n${SENDER_LINE}\n`)
}

/** The owner's alerts have no footer: both parts are the same plain text, and
 *  the sender's line is the last of it. */
export function expectSenderLast(mail: MailParts | undefined): void {
  expect(mail?.text.split('\n').slice(-2)).toEqual(['', SENDER_LINE])
  expect(mail?.html.split('\n').slice(-2)).toEqual(['', `${SENDER_LINE}</pre>`])
}
