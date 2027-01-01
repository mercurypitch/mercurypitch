// ============================================================
// In the offer's place, on a phone whose store account already pays
// ============================================================
//
// The phone says that it pays, not for which account (phone-plan.ts), so
// there is no Subscribe here: the store would refuse a second one. With
// nobody signed in the way is the sign-in, to the account that has it or to
// another. Signed in to an account that our server says is without it,
// Restore purchase moves it there, by that tap and never by itself (owner
// rule D2). Which account has it, nobody here knows: a renewal the server
// has not heard of yet looks the same.
//
// RESTORE PURCHASE NEVER COMES UP UNDER A FINGER. It stands at the foot
// through every state, and the large button over it is never it: a tap meant
// for what was there before would move the subscription.

import type { JSX } from 'solid-js'
import { Match, Switch } from 'solid-js'
import { Spinner } from '@/components/shared/Spinner'
import { accountHeld } from '@/db/services/auth-service'
import { CLOUD_OFFER } from './cloud-offer.cloud.messages'
import styles from './cloud-offer.module.css'
import { CloudOfferDone } from './CloudOfferDone'
import { CloudOfferLinks } from './CloudOfferLinks'
import { songsHeard } from './karaoke-songs'
import { createUntilFirstTap } from './phone-plan'

export interface CloudOfferOnPhoneProps {
  /** Back from a sign-in, and asking our server how the account stands, or
   *  songs are on their way here. */
  readonly checking: boolean
  readonly restoring: boolean
  /** What the last tap came to, or ''. */
  readonly said: string
  readonly onSignIn: () => void
  readonly onAnotherAccount: () => void
  readonly onRestore: () => void
  readonly onRetry: () => void
  readonly onDone: () => void
}

type Stands = 'nobody' | 'checking' | 'unheard' | 'without'

export function CloudOfferOnPhone(props: CloudOfferOnPhoneProps): JSX.Element {
  /** Our server has said how the account stands. Said late, it changes a
   *  page somebody has touched only with the next Retry. */
  const heard = createUntilFirstTap(
    songsHeard,
    () => accountHeld() && !props.checking,
  )
  const stands = (): Stands => {
    if (!accountHeld()) return 'nobody'
    if (props.checking) return 'checking'
    return heard() ? 'without' : 'unheard'
  }
  const line = (): string => {
    switch (stands()) {
      case 'nobody':
        return CLOUD_OFFER.onPhoneSignIn
      case 'checking':
        return ''
      case 'unheard':
        return CLOUD_OFFER.onPhoneUnheard
      case 'without':
        return CLOUD_OFFER.onPhoneWithout
    }
  }

  return (
    <CloudOfferDone testid="cloud-on-phone" text={line()}>
      <p class={styles.status} role="status">
        {props.said}
      </p>
      <Switch>
        <Match when={stands() === 'nobody'}>
          <button
            type="button"
            class={styles.subscribe}
            disabled={props.restoring}
            onClick={() => {
              props.onSignIn()
            }}
          >
            {CLOUD_OFFER.signIn}
          </button>
          <button
            type="button"
            class={styles.doneSecondary}
            disabled={props.restoring}
            onClick={() => {
              props.onAnotherAccount()
            }}
          >
            {CLOUD_OFFER.anotherAccount}
          </button>
        </Match>
        <Match when={stands() === 'checking'}>
          <button
            type="button"
            class={styles.subscribe}
            disabled
            aria-busy="true"
          >
            <span class={styles.subscribeBusy}>
              <Spinner size={18} />
              {CLOUD_OFFER.onPhoneChecking}
            </span>
          </button>
        </Match>
        <Match when={stands() === 'unheard'}>
          <button
            type="button"
            class={styles.subscribe}
            onClick={() => {
              props.onRetry()
            }}
          >
            {CLOUD_OFFER.retry}
          </button>
        </Match>
        <Match when={stands() === 'without'}>
          <button
            type="button"
            class={styles.subscribe}
            disabled={props.restoring}
            onClick={() => {
              props.onDone()
            }}
          >
            {CLOUD_OFFER.done}
          </button>
        </Match>
      </Switch>
      <CloudOfferLinks
        signedOut={false}
        busy={props.restoring || props.checking}
        restoring={props.restoring}
        onSignIn={() => undefined}
        onRestore={() => {
          props.onRestore()
        }}
      />
    </CloudOfferDone>
  )
}
