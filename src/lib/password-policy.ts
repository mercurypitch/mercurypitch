// ============================================================
// Password policy — client mirror of the db-worker's isStrongPassword
// (workers/db-worker/src/auth.ts). The server stays authoritative; this
// exists so forms give live feedback instead of a rejection after submit.
// Keep the two in sync.
// ============================================================

import { PASSWORD_RULES } from './password-rules.messages'

export const PASSWORD_MIN_LENGTH = 8

export interface PasswordRequirement {
  key: 'length' | 'letter' | 'number'
  /** What it asks for, in the language the app shows as it is read. */
  readonly label: string
  test: (password: string) => boolean
}

export const PASSWORD_REQUIREMENTS: PasswordRequirement[] = [
  {
    key: 'length',
    get label() {
      return PASSWORD_RULES.length({ min: PASSWORD_MIN_LENGTH })
    },
    test: (p) => p.length >= PASSWORD_MIN_LENGTH,
  },
  {
    key: 'letter',
    get label() {
      return PASSWORD_RULES.letter
    },
    test: (p) => /[A-Za-z]/.test(p),
  },
  {
    key: 'number',
    get label() {
      return PASSWORD_RULES.number
    },
    test: (p) => /[0-9]/.test(p),
  },
]

export function isPasswordValid(password: string): boolean {
  return PASSWORD_REQUIREMENTS.every((r) => r.test(password))
}
