// ============================================================
// SignUpLegalLine: what a new account accepts, under its button
// ============================================================

import type { JSX } from 'solid-js'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { PRIVACY_URL, TERMS_URL } from '@/lib/legal-links'
import styles from './LegalLinks.module.css'
import { SIGN_UP_LEGAL } from './sign-up-legal.messages'

export interface SignUpLegalLineProps {
  /** Extra class, so a host with its own palette can restyle the line. */
  class?: string
  /**
   * 'create' (default) sits under a create-account button. 'continue' sits
   * under Google and Apple sign-in, which can create an account too.
   */
  variant?: 'create' | 'continue'
}

/** What a new account agrees to, under the button that can create one. */
export function SignUpLegalLine(props: SignUpLegalLineProps): JSX.Element {
  const continuing = (): boolean => props.variant === 'continue'
  return (
    <p
      class={`${styles.signUpLine} ${props.class ?? ''}`}
      data-testid={continuing() ? 'continue-legal-line' : 'signup-legal-line'}
    >
      {withSlots(
        continuing()
          ? SIGN_UP_LEGAL.continuing(slots('terms', 'notice'))
          : SIGN_UP_LEGAL.creating(slots('terms', 'notice')),
        {
          terms: () => (
            <a href={TERMS_URL} target="_blank" rel="noopener noreferrer">
              {SIGN_UP_LEGAL.termsLink}
            </a>
          ),
          notice: () => (
            <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer">
              {SIGN_UP_LEGAL.noticeLink}
            </a>
          ),
        },
      )}
    </p>
  )
}
