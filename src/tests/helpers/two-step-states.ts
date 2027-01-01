// ============================================================
// Every state of two-step verification in Settings
// ============================================================
//
// Each by the way a person comes to it. two-step-english.test.tsx holds each
// one to its words and account-parts-pseudo.test.tsx turns the language under
// it, and both go by this list, so neither can leave out a state the other
// has.

import { vi } from 'vitest'
import type { Answer, Draw, State } from './account-server'
import { askAgain, atIt, json, noWords, pending, press, pressAndTurn, routes, seen, signedIn, type, unplugged, withClipboard, } from './account-server'

export const SECRET = 'JBSWY3DPEHPK3PXP'
export const RECOVERY_CODES = ['aaaa-bbbb', 'cccc-dddd']

const twoSteps =
  (enabled: boolean, recoveryCodesLeft = 0): State =>
  async (draw) => {
    signedIn()
    routes.set(
      'GET /api/auth/2fa/status',
      json({ enabled, recoveryCodesLeft, available: true }),
    )
    draw()
    await seen('twofa-settings')
  }

async function setUp(draw: Draw, answer: Answer): Promise<void> {
  await twoSteps(false)(draw)
  routes.set('POST /api/auth/2fa/setup', answer)
  await press('twofa-setup-start')
}

const setUpAgain = (accepts: string[]): Answer =>
  askAgain('turning on two-factor authentication', accepts)

async function toKey(draw: Draw): Promise<void> {
  const otpauthUri = `otpauth://totp/x?secret=${SECRET}`
  await setUp(draw, json({ secret: SECRET, otpauthUri }))
  await seen('twofa-secret')
}

async function enable(draw: Draw, answer: Answer): Promise<void> {
  await toKey(draw)
  routes.set('POST /api/auth/2fa/enable', answer)
  await type('twofa-code', '123456')
  await press('twofa-enable')
}

async function toCodes(draw: Draw): Promise<void> {
  await enable(draw, json({ recoveryCodes: RECOVERY_CODES }))
  await seen('twofa-recovery-codes')
}

async function disable(draw: Draw, answer: Answer): Promise<void> {
  await twoSteps(true, 8)(draw)
  routes.set('POST /api/auth/2fa/disable', answer)
  await press('twofa-disable-start')
  await type('twofa-disable-code', '123456')
  await press('twofa-disable-confirm')
}

export const TWO_STEPS = {
  off: twoSteps(false),
  'its setup on the way': async (draw) => {
    await setUp(draw, pending)
    await atIt('twofa-setup-start')
  },
  'its setup, once the password is typed again': async (draw) => {
    await setUp(draw, setUpAgain(['password']))
    await seen('twofa-proof')
  },
  'its setup, once signed in again': async (draw) => {
    await setUp(draw, setUpAgain([]))
    await seen('twofa-reauth-only')
  },
  'its setup refused': async (draw) => {
    await setUp(draw, noWords)
    await seen('twofa-error')
  },
  'its setup refused, with a reason': async (draw) => {
    const error = 'Two-factor authentication is already on'
    await setUp(draw, json({ error }, 409))
    await seen('twofa-error')
  },
  'its setup, with nobody reached': async (draw) => {
    await setUp(draw, unplugged)
    await seen('twofa-error')
  },
  'the key for the app': toKey,
  'the key copied': async (draw) => {
    withClipboard()
    await toKey(draw)
    await pressAndTurn('twofa-copy-secret')
  },
  'the first code being checked': async (draw) => {
    await enable(draw, pending)
    await atIt('twofa-enable')
  },
  'a first code that does not match': async (draw) => {
    await enable(draw, noWords)
    await seen('twofa-error')
  },
  'the recovery codes': toCodes,
  'the recovery codes copied': async (draw) => {
    withClipboard()
    await toCodes(draw)
    await pressAndTurn('twofa-copy-codes')
  },
  on: twoSteps(true, 8),
  'on, with one recovery code left': twoSteps(true, 1),
  'on, with no recovery code left': twoSteps(true, 0),
  'a code asked for to turn it off': async (draw) => {
    await twoSteps(true, 8)(draw)
    await press('twofa-disable-start')
  },
  'the last code being checked': async (draw) => {
    await disable(draw, pending)
    await atIt('twofa-disable-confirm')
  },
  'a last code that does not match': async (draw) => {
    await disable(draw, noWords)
    await seen('twofa-error')
  },
  'a last code that reached nobody': async (draw) => {
    await disable(draw, unplugged)
    await seen('twofa-error')
  },
} satisfies Record<string, State>

/** Turned off, up to the word that says so. */
export const turnOff: State = (draw) => disable(draw, json({ ok: true }))

/** The file the recovery codes are saved as: its name, and what is in it. */
export async function savedCodes(
  draw: Draw,
): Promise<{ name: string; text: string }> {
  const files: Blob[] = []
  let name = ''
  vi.spyOn(URL, 'createObjectURL').mockImplementation((file) => {
    files.push(file as Blob)
    return '#saved'
  })
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    name = this.download
  })
  await toCodes(draw)
  await press('twofa-download-codes')
  const text = await new Promise<string>((done) => {
    const reader = new FileReader()
    reader.onload = () => done(String(reader.result))
    reader.readAsText(files[0])
  })
  return { name, text }
}
