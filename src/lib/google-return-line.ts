// ============================================================
// Why somebody is back from Google and not signed in, in words
// ============================================================
//
// auth-service.ts reads the way back as the page starts, before any language
// is there, and keeps the code with the English for it. The notice is worded
// here, as it is shown.

import type { GoogleRedirectResult } from '@/db/services/auth-service'
import { accountNotice } from './account-error'
import { GOOGLE_RETURN } from './google-return.messages'
import { EXPIRED_STATE_CODE, UNSTARTED_RETURN_CODE, } from './google-return-nonce'

type NotSignedIn = Extract<GoogleRedirectResult, { ok: false }>

/** The notice for a Google sign-in that came back with an error. */
export function googleReturnLine({ code, error }: NotSignedIn): string {
  switch (code) {
    // The bare code of a Cancel on Google's page: a choice and no fault.
    case 'access_denied':
      return GOOGLE_RETURN.canceled
    case EXPIRED_STATE_CODE:
      return GOOGLE_RETURN.expired
    case UNSTARTED_RETURN_CODE:
      return GOOGLE_RETURN.elsewhere
    case 'account_suspended':
      return GOOGLE_RETURN.failed({ reason: accountNotice('suspended', error) })
    default:
      return GOOGLE_RETURN.failed({ reason: error })
  }
}
