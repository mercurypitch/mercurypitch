// ============================================================
// The Cloud offer, as the shell mounts it
// ============================================================
//
// Paywall B v2 (plan S7b §4) asks for an account in four places. Its free
// account, under Subscribe, opens Keep, the account offer (S7b §3.5). Sign in
// after a purchase opens the sign-in sheet: the singer has paid, so it is no
// offer. Sign in at the offer's foot opens it too, for a singer whose account
// may be subscribed already. And so does a Subscribe or a Restore purchase on
// a phone signed out of an account: the phone has an account, and there is
// nobody to buy for until it is back.
//
// THE OFFER COMES BACK from each of them but the one after a purchase
// (cloud-offer-store.ts returnToCloudOffer), once that way in has ended, and
// after the voiceprint ask, when signing in raises one: one sheet at a time.
// Going to measure the range from Keep is the one way on that ends the offer.
//
// NativeShell mounts this behind KARAOKE_IMPORT, so a build without Cloud
// folds it away with the offer.

import { Capacitor } from '@capacitor/core'
import type { JSX } from 'solid-js'
import { createEffect, createSignal, on, untrack } from 'solid-js'
import { accountHeld } from '@/db/services/auth-service'
import { dropCloudOfferAside, recheckCloudOffer, returnToCloudOffer, } from '@/features/karaoke-room/cloud-offer-store'
import { CloudOffer } from '@/features/karaoke-room/CloudOffer'
import { openKeepFor } from './settings/account-offer'
import type { SignInEnd } from './settings/sign-in-state'
import { openSignIn, openSignInFor } from './settings/sign-in-state'
import { voiceprintAskAsking } from './settings/voiceprint-ask'

export function ShellCloudOffer(): JSX.Element {
  /** How the way in the offer waits on ended, until the offer is back. */
  const [ended, setEnded] = createSignal<SignInEnd | null>(null)

  createEffect(() => {
    const end = ended()
    if (end === null || voiceprintAskAsking()) return
    setEnded(null)
    if (end === 'elsewhere') {
      dropCloudOfferAside()
      return
    }
    void returnToCloudOffer(end === 'signed-in')
    // Left, and an account is here all the same: its session landed while
    // the sheet was still up (Back from a pane, then the X).
    if (end === 'left' && untrack(accountHeld)) void recheckCloudOffer()
  })

  // A sign-in that lands with the offer up: its sheet was closed while the
  // server was still answering. Asked then what every sign-in asks first.
  createEffect(
    on(accountHeld, (held, before) => {
      if (held && before === false) void recheckCloudOffer()
    }),
  )

  return (
    <CloudOffer
      platform={Capacitor.getPlatform()}
      onAccount={() => {
        openKeepFor(setEnded)
      }}
      onSignIn={openSignIn}
      onSignInFirst={() => {
        openSignInFor(setEnded)
      }}
    />
  )
}
