// ============================================================
// Beat 9, the Cloud offer, as the onboarding layer asks for it
// ============================================================
//
// The layer (NativeOnboarding.tsx) asks onboarding-offer.ts for this
// install's group, the store's price, the asks before the offer and the
// offer itself, and the Cloud offer's store for its sheet and for Merc by
// its art. A build with Cloud gets those. A build without it gets the
// answers onboarding-offer.ts gives there ('no-cloud': no offer, nothing
// asked), with no group drawn: a plain conditional on KARAOKE_IMPORT, so
// that build carries neither module (assert-bundle.mjs CLOUD OFF). The
// constant is read on each call, so a test can turn Cloud off per case.

import { cloudOfferGuest, cloudOfferHeld, setCloudOfferGuest, } from '@/features/karaoke-room/cloud-offer-store'
import { KARAOKE_IMPORT } from '@/lib/native-build'
import type { OfferSkip, OnboardingOfferSource } from './onboarding-offer'
import { askOfferPrice, offerSkipNow, onboardingOfferGroup, openOnboardingOffer, prepareOnboardingOffer, } from './onboarding-offer'

/** Beat 9, the Cloud offer, as the layer asks for it (onboarding-offer.ts). */
export interface OfferBeat {
  /** This install's group, drawn as its onboarding first opens. */
  group: () => void
  /** The store's price, asked as the layer opens; null when a rule says no. */
  price: () => Promise<boolean> | null
  /** Why no offer would open, on what is known now, or null. */
  skipNow: () => OfferSkip | null
  /** The asks before the offer, begun as the line's score shows. */
  prepare: (price: Promise<boolean> | null) => Promise<OfferSkip | null>
  /** The offer, once the asks allow it; true when it opened. */
  open: (
    asks: Promise<OfferSkip | null>,
    stands: () => boolean,
    source?: OnboardingOfferSource,
  ) => Promise<boolean>
  /** Whether the offer's sheet is up, or set aside for a sign-in. */
  up: () => boolean
  /** Merc by the offer's art, or taken back from it (null). */
  setGuest: (merc: Node | null) => void
  /** Merc, where the offer has him. */
  guest: () => Node | null
}

/** Beat 9 in a build with Cloud; in one without it, the answers it gives there. */
export function offerBeat(): OfferBeat {
  return KARAOKE_IMPORT
    ? {
        group: () => {
          onboardingOfferGroup()
        },
        price: askOfferPrice,
        skipNow: offerSkipNow,
        prepare: prepareOnboardingOffer,
        open: openOnboardingOffer,
        up: cloudOfferHeld,
        setGuest: setCloudOfferGuest,
        guest: cloudOfferGuest,
      }
    : {
        group: () => undefined,
        price: () => null,
        skipNow: () => 'no-cloud',
        prepare: () => Promise.resolve<OfferSkip | null>('no-cloud'),
        open: (asks) => asks.then(() => false),
        up: () => false,
        setGuest: () => undefined,
        guest: () => null,
      }
}
