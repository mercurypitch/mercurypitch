// ============================================================
// How the strip over Home names the way back in
// ============================================================
//
// The way itself is remembered in lib/last-sign-in.ts, which the auth service
// brings to every page of the website. Its name is drawn on Home alone, so
// the words stand here, where only the strip loads them.

import type { SignInMethod } from '@/lib/last-sign-in'
import { AUTH_MODAL } from './auth-modal.messages'
import { RESET_PASSWORD } from './reset-password.messages'
import { RETURNING_SIGN_IN } from './returning-sign-in.messages'

/** How the affordance names the method, in a sentence somebody reads. */
export function signInMethodLabel(method: SignInMethod): string {
  switch (method) {
    case 'passkey':
      return RETURNING_SIGN_IN.passkey
    case 'google':
      return AUTH_MODAL.google
    case 'apple':
      // Never drawn: the strip is the website's, and Apple's sheet is the
      // iPhone app's.
      return 'Continue with Apple'
    case 'emailcode':
      return AUTH_MODAL.emailCode
    case 'password':
      return RESET_PASSWORD.signIn
  }
}
