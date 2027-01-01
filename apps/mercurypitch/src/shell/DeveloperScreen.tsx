// ============================================================
// DeveloperScreen — the panels a TestFlight build has instead of devtools
// ============================================================
//
// The More sheet used to offer "Console", which called `setupDeveloperConsole()`
// — a function that mounts a host for a floating panel which renders nothing
// while its own Settings toggle is off. On the build where it matters most,
// the tap did nothing at all, every time (device round 1, P3).
//
// So the tile pushes this instead: the sections a build registered with
// `registerDeveloperSection`, on a screen with its own Back. The native entry
// registers "Native sign-in" there, which is where the Turnstile hostname a
// failure reports is printed. Two sections are the screen's own, Welcome and
// Language (LanguagePreview.tsx), which is a test build's way to every
// language it carries, the pseudo-language included.
//
// The floating console is not moved or duplicated here: it is a live log over
// whatever page you are on, which is a different thing from a screen you
// navigate to. Its switch is in the web Settings' developer tools only; this
// app's Settings has none, so a test build mounts it only when the key is set
// by hand (docs/agent/DEVICE-DEBUGGING.md, "Which console is in which build").
//
// NOTHING IMPORTS THIS DIRECTLY. `NativeShell` reaches it through a lazy
// import behind `VITE_PORTABLE_CONSOLE`, the same constant the tile and the
// portable console are behind, so a store build carries neither this module
// nor the panels it renders. A static import would have shipped the developer
// sign-in screen — every provider button and the token readout — inside the
// binary a reviewer installs.

import type { Component } from 'solid-js'
import { For } from 'solid-js'
import { accountHeld, needsSignIn } from '@/db/services/auth-service'
import { authVersion } from '@/db/services/user-service'
import { forgetUnaskedOffers } from '@/features/karaoke-room/cloud-offer-store'
import { karaokeSongs } from '@/features/karaoke-room/karaoke-songs'
import { planOnPhone } from '@/features/karaoke-room/phone-plan'
import { planSignedOut } from '@/features/karaoke-room/plan-note'
import { TAB_HOME } from '@/features/tabs/constants'
import { developerSections } from '@/lib/developer-sections'
import { KARAOKE_IMPORT, NATIVE_ONBOARDING } from '@/lib/native-build'
import { resetWelcome, WELCOME_SEEN_KEY } from '../alley/alley-welcome'
import { ONBOARDING_KEY, resetOnboarding } from '../onboarding/onboarding-flag'
import { replayOnboardingOffer } from '../onboarding/onboarding-offer'
import { LanguagePreview } from './LanguagePreview'
import { startAsNewPerson } from './new-person'
import { goToTab } from './shell-navigation'

/**
 * "Replay the welcome": the first run is the alley with its headline, and
 * the headline goes for good on the first door opened. This is the only way
 * to see it again on a phone that has opened one.
 */
const replayWelcome = (): void => {
  resetWelcome()
  goToTab(TAB_HOME)
}

/**
 * "Replay the onboarding": due again, and the welcome with it, so Rooms
 * shows its first-run headline and the next Sing door opens the onboarding,
 * as on a new install. Its Cloud offer (beat 9) comes again too, whatever
 * this phone's group, and past the offer's own caps: a tester who replays
 * it is there to see it. Only on a build that has it (NATIVE_ONBOARDING);
 * the offer only on one with Cloud, a plain conditional on KARAOKE_IMPORT
 * that a build without it folds away.
 */
const replayOnboarding = (): void => {
  resetOnboarding()
  if (KARAOKE_IMPORT) {
    replayOnboardingOffer()
    forgetUnaskedOffers()
  }
  resetWelcome()
  goToTab(TAB_HOME)
}

/**
 * Where a replay parts from a new install, which has no account behind it.
 * The replay leaves the session alone, so a phone signed in, or signed out
 * of an account, meets another offer than a new person does (owner's phone,
 * 27 Dec 2026). Reactive.
 */
function replayDiffers(): string {
  authVersion()
  if (planSignedOut()) {
    return ' Not as on a new install: this phone is signed out of an account that is subscribed, so the account page says so and the offer stays away.'
  }
  if (planOnPhone()) {
    return " Not as on a new person's phone: this one's Apple account is subscribed, so the account page says so and the offer stays away."
  }
  if (needsSignIn()) {
    return ' Not as on a new install: this phone is signed out of an account, so Subscribe asks for the sign-in first.'
  }
  if (karaokeSongs().subscribed) {
    return ' Not as on a new install: this phone is subscribed, so the offer stays away.'
  }
  return accountHeld()
    ? ' Not as on a new install: this phone is signed in, so the offer is for that account and asks for no other.'
    : ''
}

/** What Replay the onboarding does, said on its row: the offer with Cloud. */
function replayOnboardingSays(): string {
  const does = `Sets ${ONBOARDING_KEY} due and clears ${WELCOME_SEEN_KEY}, then opens Rooms: the next Sing door opens the onboarding`
  return KARAOKE_IMPORT
    ? `${does}, with its Cloud offer after the sung line.${replayDiffers()}`
    : `${does}.`
}

/** What Start as a new person does, and with Cloud what it can't undo. */
function newPersonSays(): string {
  const does =
    'Signs out, gives this phone a new identity and starts the app again with the first visit due. Songs and settings stay.'
  return KARAOKE_IMPORT
    ? `${does} A subscription stays with the phone's Apple or Google account, so Subscribe answers as it does after a new install.`
    : does
}

export const DeveloperScreen: Component = () => (
  <div class="mp-dev" data-testid="shell-developer">
    <section class="mp-dev__section" data-developer-section="welcome">
      <h3 class="mp-dev__title">Welcome</h3>
      <button
        type="button"
        class="mp-dev__row"
        data-testid="dev-replay-welcome"
        onClick={replayWelcome}
      >
        <span class="mp-dev__row-title">Replay the welcome</span>
        <span class="mp-dev__row-sub">
          Clears {WELCOME_SEEN_KEY} and opens Rooms, so the alley shows its
          first-run headline again until a door is opened.
        </span>
      </button>
      {NATIVE_ONBOARDING ? (
        <button
          type="button"
          class="mp-dev__row"
          data-testid="dev-replay-onboarding"
          onClick={replayOnboarding}
        >
          <span class="mp-dev__row-title">Replay the onboarding</span>
          <span class="mp-dev__row-sub">{replayOnboardingSays()}</span>
        </button>
      ) : null}
      {NATIVE_ONBOARDING ? (
        <button
          type="button"
          class="mp-dev__row"
          data-testid="dev-new-person"
          onClick={() => {
            startAsNewPerson()
          }}
        >
          <span class="mp-dev__row-title">Start as a new person</span>
          <span class="mp-dev__row-sub">{newPersonSays()}</span>
        </button>
      ) : null}
    </section>
    {/* Every language the build carries, the pseudo-language with them:
        a test build reaches the pseudo-language here and nowhere else. */}
    <section class="mp-dev__section" data-developer-section="language">
      <h3 class="mp-dev__title">Language</h3>
      <LanguagePreview />
    </section>
    <For each={developerSections()}>
      {(section) => (
        <section class="mp-dev__section" data-developer-section={section.id}>
          <h3 class="mp-dev__title">{section.title}</h3>
          {section.render()}
        </section>
      )}
    </For>
  </div>
)
