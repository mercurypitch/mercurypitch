// ============================================================
// The Cloud offer's small sheet: subscribed, and what comes next
// ============================================================
//
// Where the offer is a tall night page, this is a title, a line and a button
// or two: after a yes from the store (CloudOffer.tsx), and in the offer's
// place on a phone that pays already (CloudOfferOnPhone.tsx).

import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import { CLOUD_OFFER } from './cloud-offer.cloud.messages'
import styles from './cloud-offer.module.css'
import { closeCloudOffer } from './cloud-offer-store'

const CloseGlyph = (): JSX.Element => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
  </svg>
)

export interface CloudOfferDoneProps {
  readonly testid: string
  /** Under the title; '' for none. */
  readonly text: string
  /** The buttons. */
  readonly children: JSX.Element
}

export function CloudOfferDone(props: CloudOfferDoneProps): JSX.Element {
  return (
    <div class={styles.done} data-testid={props.testid}>
      <div class={styles.doneHead}>
        <h2 class={styles.doneTitle}>{CLOUD_OFFER.subscribed}</h2>
        <button
          type="button"
          class={styles.doneClose}
          aria-label={CLOUD_OFFER.close}
          onClick={() => {
            closeCloudOffer('done')
          }}
        >
          <CloseGlyph />
        </button>
      </div>
      <Show when={props.text !== ''}>
        <p class={styles.doneText}>{props.text}</p>
      </Show>
      <div class={styles.doneActions}>{props.children}</div>
    </div>
  )
}
