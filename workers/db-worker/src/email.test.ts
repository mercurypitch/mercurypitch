import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { MailSenderVars, ResendConfig } from './email'
import { mailSender, maskAddresses, maskEmail, senderLine, sendOwnerAlert, } from './email'
import { sendLoginCode, sendSignUpCode } from './email-code'
import { sendNewsletterIssue } from './email-newsletter'
import { sendAccountNotice } from './email-notice'
import { sendPasswordReset } from './email-password-reset'
import { sendConfirmMail, sendWelcomeMail } from './email-welcome'

// Made up, and plainly so: the real name and address are the deploy's
// PUBLIC_COMPANY_* repository secrets, never committed.
const SENDER_VARS: MailSenderVars = {
  PUBLIC_COMPANY_NAME: 'Sample Songs, Testing Workshop, prop. Zoë Sample',
  PUBLIC_COMPANY_STREET: 'Test Street 1',
  PUBLIC_COMPANY_CITY: '00000 Testville',
  PUBLIC_COMPANY_COUNTRY: 'Testland',
}

describe('the sender every footer names', () => {
  it('reads the name and the postal address from the PUBLIC_COMPANY_* vars', () => {
    const sender = mailSender(SENDER_VARS)
    expect(sender).toEqual({
      name: 'Sample Songs, Testing Workshop, prop. Zoë Sample',
      street: 'Test Street 1',
      city: '00000 Testville',
      country: 'Testland',
    })
    expect(sender === undefined ? '' : senderLine(sender)).toBe(
      'Sample Songs, Testing Workshop, prop. Zoë Sample · Test Street 1, 00000 Testville, Testland',
    )
  })

  it('is unset, never a placeholder, while the name, the street or the city is', () => {
    expect(mailSender({})).toBeUndefined()
    for (const key of [
      'PUBLIC_COMPANY_NAME',
      'PUBLIC_COMPANY_STREET',
      'PUBLIC_COMPANY_CITY',
    ] as const) {
      expect(mailSender({ ...SENDER_VARS, [key]: undefined }), key).toBe(
        undefined,
      )
      expect(mailSender({ ...SENDER_VARS, [key]: ' \n ' }), key).toBe(undefined)
    }
  })

  it('ends the address at the city without a country, and keeps each var on one line', () => {
    const sender = mailSender({
      ...SENDER_VARS,
      PUBLIC_COMPANY_STREET: ' Test\n  Street 1 ',
      PUBLIC_COMPANY_COUNTRY: '',
    })
    expect(sender === undefined ? '' : senderLine(sender)).toBe(
      'Sample Songs, Testing Workshop, prop. Zoë Sample · Test Street 1, 00000 Testville',
    )
  })
})

describe("the owner's alerts", () => {
  const LINES = ['Refund & dispute <re_1>', 'Second line']
  let posted: { text: string; html: string } | undefined

  async function alert(vars: MailSenderVars): Promise<void> {
    await sendOwnerAlert(
      { apiKey: 're_test_alert' },
      'owner@example.test',
      'billing',
      'Subject',
      LINES,
      mailSender(vars),
    )
  }

  beforeEach(() => {
    posted = undefined
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init: RequestInit) => {
        posted = JSON.parse(String(init.body)) as typeof posted
        return Response.json({ id: 'stubbed' })
      }),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('end with the sender after a blank line, escaped in the HTML', async () => {
    await alert({ ...SENDER_VARS, PUBLIC_COMPANY_NAME: 'Sample & <Sons>' })

    const address = 'Test Street 1, 00000 Testville, Testland'
    expect(posted?.text).toBe(
      `Refund & dispute <re_1>\nSecond line\n\nSample & <Sons> · ${address}`,
    )
    expect(posted?.html).toMatch(
      new RegExp(
        `^<pre [^>]*>Refund &amp; dispute &lt;re_1>\nSecond line\n\nSample &amp; &lt;Sons> · ${address}</pre>$`,
      ),
    )
  })

  it('say only their own lines without a sender', async () => {
    await alert({})

    expect(posted?.text).toBe('Refund & dispute <re_1>\nSecond line')
  })
})

describe('maskEmail', () => {
  it('keeps the first letter and the top-level domain, and nothing else', () => {
    const masked = maskEmail('maria.k@example.com')

    expect(masked).toBe('m***@***.com')
    expect(masked).not.toContain('aria')
    expect(masked).not.toContain('example')
  })

  it('masks a domain with no dot whole', () => {
    expect(maskEmail('ops@localhost')).toBe('o***@***')
  })

  it('shows nothing of a string that is not an address', () => {
    expect(maskEmail('not-an-address')).toBe('***')
    expect(maskEmail('@example.com')).toBe('***')
    expect(maskEmail('')).toBe('***')
  })
})

describe('what a sent mail logs', () => {
  const CFG: ResendConfig = {
    apiKey: 're_test_mask',
    from: 'Sample Sender <hello@example.test>',
  }
  const TO = 'maria.k@example.com'
  const ORIGINS = {
    appOrigin: 'https://app.example.test',
    assetOrigin: 'https://assets.example.test',
    sender: undefined,
  }
  const ITEMLESS = {
    ...ORIGINS,
    subject: 'Subject',
    preheader: 'Preview',
    intro: 'Intro',
  }
  let logged: string[]

  beforeEach(() => {
    logged = []
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ id: 'stubbed' })),
    )
    vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
      logged.push(args.map(String).join(' '))
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  const sends: Array<[string, () => Promise<unknown>]> = [
    [
      'a password reset',
      () =>
        sendPasswordReset(CFG, TO, {
          ...ORIGINS,
          resetUrl: 'https://app.example.test/#/reset-password?token=t',
          ttlHours: 1,
        }),
    ],
    [
      'a sign-in code',
      () =>
        sendLoginCode(CFG, TO, { ...ORIGINS, code: '123456', ttlMinutes: 10 }),
    ],
    [
      'a newsletter',
      () =>
        sendNewsletterIssue(CFG, TO, {
          ...ITEMLESS,
          items: [],
          unsubscribeUrl: 'https://app.example.test/unsubscribe',
        }),
    ],
    [
      'an account notice',
      () =>
        sendAccountNotice(CFG, TO, {
          ...ITEMLESS,
          kind: 'account',
          items: [],
        }),
    ],
    [
      'a sign-up code',
      () =>
        sendSignUpCode(CFG, TO, { ...ORIGINS, code: '123456', ttlMinutes: 10 }),
    ],
    [
      'a welcome',
      () =>
        sendWelcomeMail(CFG, TO, {
          ...ORIGINS,
          voiceprint: null,
          signupSource: null,
        }),
    ],
    [
      'a confirm mail',
      () =>
        sendConfirmMail(CFG, TO, {
          ...ORIGINS,
          verifyUrl: 'https://app.example.test/api/auth/verify-email?token=t',
          voiceprint: null,
          ttlHours: 24,
        }),
    ],
  ]

  it.each(sends)('names the address of %s masked', async (_kind, send) => {
    await send()

    expect(logged).toEqual([expect.stringContaining('sent to m***@***.com')])
    expect(logged.join('\n')).not.toContain(TO)
  })
})

describe('what a mail Resend refuses logs', () => {
  const CFG: ResendConfig = { apiKey: 're_test_mask' }
  const TO = 'maria.k@example.com'
  let logged: string[]

  beforeEach(() => {
    logged = []
    vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
      logged.push(args.map(String).join(' '))
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('masks an address in the body Resend refuses it with', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        Response.json(
          {
            statusCode: 422,
            name: 'validation_error',
            message: `The address ${TO} cannot receive mail; try Maria <${TO}> later.`,
          },
          { status: 422 },
        ),
      ),
    )

    await sendPasswordReset(CFG, TO, {
      appOrigin: 'https://app.example.test',
      assetOrigin: 'https://assets.example.test',
      sender: undefined,
      resetUrl: 'https://app.example.test/#/reset-password?token=t',
      ttlHours: 1,
    })

    expect(logged).toEqual([
      expect.stringContaining('[email] Resend rejected (422)'),
    ])
    expect(logged[0]).toContain('validation_error')
    expect(logged[0]).toContain('m***@***.com')
    expect(logged[0]).not.toContain('maria.k')
    expect(logged[0]).not.toContain('example.com')
  })

  it('masks an address in the error a request that never got through throws', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError(`fetch failed for ${TO}`)
      }),
    )

    await sendPasswordReset(CFG, TO, {
      appOrigin: 'https://app.example.test',
      assetOrigin: 'https://assets.example.test',
      sender: undefined,
      resetUrl: 'https://app.example.test/#/reset-password?token=t',
      ttlHours: 1,
    })

    expect(logged).toEqual([
      '[email] Resend request failed: TypeError: fetch failed for m***@***.com',
    ])
  })
})

describe('maskAddresses', () => {
  it('masks every address in a text, and leaves the rest', () => {
    expect(
      maskAddresses('to a.b@example.com and <c+d@mail.example.org>, code 42'),
    ).toBe('to a***@***.com and <c***@***.org>, code 42')
  })

  // Sign-up takes any address with no whitespace, an @ and a dot after it
  // (EMAIL_RE in auth.ts), and a provider's error text can quote one back
  // (#970 review, F-7).
  it.each([
    ['Invalid `to` field: maria.k@example.com', ['maria', 'example']],
    [
      '{"message":"to: Jane <jane.doe+tag@sub.example.co.uk>"}',
      ['jane.doe', 'example'],
    ],
    ['müller@example.com was refused', ['müller', 'mül', 'ller', 'example']],
    ['josé@example.com was refused', ['josé', 'example']],
    ['user@exämple.com was refused', ['exämple', 'mple']],
    ['"quoted local"@example.com', ['quoted', 'local', 'example']],
    ['user@[192.0.2.1]', ['192.0.2.1', '192']],
  ])('leaves nothing of %s readable', (input, secrets) => {
    const output = maskAddresses(input)

    expect(secrets.filter((secret) => output.includes(secret))).toEqual([])
    expect(output).toContain('***@***')
  })

  it('masks a Unicode address the way it masks an ASCII one', () => {
    expect(maskAddresses('josé@exämple.com was refused')).toBe(
      'j***@***.com was refused',
    )
    expect(maskAddresses('müller@example.com')).toBe('m***@***.com')
    // "é" written as "e" plus a combining accent (NFD).
    expect(maskAddresses('jose\u0301@example.com')).toBe('j***@***.com')
    // A first letter outside the BMP shows whole, never half of it.
    expect(maskAddresses('\u{1D4A5}ane@example.com')).toBe(
      '\u{1D4A5}***@***.com',
    )
    expect(maskAddresses('to <user@[192.0.2.1]>')).toBe('to <u***@***>')
  })

  // RFC 5322 lets a local part hold these as well as letters, digits and
  // dots, and sign-up takes them. Each is masked with the rest of the local
  // part, never read as where an address starts (#970 review, F-7).
  const LOCAL_PART_SPECIALS = "!#$%&'*+-/=?^_`{|}~."

  it.each([...LOCAL_PART_SPECIALS])(
    'shows nothing of a local part after its first character, with %s in it',
    (special) => {
      expect(maskAddresses(`to x${special}secret@example.com`)).toBe(
        'to x***@***.com',
      )
    },
  )

  it('masks a local part with an apostrophe whole', () => {
    expect(maskAddresses("to mary.o'brien@example.com")).toBe('to m***@***.com')
  })

  it('masks an address in single quotes or backticks, quote and all', () => {
    expect(maskAddresses("refused 'jane.doe@example.com' for now")).toBe(
      "refused '***@***.com' for now",
    )
    expect(
      maskAddresses('The `to` field `jane.doe@example.com` is invalid'),
    ).toBe('The `to` field `***@***.com` is invalid')
  })

  // Sign-up takes a local part with any character but a space or an @
  // (EMAIL_RE in auth.ts). A symbol or an emoji next to the @ must not leave
  // the rest of it readable (#970 round-4 review, N-5).
  it.each([
    [
      'an emoji right before the @',
      'smile\u{1F600}@example.com',
      's***@***.com',
    ],
    ['an emoji first', '\u{1F600}smile@example.com', '\u{1F600}***@***.com'],
    ['a symbol right before the @', 'jane\u20AC@example.com', 'j***@***.com'],
    ['a symbol first', '\u20ACjane@example.com', '\u20AC***@***.com'],
  ])('masks a local part with %s whole', (_, input, masked) => {
    expect(maskAddresses(`to ${input} now`)).toBe(`to ${masked} now`)
  })

  // The rest of the round-4 review's cases. A top-level domain shows, as
  // maskEmail means it to.
  it.each([
    ['a!b#c$d&e*f/g=h?i^j`k{l|m}n~o@example.com', 'a***@***.com'],
    ['first/last@example.com', 'f***@***.com'],
    ['tom&jerry@example.com', 't***@***.com'],
    ['ANNA.SMITH@EXAMPLE.COM', 'A***@***.COM'],
    [
      'to=<bob@example.org>; cc=carol@example.net',
      'to=<b***@***.org>; c***@***.net',
    ],
    ['user@sub-domain.example', 'u***@***.example'],
    ['"a\\"b"@example.com', '"***@***.com'],
  ])('masks %s as %s', (input, masked) => {
    expect(maskAddresses(input)).toBe(masked)
  })

  // Text with no address in it was read to its end from every place an
  // address could start in it: 50 KB of base64 or hex in an error text took
  // 1.7 s to mask (#970 round-4 review, N-4), and 50 KB of escaped quotes,
  // or of "a@[" over and over, 1.1 s and 0.65 s (#975 review). An unquoted
  // local part is now read from where its run starts, a quoted one to its
  // end only from a quote with no backslash right before it, and an address
  // literal to its end only when no "[" is in it, so none of those reads
  // starts inside another. Any other read stops after 64 characters, but
  // one: a local part glued to the address before it is read from where
  // that address ends, once in a run at most, looked for only where no
  // domain can carry on and only after an @. Dotted names and a query
  // string time those two conditions.
  const BASE64 =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
  const RUNS = [
    [
      'base64',
      `${Array.from({ length: 50_000 }, (_, i) => BASE64[(i * 7919) % 64]).join('')}==`,
    ],
    ['hex', '0123456789abcdef'.repeat(3_125)],
    ['escaped quotes', `"${'\\"'.repeat(25_000)}`],
    ['"a@[" over and over', 'a@['.repeat(16_667)],
    ['dotted names', 'a.'.repeat(25_000)],
    ['a query string', 'a=b&'.repeat(12_500)],
  ] as const

  /** The fastest of three runs, in milliseconds: one slow run is noise. */
  function fastest(run: () => void): number {
    const times = [0, 1, 2].map(() => {
      const start = performance.now()
      run()
      return performance.now() - start
    })
    return Math.min(...times)
  }

  it('masks an unquoted local part whole, however long it is', () => {
    expect(maskAddresses(`${'a'.repeat(64)}@example.com`)).toBe('a***@***.com')
    // Past the 64 characters RFC 5321 allows.
    expect(maskAddresses(`b${'a'.repeat(64)}@example.com`)).toBe('b***@***.com')
    expect(maskAddresses(`${'n'.repeat(60)}0123456789@example.com`)).toBe(
      'n***@***.com',
    )
  })

  // With no space between them, the run an address's local part is in
  // starts inside the address before it. Main masked these.
  it.each([
    [
      'in a query string',
      '?to=bob@example.org&cc=carol@example.net',
      '?***@***.org&***@***.net',
    ],
    [
      'after a slash',
      'bob@example.org/carol@example.net',
      'b***@***.org/***@***.net',
    ],
    [
      'after two dots',
      'bob@example.org..carol@example.net',
      'b***@***.org.***@***.net',
    ],
    [
      'with a local part of 70 characters',
      `bob@example.org&${'c'.repeat(70)}@example.net`,
      'b***@***.org&***@***.net',
    ],
  ])('masks an address glued to the one before it, %s', (_, input, masked) => {
    expect(maskAddresses(input)).toBe(masked)
  })

  // Past 64 characters too, as main masked them (#975 review).
  it.each([
    [
      'a quoted local part of 64 characters',
      `"${'q'.repeat(64)}"@example.com`,
      '"***@***.com',
    ],
    [
      'a quoted local part of 65 characters',
      `"${'q'.repeat(65)}"@example.com`,
      '"***@***.com',
    ],
    [
      'a quoted local part of 200 characters',
      `"${'q'.repeat(200)}"@example.com`,
      '"***@***.com',
    ],
    // An escaped pair counts as one.
    [
      'a quoted local part of 64 escaped quotes',
      `"${'\\"'.repeat(64)}"@example.com`,
      '"***@***.com',
    ],
    [
      'a quoted local part of 65 escaped quotes',
      `"${'\\"'.repeat(65)}"@example.com`,
      '"***@***.com',
    ],
    [
      'an address literal of 64 characters',
      `user@[${'1.'.repeat(32)}]`,
      'u***@***',
    ],
    [
      'an address literal of 65 characters',
      `user@[${'1.'.repeat(32)}1]`,
      'u***@***',
    ],
  ])('masks %s whole', (_, address, masked) => {
    expect(maskAddresses(`to ${address} now`)).toBe(`to ${masked} now`)
  })

  // Read to its end from a quote that has a backslash right before it, or
  // past a "[" in a literal, an address would make 50 KB of escaped quotes,
  // or of "a@[" over and over, slow to mask again. Up to 64 characters they
  // are still read.
  it('masks a quoted local part right after a backslash, and an address literal with a "[" in it, of up to 64 characters', () => {
    expect(maskAddresses('to \\"jane doe"@example.com now')).toBe(
      'to \\"***@***.com now',
    )
    expect(maskAddresses(`to \\"${'q'.repeat(64)}"@example.com now`)).toBe(
      'to \\"***@***.com now',
    )
    expect(maskAddresses('to user@[[192.0.2.1] now')).toBe('to u***@*** now')
    expect(maskAddresses(`to user@[[${'1.'.repeat(31)}1] now`)).toBe(
      'to u***@*** now',
    )
  })

  it('leaves a longer one, which RFC 5321 allows neither of, as written', () => {
    for (const address of [
      `\\"${'q'.repeat(65)}"@example.com`,
      `user@[[${'1.'.repeat(32)}]`,
    ]) {
      expect(maskAddresses(`to ${address} now`)).toBe(`to ${address} now`)
    }
  })

  it.each(RUNS)(
    'masks 50 KB of %s with no address in it in time linear in its length',
    (_, run) => {
      const text = `Resend error: ${run}`

      expect(fastest(() => maskAddresses(text))).toBeLessThan(500)
      expect(maskAddresses(text)).toBe(text)
    },
    60_000,
  )
})
