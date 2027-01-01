// ============================================================
// ShellScreens — the pushed screen on top of the stack, and only that one
// ============================================================
//
// Settings is the root of a stack (S6, decision D1 A): its rows push screens
// of their own, and those can push again. Only the TOP screen is drawn. A
// screen underneath is not hidden behind the one above but gone, because two
// copies of the same bar would be two Backs under one thumb, two matches for
// every probe that looks for one, and a screen reader walking a page the eye
// cannot see. What a screen needs to come back to lives in a store, not in a
// component that stayed mounted.
//
// Keyed on the id, so moving between levels re-creates the screen rather
// than morphing one into the other.

import type { Component, JSX } from 'solid-js'
import { createEffect, Show } from 'solid-js'
import { deviceNoun } from '@/lib/device-noun'
import { LANGUAGE_CHOICE } from '@/lib/i18n/locale'
import { KaraokeStudioScreen } from './KaraokeStudioScreen'
import { isFullBleed, isPremiumRoom } from './premium-rooms'
import { PushedScreen } from './PushedScreen'
import { RoomVisit } from './room-visit'
import { RoomVolumeHint } from './RoomVolumeHint'
import type { PushedScreen as PushedScreenId } from './run-shell-store'
import { pushed, pushedStack, pushScreen } from './run-shell-store'
import { SCREEN_TITLES } from './screen-titles.messages'
import { AboutScreen } from './settings/AboutScreen'
import { AccountNameScreen } from './settings/AccountNameScreen'
import { AccountScreen } from './settings/AccountScreen'
import { AppearanceScreen } from './settings/AppearanceScreen'
import { BlockedSingersScreen } from './settings/BlockedSingersScreen'
import { DeleteAccountScreen } from './settings/DeleteAccountScreen'
import { DevicesScreen } from './settings/DevicesScreen'
import { KaraokeSettingsScreen } from './settings/KaraokeSettingsScreen'
import { LANGUAGE } from './settings/language-words'
import { LanguageScreen } from './settings/LanguageScreen'
import { openedNoticeName } from './settings/licenses-list'
import { LicensesScreen } from './settings/LicensesScreen'
import { LicenseTextScreen } from './settings/LicenseTextScreen'
import { MicrophoneScreen } from './settings/MicrophoneScreen'
import { RoomNoiseScreen } from './settings/RoomNoiseScreen'
import { SettingsScreen } from './settings/SettingsScreen'
import { StorageScreen } from './settings/StorageScreen'
import { ThisPhoneScreen } from './settings/ThisPhoneScreen'
import { backFromPushed } from './shell-navigation'

export interface ShellScreensProps {
  /**
   * The developer screen, on a build that has one. NativeShell owns the lazy
   * import behind the build constant, so a store build passes nothing and
   * carries no chunk for it.
   */
  developer?: Component
  /**
   * The Long note exercise, on a build with the premium exercises. Passed in
   * for the same reason as `developer`: NativeShell owns the lazy import
   * behind `PREMIUM_EXERCISES`, so a build without them carries no chunk
   * for it.
   */
  longNote?: Component
  /** The Echo exercise, passed in as Long note is, for the same reason. */
  echo?: Component
  /** The Lip roll exercise, passed in as Long note is, for the same reason. */
  lipRoll?: Component
  /** The Ng slides exercise, passed in as Long note is, for the same reason. */
  ngSlides?: Component
  /** The Warm-up's path, passed in as Long note is, for the same reason. */
  warmUp?: Component
  /** Home note, the first Ear room, passed in as Long note is. */
  homeNote?: Component
  /** First note, the second Ear room, passed in as Long note is. */
  firstNote?: Component
  /** Leap, the third Ear room, passed in as Long note is. */
  leap?: Component
  /** Harmony, the fourth Ear room, passed in as Long note is. */
  harmony?: Component
  /**
   * Leagues, on a build with them (NATIVE_LEAGUES): passed in as Developer
   * is, so a build without them carries no chunk for it.
   */
  leagues?: Component
  /** The Legend room, on a build with it (NATIVE_LEAGUES). */
  legend?: Component
  /**
   * Community and a shared result opened from it, on a build with them
   * (NATIVE_COMMUNITY): passed in as Developer is, so a store build carries
   * no chunk for either.
   */
  community?: Component
  communityResult?: Component
  /**
   * The party on a TV, opened from the Karaoke room's options, on a build
   * with it (PARTY_HOST): passed in as Developer is, with its title, so a
   * build without it carries neither its chunk nor its words.
   */
  party?: PartyScreenWay
  /**
   * Voice Constellation, opened from the native Progress page, on a build
   * with it (NATIVE_PROGRESS): passed in as Developer is, so a store build
   * carries no chunk for it.
   */
  voiceConstellation?: Component
}

/**
 * The screens whose title is a message of its own (screen-titles.messages.ts):
 * all but the device's own, a license text, the Language screen, the
 * Developer screen and the party's, each named in `titleOf`.
 */
type TitledScreen = Exclude<
  PushedScreenId,
  'this-phone' | 'license-text' | 'language' | 'developer' | 'party'
>

/** The party's screen and what its bar says. */
export interface PartyScreenWay {
  readonly Screen: Component
  readonly title: () => string
}

/**
 * The screens that hand the focus to their title as they are pushed
 * (PushedScreen.tsx): Community's two, the party and Voice Constellation, so a screen
 * reader starts at the top of what opened. The others keep the focus rules
 * they were built with.
 */
const TITLE_FOCUS: ReadonlySet<PushedScreenId> = new Set([
  'community',
  'community-result',
  'party',
  'voice-constellation',
])

/**
 * The screens a swipe in from the left edge takes off, as Back does
 * (edge-swipe.ts). Voice Constellation for now: a page to look through and
 * leave, with nothing on it that drags sideways.
 */
const SWIPE_BACK: ReadonlySet<PushedScreenId> = new Set(['voice-constellation'])

/**
 * The device's own screen is named for what it is: "This iPad" on an iPad.
 * The Language screen's title reads in the language shown, in a build that
 * has the screen (LANGUAGE_CHOICE): one that offers English alone folds it,
 * and its words, out. Developer, a test build's screen, stays English.
 */
function titleOf(screen: PushedScreenId, party?: PartyScreenWay): string {
  // A license text carries its entry's name: the words of its row.
  if (screen === 'license-text') {
    return openedNoticeName() ?? SCREEN_TITLES.licenses
  }
  if (screen === 'language') return LANGUAGE_CHOICE ? LANGUAGE.title : ''
  if (screen === 'this-phone') return SCREEN_TITLES['this-phone'](deviceNoun())
  if (screen === 'developer') return 'Developer'
  if (screen === 'party') return party?.title() ?? ''
  return SCREEN_TITLES[screen satisfies TitledScreen]
}

/**
 * A screen only some builds carry (passed in, behind its build constant),
 * or nothing on a build without it.
 */
function drawn(Screen: Component | undefined): JSX.Element {
  return Screen === undefined ? null : <Screen />
}

export function ShellScreens(props: ShellScreensProps): JSX.Element {
  // How far down each screen stood as another was pushed over it. Back draws
  // the one under it anew, and without this it came back at its top, with the
  // row that was tapped out of sight.
  const places = new Map<PushedScreenId, number>()
  createEffect(() => {
    const stack = pushedStack()
    for (const screen of places.keys()) {
      if (!stack.includes(screen)) places.delete(screen)
    }
  })

  const body = (screen: PushedScreenId): JSX.Element => {
    switch (screen) {
      case 'settings':
        return <SettingsScreen onPush={pushScreen} />
      case 'account':
        return <AccountScreen />
      case 'account-name':
        return <AccountNameScreen />
      case 'devices':
        return <DevicesScreen />
      case 'blocked-singers':
        return <BlockedSingersScreen />
      case 'delete-account':
        return <DeleteAccountScreen />
      case 'microphone':
        return <MicrophoneScreen />
      case 'room-noise':
        return <RoomNoiseScreen />
      case 'storage':
        return <StorageScreen />
      case 'this-phone':
        return <ThisPhoneScreen />
      case 'appearance':
        return <AppearanceScreen />
      case 'language':
        return LANGUAGE_CHOICE ? <LanguageScreen /> : null
      case 'about':
        return <AboutScreen />
      case 'licenses':
        return <LicensesScreen />
      case 'license-text':
        return <LicenseTextScreen />
      case 'karaoke':
        return <KaraokeSettingsScreen />
      case 'karaoke-studio':
        return <KaraokeStudioScreen />
      case 'long-note':
        return drawn(props.longNote)
      case 'echo':
        return drawn(props.echo)
      case 'lip-roll':
        return drawn(props.lipRoll)
      case 'ng-slides':
        return drawn(props.ngSlides)
      case 'warm-up':
        return drawn(props.warmUp)
      case 'home-note':
        return drawn(props.homeNote)
      case 'first-note':
        return drawn(props.firstNote)
      case 'leap':
        return drawn(props.leap)
      case 'harmony':
        return drawn(props.harmony)
      case 'developer':
        return drawn(props.developer)
      case 'leagues':
        return drawn(props.leagues)
      case 'legend':
        return drawn(props.legend)
      case 'community':
        return drawn(props.community)
      case 'community-result':
        return drawn(props.communityResult)
      case 'party':
        return drawn(props.party?.Screen)
      case 'voice-constellation':
        return drawn(props.voiceConstellation)
    }
  }

  return (
    <Show when={pushed()} keyed>
      {(screen) => (
        <PushedScreen
          title={titleOf(screen, props.party)}
          onBack={backFromPushed}
          bleed={isFullBleed(screen)}
          focusTitle={TITLE_FOCUS.has(screen)}
          swipeBack={SWIPE_BACK.has(screen)}
          place={places.get(screen)}
          onGone={(place) => places.set(screen, place)}
        >
          {/* One iOS volume from the door to the way out (room-visit.ts):
              before the room, so its first sound already has it. */}
          {isPremiumRoom(screen) ? <RoomVisit room={screen} /> : null}
          {body(screen)}
          {/* A premium room's notes play through the phone's volume: the
              hint asks for it to go up while it is down (RoomVolumeHint). */}
          {isPremiumRoom(screen) ? <RoomVolumeHint /> : null}
        </PushedScreen>
      )}
    </Show>
  )
}
