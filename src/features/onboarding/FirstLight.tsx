// ============================================================
// First Light — the beat orchestrator
// ============================================================
//
// Owns the shared frame (sky, progress hairline, escape) and swaps
// the current beat inside it. The traversal itself lives in flow.ts
// so the skip rules are testable without mounting anything.
//
// Lazy-loaded from App.tsx — a returning visitor pays nothing for a
// flow they have already walked.
//
// See docs/plans/onboarding-first-light.md.

import type { Component } from 'solid-js'
import { createEffect, createSignal, Match, on, onMount, Show, Switch, untrack, } from 'solid-js'
import { accountHeld, hasUpgradedAccount } from '@/db/services/auth-service'
import { listVoiceprints, saveVoiceprint, } from '@/db/services/voiceprint-service'
import { shareVoiceprintRecord } from '@/features/mirror/voiceprint-share'
import { BeatPlan, PLAN_SKIP_ASK } from '@/features/plan/BeatPlan'
import { stopTarget } from '@/features/plan/build-plan'
import { markPlanShown, planRecord } from '@/features/plan/plan-store'
import { createRevealAhead, twinMatch, } from '@/features/twin-reveal/reveal-loader'
import type { RevealState } from '@/features/twin-reveal/TwinRevealDoor'
import { openVoiceConstellation } from '@/features/voice-constellation/navigation'
import { shareOutcomeStatus } from '@/lib/card-share'
import { formatDate } from '@/lib/i18n/format'
import { isolateKeys } from '@/lib/keyboard-isolation'
import { giftOfferLine } from '@/lib/launch-gift-copy'
import type { F0Frame, MirrorResult, RangeResult } from '@/lib/mirror/metrics'
import { summarize } from '@/lib/mirror/metrics'
import { cleanRange, singerForRange } from '@/lib/mirror/singer-match'
import { leaveFor, onShownAgain } from '@/lib/page-leave'
import { startTabTour } from '@/lib/room-tour-door'
import type { StageInsets } from '@/lib/twin-reveal/reveal-frame'
import { useFocusTrap } from '@/lib/use-focus-trap'
import { claimGiftNow, giftWaiting, rememberGiftOffered, } from '@/stores/launch-gift-store'
import { advanceBeat, chooseTrack, closeOnboarding, comingBeat, currentBeat, deferOnboarding, finishOnboarding, firstNote, leaveOnboardingByLink, markMicDenied, micDenied, onboardingBeads, onboardingProgress, openBeat, recordFirstNote, recordSavedVoiceprints, recordVoiceprint, replayMode, savedVoiceprints, setBeatsAvailable, setPlanDue, voiceprint, voiceStrip, } from '@/stores/onboarding-store'
import { loadFeaturedPromo, offeredPromo } from '@/stores/promo-store'
import { openAuthModal, setActiveTab, startExercise } from '@/stores/ui-store'
import type { ActiveTab } from '@/types'
import { dismissNudge, shouldShowNudge } from './account-nudge'
import { BeatFirstLight } from './beats/BeatFirstLight'
import { BeatFork } from './beats/BeatFork'
import { BeatKeep } from './beats/BeatKeep'
import type { MapGift } from './beats/BeatMap'
import { BeatMap } from './beats/BeatMap'
import { BeatPrints } from './beats/BeatPrints'
import { BeatReveal } from './beats/BeatReveal'
import { BeatVoiceprint } from './beats/BeatVoiceprint'
import { pickFirstStop } from './first-stop'
import type { Beat, OnboardingTrack } from './flow'
import { BEAT_EVENT, isMapRoomId, MAP_ROOM_EVENT, MAP_STORE_EVENT, TRACK_EVENT, trackOnboarding, } from './funnel'
import { BeatMuseum } from './museum/BeatMuseum'
import styles from './onboarding.module.css'
import type { Plate } from './plates'
import { plateFor, platesAhead, plateSrc, TALL_QUERY } from './plates'
import type { EnteredRoomId, RoomId, RoomTarget } from './rooms'
import { SIDE_DOORS } from './rooms'
import type { SettledNote } from './settled-note'
import { createSkipConfirm } from './skip-confirm'
import { StarField } from './StarField'
import { glideStrip } from './voice-strip'
import { WAYS_OUT } from './ways-out.messages'

/**
 * The beats this build can render. Phase 3 adds 'keep'. Anything absent
 * is skipped by the traversal, so no half-built beat reaches a visitor.
 */
const RENDERABLE: readonly Beat[] = [
  'sky',
  'first-light',
  'fork',
  'prints',
  'voiceprint',
  'twin',
  'keep',
  'questions',
  'map',
]

export interface FirstLightProps {
  /** True when opened as a replay (#/map) rather than on first run. */
  replay?: boolean
  /**
   * Called once the flow's shell is in the DOM. App.tsx holds the
   * opening backdrop over a first visit until this fires, so the app
   * shell never flashes while this lazy chunk is still on the wire.
   */
  onReady?: () => void
}

export const FirstLight: Component<FirstLightProps> = (props) => {
  const [twin, setTwin] = createSignal<string | null>(null)

  let overlayRef: HTMLDivElement | undefined
  let frameRef: HTMLDivElement | undefined
  let railRef: HTMLDivElement | undefined

  // The twin's reveal has the whole screen while it is up. Its code comes as
  // the voiceprint starts, its card is printed before the last step.
  const ahead = createRevealAhead()
  const [reveal, setReveal] = createSignal<RevealState>('away')
  const staged = (): boolean => reveal() !== 'away'
  createEffect(() => {
    if (currentBeat() === 'voiceprint') ahead.fetch()
  })
  /** What the rail keeps of the reveal's stage: its button reaches lowest. */
  const stageInsets = (): StageInsets => {
    const way = railRef?.querySelector('button')
    if (way == null || overlayRef === undefined) return { top: 0, bottom: 0 }
    const { top } = overlayRef.getBoundingClientRect()
    return { top: way.getBoundingClientRect().bottom - top, bottom: 0 }
  }
  const handleRange = (range: RangeResult): void => {
    const match = twinMatch(range)
    if (match !== null) ahead.prepare(match)
  }

  // The four questions are asked while the person's plan is due: not answered
  // and not turned down. Read once, as the flow opens, and handed to the walk
  // (the store has no way to read the plan), so answering the questions in
  // this run never drops their beat from its own walk.
  const planDueAtOpen = untrack(() => {
    const record = planRecord()
    return record === null || record.status === 'shown'
  })
  setPlanDue(planDueAtOpen)
  // A sign-up that left from the questions resumes there, unless the plan was
  // answered since (another tab, another device): then the Map.
  if (!planDueAtOpen && untrack(currentBeat) === 'questions') openBeat('map')

  onMount(() => {
    props.onReady?.()
    // The account ask is a renderable beat only while it is due. A
    // visitor who declined last week walks the same flow without being
    // asked again — and the progress bar shortens to match, rather than
    // promising a step that never arrives. Someone with a real account has
    // nothing to create, so the ask disappears for them too (a replay used
    // to offer "Create a free account" to its own account holder). Real
    // means upgraded — anonymous identities hold tokens and are exactly
    // who the ask is for.
    const accountAskDue =
      !hasUpgradedAccount() && shouldShowNudge('onboarding-twin')
    const beats = accountAskDue
      ? RENDERABLE
      : RENDERABLE.filter((beat) => beat !== 'keep')
    setBeatsAvailable(beats)

    // What this visitor already has. Read once, here, rather than from
    // the fork: the fork must render the instant it is reached, and a
    // cloud round trip behind a beat would show the wrong copy first
    // and then rewrite it under the visitor's cursor. Failure is an
    // empty list, which is exactly the first-timer wording.
    void listVoiceprints()
      .then(recordSavedVoiceprints)
      .catch(() => recordSavedVoiceprints([]))

    // The launch gift the Keep beat and the Map offer, when the server
    // features one (promo-store). Shared with the header: one ask a page.
    void loadFeaturedPromo()
  })

  const isReplay = (): boolean => props.replay === true || replayMode()

  const gift = () => (accountHeld() ? null : offeredPromo())
  const replayHost = {
    get replay() {
      return isReplay()
    },
  }
  const skip = createSkipConfirm(replayHost, planDueAtOpen, gift, PLAN_SKIP_ASK)

  // Keep shown with the gift card, counted once beside `onboarding_keep`.
  let keepGiftCounted = false
  createEffect(() => {
    if (currentBeat() !== 'keep' || gift() === null || keepGiftCounted) return
    keepGiftCounted = true
    trackOnboarding('onboarding_keep_gift')
  })

  /**
   * The gift on the Map (launch offer plan, section 4.1). A declined
   * microphone hears no offer here; it meets the gift in Karaoke Night and
   * Settings. Signed in, it is the one-tap claim for an account from before
   * the gift was claimed on confirmation, and nothing once it has it.
   */
  const mapGift = (): MapGift | null => {
    if (accountHeld()) {
      const waiting = giftWaiting()
      return waiting === null
        ? null
        : {
            kind: 'waiting',
            credits: waiting.credits,
            offer: giftOfferLine(waiting),
          }
    }
    const promo = offeredPromo()
    if (promo === null || micDenied()) return null
    const kind = voiceprint() !== null ? 'keep' : 'join'
    return {
      kind,
      credits: promo.credits,
      // The keep line names the gift without its count, so it carries no
      // offer line: "Use all 5" would point at nothing on screen.
      offer: kind === 'join' ? giftOfferLine(promo) : null,
    }
  }

  const handleMapGift = () => {
    const shown = mapGift()
    if (shown === null) return
    trackOnboarding('onboarding_map_gift_tap')
    if (shown.kind === 'waiting') {
      void claimGiftNow()
      return
    }
    if (shown.kind === 'keep') {
      rememberGiftOffered()
      handleReopenAccount()
      return
    }
    // The gift is song separations for Karaoke Night, so the welcome mail
    // wears that room's picture.
    rememberGiftOffered()
    openAuthModal('register', { signupSource: 'karaoke' })
  }

  // One funnel event per beat entered, including the first.
  createEffect(() => {
    const event = BEAT_EVENT[currentBeat()]
    if (event !== undefined) trackOnboarding(event)
  })

  const handleTrack = (track: OnboardingTrack) => {
    chooseTrack(track)
    trackOnboarding(TRACK_EVENT[track])
    advanceBeat()
  }

  /**
   * Where every "Not now" lands before the Map: the four questions while the
   * plan is due, and the Map once it is answered or turned down. Straight
   * there, never through the traversal: a replay that still holds this
   * session's voiceprint has the account ask due, and the next beat after
   * the Fork would be Keep (review of PR 977).
   */
  const afterFirstLight = () => openBeat(planDueAtOpen ? 'questions' : 'map')

  /**
   * The Fork's "Not now": past the walk, with nothing measured (owner
   * decision V3). It is the old "Take me in" card moved to the top right, so
   * it keeps that card's event, `onboarding_track_short`, and stays
   * countable apart from the welcome's skip (`onboarding_skipped`). The
   * voiceprint stays where it is (V13).
   */
  const handleForkNotNow = () => {
    chooseTrack('short')
    trackOnboarding(TRACK_EVENT.short)
    afterFirstLight()
  }

  /** Share the voiceprint that was just made. Resolves to a line worth
   *  saying afterwards, and only for the one outcome nothing else announces:
   *  the share sheet speaks for itself and a saved file shows in the browser,
   *  but a link on the clipboard is silent. Its range goes only when the
   *  read was clean (isCleanRange), as the twin's own card shows it. */
  const handleShareVoiceprint = async (): Promise<
    ReturnType<typeof shareOutcomeStatus>
  > => {
    const result = voiceprint()
    if (result == null) return null
    const outcome = await shareVoiceprintRecord(
      {
        id: 'fresh',
        summary: summarize({ ...result, range: cleanRange(result.range) }),
        twin: twin(),
        source: 'onboarding',
        takenAt: new Date().toISOString(),
      },
      'face',
    )
    // First Light's own share count. Not the Mirror's `card_shared`: that one
    // is a live Google Ads conversion and has to go on meaning a share from
    // the Voice Mirror. Counted whichever way the card left, but not when the
    // sheet was opened and dismissed, and not when there was nothing to share.
    if (
      outcome === 'shared' ||
      outcome === 'downloaded' ||
      outcome === 'downloaded-link-copied'
    )
      trackOnboarding('onboarding_share')
    return outcome === 'downloaded-link-copied'
      ? shareOutcomeStatus(outcome)
      : null
  }

  /** A returning singer's fresh take: the Voice Mirror, where a voiceprint
   *  is made outside the flow (owner decision V12). */
  const handleAnotherVoiceprint = () => {
    trackOnboarding('onboarding_another_voiceprint')
    leaveForPage('/mirror')
  }

  const latestSaved = () => savedVoiceprints()[0] ?? null

  const savedWhen = (): string | null => {
    const record = latestSaved()
    if (record === null) return null
    const date = new Date(record.takenAt)
    if (Number.isNaN(date.getTime())) return null
    return formatDate(date, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  /** The live mic level while First light listens, 0 otherwise. */
  const [voiceLevel, setVoiceLevel] = createSignal(0)
  /** That level as the star's glow, 0 to 1, on the meter's own scale. */
  const voiceGlow = (): number => Math.min(1, voiceLevel() * 12)

  const handleHeard = (note: SettledNote) => {
    trackOnboarding('onboarding_mic_granted')
    recordFirstNote(note.note)
  }

  /**
   * The mic is unusable. Marking it denied makes every beat except the
   * questions and the Map inapplicable (neither needs a microphone), so a
   * single advance lands on the next of them: no special-case jump, and the
   * progress bar stays honest.
   */
  const handleMicDenied = () => {
    trackOnboarding('onboarding_mic_denied')
    markMicDenied()
    advanceBeat()
  }

  const handleVoiceprint = (result: MirrorResult, glides: F0Frame[][]) => {
    // The glides travel on as one line for the twin's stat card.
    recordVoiceprint(result, glideStrip(glides, result.range))
    const matched = singerForRange(result.range)
    setTwin(matched)

    // Save immediately, before the account is ever mentioned. The offer
    // at beat 7 is only honest if declining it costs nothing right now —
    // and it also means backing out mid-flow doesn't lose the take.
    void saveVoiceprint({
      summary: summarize(result),
      twin: matched,
      source: 'onboarding',
    })

    advanceBeat()
  }

  /**
   * Open a room and walk its tour: Merc's where it has one, else its
   * spotlight tour or, for Practice, the Guide's Singing section, started
   * through the room tour door as every way in starts one
   * (src/lib/room-tour-door.ts).
   *
   * No delay before the tour, matching every other caller (TourChipHost,
   * offerTourOnce): page-tour steps carry `requiredTab`, so the Walkthrough
   * switches tabs itself, and it already waits ~1s per step for a target to
   * become visible. Closing the overlay first is enough — a hand-rolled
   * frame of delay would be a second, weaker copy of a budget the engine
   * owns.
   */
  const handleRoomTour = (
    target: RoomTarget,
    tab: ActiveTab,
    roomId: RoomId,
  ) => {
    trackOnboarding('onboarding_map_room')
    trackOnboarding(MAP_ROOM_EVENT[roomId])
    if (target.kind === 'tab') setActiveTab(target.tab as ActiveTab)
    leave()
    startTabTour(tab)
  }

  const handleCreateAccount = () => {
    if (hasUpgradedAccount()) {
      // A real account appeared mid-flow (another tab, or after the
      // mount check): there is nothing to create. Just move on.
      advanceBeat()
      return
    }
    trackOnboarding('onboarding_account_created')
    if (gift() !== null) rememberGiftOffered()
    // The shared AuthModal on its register pane - no navigation hand-off.
    // The old '#/settings/account' hash-jump left the flow entirely, which
    // raced the teardown (a dead first click in testing), landed on a
    // signed-out settings section, AND skipped what comes after Keep - the
    // four questions while the plan is due, the Map once it is answered -
    // so creating an account was the one path that never saw it. The modal
    // (z 3200) opens above the flow (z 3000); underneath, the flow advances
    // to that next beat, so closing the modal lands exactly where the button
    // promised. A Google sign-up resumes there too (armOnboardingResume).
    advanceBeat()
    openAuthModal('register')
  }

  /**
   * The Map's way back to the account offer. Unlike handleCreateAccount
   * it does not advance — the Map is already the last beat, and closing
   * the modal should leave them looking at the map they were reading.
   */
  const handleReopenAccount = () => {
    trackOnboarding('onboarding_account_created')
    openAuthModal('register')
  }

  const handleDismissAccount = () => {
    trackOnboarding('onboarding_account_dismissed')
    dismissNudge('onboarding-twin')
    advanceBeat()
  }

  const leave = () => {
    // A replay must not re-close the first run's seen-flag logic —
    // it was already set the first time through.
    if (isReplay()) closeOnboarding()
    else finishOnboarding()
  }

  const leaveByLink = () => leaveOnboardingByLink(isReplay())

  /** To a room with a page of its own (Karaoke Night, the Mirror, a lesson).
   *  The flow is over at once and stays drawn until that page is here. */
  const leaveForPage = (href: string) => {
    leaveByLink()
    leaveFor(href)
  }

  const handleSkip = (remember = false) => {
    if (isReplay()) return closeOnboarding()
    trackOnboarding('onboarding_skipped')
    if (!remember) return deferOnboarding()
    markPlanShown('welcome-skip')
    finishOnboarding()
  }

  /**
   * "Not now" on First light, the voiceprint, the twin and the prints: where
   * the Fork's does (owner decision V9, 11 Oct 2026), rather than out of the
   * flow onto an app the visitor has not been shown. Nothing is measured on
   * the way: a voiceprint run in progress is dropped with its beat. The
   * event stays `onboarding_skipped`, so the skip rate reads straight across
   * the change; the next beat then counts its own arrival.
   */
  const handleNotNow = () => {
    trackOnboarding('onboarding_skipped')
    afterFirstLight()
  }

  /** The beats that are mostly words: the sky recedes behind them, so its
   *  lines do not run through the copy. */
  const textHeavy = (): boolean =>
    currentBeat() === 'map' ||
    currentBeat() === 'keep' ||
    currentBeat() === 'questions'

  /** The picture behind the current beat (plates.ts). */
  const plate = (): Plate => plateFor(currentBeat())

  /** Is Merc drawn where the star field's arc runs: on a plate, or on the
   *  questions? Or is the whole field behind the twin's reveal? */
  const fieldAway = (): boolean =>
    plate() !== 'plain' || currentBeat() === 'questions' || staged()

  /** The plain sky recedes behind the word beats, and behind the
   *  voiceprint: on a wide screen its brightest lines cross the step
   *  counter and the instructions at the top of the frame (measured at
   *  2.1:1 against the counter before this). The stars stay as they are;
   *  only the picture steps back. */
  const plateRecedes = (): boolean =>
    textHeavy() || currentBeat() === 'voiceprint'

  // Fetch the next beats' pictures while this one is being read, so the
  // next plate fades in on its picture rather than on an empty frame.
  const fetched = new Set<string>()
  createEffect(() => {
    const ahead = platesAhead(currentBeat())
    if (ahead.length === 0 || typeof Image === 'undefined') return
    const tall =
      typeof window.matchMedia === 'function' &&
      window.matchMedia(TALL_QUERY).matches
    for (const next of ahead) {
      const src = plateSrc(next, tall)
      if (fetched.has(src)) continue
      fetched.add(src)
      const image = new Image()
      image.decoding = 'async'
      image.src = src
    }
  })

  const handleDone = () => {
    trackOnboarding('onboarding_done')
    leave()
  }

  const goTo = (target: RoomTarget, finish = true) => {
    if (target.kind === 'tab') {
      if (target.drill !== undefined) startExercise(target.drill)
      else setActiveTab(target.tab)
      if (finish) leave()
      else if (isReplay()) closeOnboarding()
      else deferOnboarding()
      return
    }
    if (finish) return leaveForPage(target.href)
    if (isReplay()) leaveOnboardingByLink(true)
    else onShownAgain(deferOnboarding)
    leaveFor(target.href)
  }

  const handleEnterRoom = (target: RoomTarget, roomId: EnteredRoomId) => {
    trackOnboarding('onboarding_map_room')
    // A room counts which room it was, a door under the grid which door.
    if (isMapRoomId(roomId)) trackOnboarding(MAP_ROOM_EVENT[roomId])
    const door = SIDE_DOORS.find((d) => d.id === roomId)
    if (door !== undefined) trackOnboarding(door.event)
    console.info('[onboarding] entering room', roomId)
    goTo(target)
  }

  // Direct jump from Beat 1 defers onboarding for this visit without completing it.
  const handleSkyRoom = (target: RoomTarget) => {
    trackOnboarding('onboarding_map_room')
    goTo(target, false)
  }

  /** True when browsing the hall as a returning visitor (Rooms chip / replay) or after capturing a voiceprint. */
  const voiceIntroDone = (): boolean => isReplay() || voiceprint() !== null

  // aria-modal is a claim; holding focus is what makes it true. Without
  // the trap the overlay never took focus, so the first Tab landed in the
  // obscured app behind it (CLAUDE-JOURNEY-018). Same shared trap as every
  // other modal: focus in on open, Tab cycles inside, focus restored on
  // unmount. No onClose — Escape must not skip onboarding; leaving is a
  // deliberate choice the beats themselves offer.
  //
  // Focus opens on the beat, not on the first control in the DOM: that is
  // the close button at the top right, and focused on open it wore its
  // ring on the welcome, pointing at the way out. From the beat, the first
  // Tab reaches the beat's own button.
  useFocusTrap(() => overlayRef, {
    isOpen: () => true,
    // The app's shortcuts listen on window and the flow opens over live tabs:
    // Space would play the tab behind and kill a button's activation, M would
    // toggle the microphone. A stopped keydown never reaches Solid's delegated
    // listeners (on the document), so key handlers in here are native
    // (`on:keydown`), as the Map's tour link is.
    isolateKeyboard: isolateKeys,
    initialFocus: () => frameRef,
  })

  // Every beat after the first opens on its heading, focused by script
  // (tabindex -1, so never a Tab stop), and at the top of the frame. A
  // screen reader announces where the visitor landed, and the next Tab
  // starts inside the new beat. Without it the button that was just
  // pressed unmounted with its beat, focus fell to the page, and the
  // trap's fallback handed the next Tab to the first control in the
  // overlay, which was the way out.
  createEffect(
    on(
      currentBeat,
      () => {
        const frame = frameRef
        if (frame === undefined) return
        frame.scrollTop = 0
        const heading = frame.querySelector<HTMLElement>('[data-beat] h1')
        if (heading === null) return
        heading.tabIndex = -1
        heading.focus({ preventScroll: true })
      },
      { defer: true },
    ),
  )

  return (
    <div
      ref={overlayRef}
      class={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={WAYS_OUT.welcome}
      // Takes focus from a press, never from Tab. A press on the overlay
      // outside the frame (the picture behind the beat, the rail) would drop
      // focus to the page, and a key sent from there is not stopped by
      // isolateKeyboard, which holds only for keys sent from inside. The frame
      // does the same for its own words. No ring: `.overlay:focus`.
      tabIndex={-1}
      // A stable hook for the E2E overlay helper. The class is a CSS
      // module, so its name is a build hash and nothing outside this file
      // can match on it — which is exactly how this flow ended up
      // swallowing the clicks of every spec that dismisses overlays.
      data-onboarding-flow
    >
      {/* Keyed, so a new picture mounts fresh and fades in over the
          ground rather than snapping in under the beat's own entrance. */}
      <Show when={currentBeat() === 'sky'}>
        <div data-plate="museum" aria-hidden="true" />
      </Show>
      <Show when={currentBeat() !== 'sky' && plate()} keyed>
        {(art) => (
          <div
            class={`${styles.plate} ${
              art === 'plain'
                ? plateRecedes()
                  ? styles.plateRecede
                  : ''
                : styles.plateArt
            }`}
            data-plate={art}
            aria-hidden="true"
          >
            {/* First light's star is painted apart from its picture, so
                the sky stays dark until the first note lands (owner
                decision V11). Before that, a glow where it will light
                follows the voice; the note lights the star itself. It
                stays lit behind the Fork, which shares the picture. */}
            <Show when={art === 'first-light'}>
              <span
                class={styles.plateStar}
                data-star
                data-lit={firstNote() !== null ? 'true' : 'false'}
                style={{
                  '--voice': String(Math.round(voiceGlow() * 100) / 100),
                }}
              >
                <span class={styles.plateStarGlow} />
                <span class={styles.plateStarLight} />
              </span>
            </Show>
          </div>
        )}
      </Show>
      {/* The arc is the same walk the hairline measures, drawn as a
          journey: one bead per beat, lit behind, accented under foot,
          hollow ahead. */}
      {/* Merc's plates paint their own sky, and the questions draw Merc
          themselves, at the top of the frame, where the arc runs (his box
          spans about 60-156 px on a phone, the arc about 90-141 px of 844).
          On a phone the arc's beads would sit on Merc himself in both, so
          the field steps out while either is up. It stays mounted, so its
          sweep and lit beads are where they were when it comes back, and
          paused, so it draws nothing while it is away. The hairline still
          shows the progress. */}
      <div
        class={styles.field}
        classList={{ [styles.fieldAway]: fieldAway() }}
        aria-hidden="true"
      >
        <StarField
          recede={textHeavy()}
          paused={fieldAway()}
          beads={onboardingBeads().count}
          beadIndex={onboardingBeads().index}
        />
      </div>

      <div
        ref={frameRef}
        class={styles.frame}
        classList={{ [styles.frameStage]: staged() }}
        tabIndex={-1}
      >
        <Switch>
          <Match when={currentBeat() === 'sky'}>
            <BeatMuseum
              voiceIntroDone={voiceIntroDone}
              onContinue={() => advanceBeat()}
              onEnterRoom={handleSkyRoom}
              onAnotherVoiceprint={handleAnotherVoiceprint}
              onSkip={() => skip.ask('intro', handleSkip)}
            />
          </Match>
          <Match when={currentBeat() === 'first-light'}>
            <BeatFirstLight
              onHeard={handleHeard}
              onContinue={() => advanceBeat()}
              onDenied={handleMicDenied}
              onLevel={setVoiceLevel}
            />
          </Match>
          <Match when={currentBeat() === 'fork'}>
            <BeatFork
              firstNote={firstNote()}
              savedCount={savedVoiceprints().length}
              savedWhen={savedWhen()}
              onChoose={handleTrack}
              onAnother={handleAnotherVoiceprint}
            />
          </Match>
          <Match when={currentBeat() === 'prints'}>
            <BeatPrints
              records={savedVoiceprints()}
              planDue={planDueAtOpen}
              onContinue={() => advanceBeat()}
              onAnother={handleAnotherVoiceprint}
              onExplore={openVoiceConstellation}
            />
          </Match>
          <Match when={currentBeat() === 'voiceprint'}>
            <BeatVoiceprint
              onComplete={handleVoiceprint}
              onDenied={handleMicDenied}
              onRange={handleRange}
            />
          </Match>
          <Match when={currentBeat() === 'twin' && voiceprint() !== null}>
            <BeatReveal
              result={voiceprint() as MirrorResult}
              strip={voiceStrip()}
              planDue={planDueAtOpen}
              ahead={ahead}
              keeps={comingBeat() === 'keep'}
              insets={stageInsets()}
              onState={setReveal}
              onContinue={() => advanceBeat()}
              onShare={handleShareVoiceprint}
            />
          </Match>
          <Match when={currentBeat() === 'map'}>
            <BeatMap
              voiceprint={voiceprint()}
              replay={isReplay()}
              onEnter={handleEnterRoom}
              onTour={handleRoomTour}
              onDone={handleDone}
              /* Only when there is something to save and nothing holding
                 it. Not gated on shouldShowNudge: the quiet period exists
                 to stop the OFFER from re-asking, and this is not an ask
                 — it is the way back for somebody who just closed the
                 form, which is exactly the moment a quiet period would
                 hide it. `accountHeld` is reactive, so it disappears the
                 moment they sign up without the flow being re-entered. */
              onKeep={
                voiceprint() !== null && !accountHeld()
                  ? handleReopenAccount
                  : undefined
              }
              gift={mapGift()}
              onGift={handleMapGift}
              onStoreClick={(store) => trackOnboarding(MAP_STORE_EVENT[store])}
            />
          </Match>
          <Match when={currentBeat() === 'keep'}>
            <BeatKeep
              twin={twin()}
              voiceprint={voiceprint()}
              strip={voiceStrip()}
              gift={gift()}
              onCreateAccount={handleCreateAccount}
            />
          </Match>
          <Match when={currentBeat() === 'questions'}>
            <BeatPlan
              voiceprint={() => pickFirstStop(voiceprint())}
              gift={mapGift}
              onHome={leave}
              askBeforeDecline={(...args) => skip.ask('plan', ...args)}
              onRooms={() => openBeat('map')}
              onLeaveByLink={leaveByLink}
              // A card's stop: the plan counted it, so it is no Map room.
              onEnterStop={(stop) => goTo(stopTarget(stop))}
            />
          </Match>
        </Switch>
      </div>

      {/* After the frame in the DOM, so Tab reaches the beat's own controls
          before the way out; `order` keeps it at the top on screen. */}
      <Show when={currentBeat() !== 'sky'}>
        <div
          ref={railRef}
          class={styles.rail}
          classList={{ [styles.railAway]: reveal() === 'turning' }}
        >
          <div class={styles.progress}>
            {/* Floored at 10%: an empty bar on the first screen reads as
              "nothing has happened yet", and endowed progress is the
              cheapest honest encouragement we have. */}
            <div
              class={styles.progressFill}
              style={{
                width: `${Math.max(10, Math.round(onboardingProgress() * 100))}%`,
              }}
            />
          </div>
          {/* One way out, top right (owner decisions V1 and V8): Not now on
            Keep declines the account; on Fork/voiceprint/first-light it skips
            ahead to questions or Map. Questions, Map and BeatMuseum carry their
            own exits so the rail adds none. */}
          <Switch>
            <Match when={currentBeat() === 'keep'}>
              <button
                type="button"
                class={styles.railAction}
                onClick={handleDismissAccount}
              >
                {WAYS_OUT.notNow}
              </button>
            </Match>
            <Match when={currentBeat() === 'fork'}>
              <button
                type="button"
                class={styles.railNotNow}
                onClick={() => skip.ask('voiceprint', handleForkNotNow)}
              >
                {WAYS_OUT.notNow}
              </button>
            </Match>
            <Match
              when={currentBeat() !== 'map' && currentBeat() !== 'questions'}
            >
              <button
                type="button"
                class={styles.railNotNow}
                onClick={() => skip.ask('voiceprint', handleNotNow)}
              >
                {WAYS_OUT.notNow}
              </button>
            </Match>
          </Switch>
        </div>
      </Show>
      <skip.Confirm />
    </div>
  )
}

export default FirstLight
