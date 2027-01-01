// ============================================================
// The small links at the foot of the Cloud offer
// ============================================================
//
// Sign in, for a phone with no account on it, then Restore purchase, Terms
// and Privacy. They stand in two pairs: one line where all of them fit, and
// otherwise a line for each pair, so no link is ever left alone on one.
// What each does is the offer's (CloudOffer.tsx).

import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import { PRIVACY_URL, TERMS_URL } from '@/lib/legal-links'
import { CLOUD_OFFER } from './cloud-offer.cloud.messages'
import styles from './cloud-offer.module.css'

/** Between two links: a space that draws a dot, so at the end of a line the
 *  dot goes with the space (cloud-offer.module.css .dot). */
const Dot = (): JSX.Element => <span class={styles.dot}> </span>

export interface CloudOfferLinksProps {
  /** Nobody is signed in, so there is a Sign in. */
  readonly signedOut: boolean
  /** The store or our server is being asked: the two buttons wait. */
  readonly busy: boolean
  readonly restoring: boolean
  readonly onSignIn: () => void
  readonly onRestore: () => void
}

export function CloudOfferLinks(props: CloudOfferLinksProps): JSX.Element {
  return (
    <p class={styles.footer}>
      <span class={styles.pair}>
        <Show when={props.signedOut}>
          <button
            type="button"
            disabled={props.busy}
            onClick={() => {
              props.onSignIn()
            }}
          >
            {CLOUD_OFFER.signIn}
          </button>
          <Dot />
        </Show>
        <button
          type="button"
          disabled={props.busy}
          aria-busy={props.restoring ? 'true' : undefined}
          onClick={() => {
            props.onRestore()
          }}
        >
          {props.restoring
            ? CLOUD_OFFER.restoring
            : CLOUD_OFFER.restorePurchase}
        </button>
      </span>
      <Dot />
      <span class={styles.pair}>
        <a href={TERMS_URL} target="_blank" rel="noopener noreferrer">
          {CLOUD_OFFER.termsLink}
        </a>
        <Dot />
        <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer">
          {CLOUD_OFFER.privacyLink}
        </a>
      </span>
    </p>
  )
}
