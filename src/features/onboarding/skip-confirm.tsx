// ============================================================
// Skip confirm — First Light asks once before a way out skips what it gets you
// ============================================================
//
// Three taps ask "are you sure?" first (owner request, 23 Oct 2026): the
// welcome's close, the Not now that skips the voiceprint (First light, the
// Fork and the voiceprint run), and the questions' Not now. Everything else
// leaves at once: the twin and the prints (the voiceprint is saved already),
// Keep's Not now, a replay, and a welcome with nothing left to offer.
//
// The beat underneath stays mounted while the confirm is open, so a first
// note can still land and the voiceprint run keeps counting. Two rules keep
// that honest:
// - Yes, skip runs the handler it was handed, and every handler reads the
//   flow's state when it runs, so it acts on the state at that moment.
// - When the beat it was asked on moves on underneath (the voiceprint
//   finished, the microphone was refused), or what it asks about goes (the
//   account's plan takes the questions' place), the question is no longer
//   true and the confirm closes by itself, counted neither as kept nor as
//   skipped.
//
// The events of each way out (`onboarding_skipped`, `onboarding_track_short`,
// the plan's decline) fire from its handler, so only after Yes, skip.

import type { Component } from 'solid-js'
import { createEffect, createSignal, Show, untrack } from 'solid-js'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import type { FeaturedPromo } from '@/db/services/billing-service'
import { currentBeat, micDenied, savedVoiceprints, voiceprint, } from '@/stores/onboarding-store'
import type { Beat, NextPart } from './flow'
import { trackOnboarding } from './funnel'
import styles from './skip-confirm.module.css'
import { WAYS_OUT } from './ways-out.messages'

/** What a way out skips: the whole intro, the voiceprint or the plan. */
export type SkipAsk = 'intro' | 'voiceprint' | 'plan'

/** A confirm's title and the line under it. */
export interface SkipWords {
  title: string
  body: string
}

/** The confirm's words (owner copy, 23 Oct 2026), looked up as they are drawn.
 *  The plan's are the plan feature's own (BeatPlan's PLAN_SKIP_ASK), handed
 *  in. */
export const SKIP_COPY = {
  intro: {
    get title() {
      return WAYS_OUT.skipIntro
    },
    get body() {
      return WAYS_OUT.stay
    },
  },
  voiceprint: {
    get title() {
      return WAYS_OUT.skipVoiceprint
    },
    get body() {
      return WAYS_OUT.voiceprintGets
    },
  },
  get keep() {
    return WAYS_OUT.keepGoing
  },
  get skip() {
    return WAYS_OUT.yesSkip
  },
  get rememberSkip() {
    return WAYS_OUT.dontShow
  },
  get gainVoiceprint() {
    return WAYS_OUT.gains('voiceprint')
  },
  get gainPlan() {
    return WAYS_OUT.gains('plan')
  },
  get gainSong() {
    return WAYS_OUT.gains('song')
  },
}

/** The beats each ask is put on. A way out on any other beat leaves at once. */
const ASKED_ON: Record<SkipAsk, readonly Beat[]> = {
  intro: ['sky'],
  voiceprint: ['first-light', 'fork', 'voiceprint'],
  plan: ['questions'],
}

/** One event a confirm opened, one it was kept, for each ask: the funnel
 *  carries no properties, so the name says which confirm it was. */
const ASKED_EVENT = {
  intro: 'onboarding_skip_asked_intro',
  voiceprint: 'onboarding_skip_asked_voiceprint',
  plan: 'onboarding_skip_asked_plan',
} as const satisfies Record<SkipAsk, string>
const KEPT_EVENT = {
  intro: 'onboarding_skip_kept_intro',
  voiceprint: 'onboarding_skip_kept_voiceprint',
  plan: 'onboarding_skip_kept_plan',
} as const satisfies Record<SkipAsk, string>

export interface IntroGainFacts {
  /** The flow's voiceprint run is ahead: none made in this run, none saved
   *  on this device, and the microphone not refused. */
  voiceprintDue: boolean
  /** What comes at the end: One song, the plan, or the Map, which is no gain. */
  next: NextPart
  /** The launch gift on offer, or null. */
  gift: FeaturedPromo | null
}

/** What staying in the intro gets, each line only while it applies. */
export function introGains(facts: IntroGainFacts): string[] {
  const lines: string[] = []
  if (facts.voiceprintDue) lines.push(SKIP_COPY.gainVoiceprint)
  if (facts.next === 'song') lines.push(SKIP_COPY.gainSong)
  if (facts.next === 'plan') lines.push(SKIP_COPY.gainPlan)
  // The gift as the Keep card names it, its title and fine print in one line.
  // Not the offer line under it ("Use all 5 by ..."): out of the card, the 5
  // has nothing to count.
  if (facts.gift !== null) lines.push(WAYS_OUT.gainGift(facts.gift.credits))
  return lines
}

interface Asking {
  kind: SkipAsk
  /** The beat it was asked on. */
  beat: Beat
  /** The way out the person tapped, run on Yes, skip. */
  skip: (remember?: boolean) => void
  /** Is what it asks about still there? */
  stillTrue: () => boolean
}

export interface SkipConfirm {
  /**
   * Ask before `skip` runs, or run it at once when nothing needs asking. Once
   * `stillTrue` turns false the question closes by itself, as it does when
   * the beat moves on.
   */
  ask: (
    kind: SkipAsk,
    skip: (remember?: boolean) => void,
    stillTrue?: () => boolean,
  ) => void
  /** The confirm itself, rendered inside the flow so it wears its skin. */
  Confirm: Component
}

/**
 * The confirm's state for one run of First Light. `next` is what the flow
 * ends on for this visitor, `gift` its launch gift (null with an account), and
 * `planWords` what the plan's confirm says.
 */
export function createSkipConfirm(
  host: { replay?: boolean },
  next: () => NextPart,
  gift: () => FeaturedPromo | null,
  planWords: SkipWords,
): SkipConfirm {
  const [asking, setAsking] = createSignal<Asking | null>(null)
  const [rememberSkip, setRememberSkip] = createSignal(false)

  // Someone with saved voiceprints has no run in the flow: their Fork offers
  // their prints and the Voice Mirror, never the 90 seconds, so the confirm
  // promises none.
  const voiceprintDue = (): boolean =>
    voiceprint() === null && savedVoiceprints().length === 0 && !micDenied()
  const gains = (): string[] =>
    introGains({
      voiceprintDue: voiceprintDue(),
      next: next(),
      gift: gift(),
    })

  const applies = (kind: SkipAsk): boolean => {
    if (host.replay === true || !ASKED_ON[kind].includes(currentBeat()))
      return false
    if (kind === 'intro') return gains().length > 0
    if (kind === 'voiceprint') return voiceprintDue()
    return true
  }

  // The beat moved on under the confirm (the voiceprint finished), or what it
  // asks about went, so it closes, counted as neither. Its trap hands the
  // focus back to the way out that opened it, a pass after First Light put it
  // on the new beat's heading, so the heading takes it back once the trap is
  // done.
  createEffect(() => {
    const open = asking()
    if (open === null) return
    if (currentBeat() === open.beat && open.stillTrue()) return
    setAsking(null)
    queueMicrotask(() =>
      document
        .querySelector<HTMLElement>('[data-onboarding-flow] [data-beat] h1')
        ?.focus({ preventScroll: true }),
    )
  })

  const ask: SkipConfirm['ask'] = (kind, skip, stillTrue = () => true) => {
    // One confirm at a time: a second way out reached while one is open
    // neither counts again nor swaps the handler.
    if (untrack(asking) !== null) return
    if (!untrack(() => applies(kind))) {
      // When nothing remains to offer on the intro (outside a replay), finish permanently.
      skip(kind === 'intro' && host.replay !== true ? true : undefined)
      return
    }
    trackOnboarding(ASKED_EVENT[kind])
    setRememberSkip(false)
    setAsking({ kind, beat: untrack(currentBeat), skip, stillTrue })
  }

  const keep = (): void => {
    const open = asking()
    if (open === null) return
    setAsking(null)
    trackOnboarding(KEPT_EVENT[open.kind])
  }

  const confirm = (): void => {
    const open = asking()
    if (open === null) return
    const remember = open.kind === 'intro' ? untrack(rememberSkip) : undefined
    setAsking(null)
    open.skip(remember)
  }

  const copy = (): SkipWords => {
    const kind = asking()?.kind ?? 'intro'
    return kind === 'plan' ? planWords : SKIP_COPY[kind]
  }

  const Confirm: Component = () => (
    <ConfirmDialog
      open={asking() !== null}
      title={copy().title}
      message={copy().body}
      details={asking()?.kind === 'intro' ? gains() : undefined}
      variant="stay"
      cancelLabel={SKIP_COPY.keep}
      confirmLabel={SKIP_COPY.skip}
      isolateKeyboard
      onConfirm={confirm}
      onCancel={keep}
    >
      <Show when={asking()?.kind === 'intro'}>
        <label class={styles.rememberRow}>
          <input
            type="checkbox"
            class={styles.rememberBox}
            checked={rememberSkip()}
            onChange={(e) => setRememberSkip(e.currentTarget.checked)}
          />
          <span>{SKIP_COPY.rememberSkip}</span>
        </label>
      </Show>
    </ConfirmDialog>
  )

  return { ask, Confirm }
}
