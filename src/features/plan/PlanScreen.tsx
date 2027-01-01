// ============================================================
// PlanScreen — your plan: up to three stops, each built from the answers
// ============================================================
//
// What ends the four questions: Merc's line, the headline, a card for each
// stop the plan has (Start here big, then the others), the menu switch
// when the plan offers one, and the ways on (Start here, Show me around, See
// every room, Not now). The plan is the host's to build; this screen shows it
// as it is given, with every word of it from build-plan.ts, plan-copy.ts and
// questions.ts, the few of its own from plan-screens.messages.ts, and none
// retyped here, and says what was tapped. It opens nothing itself.
//
// Seven things are easy to break:
//
// - The chips fly as the screen mounts (fly-chips.ts): each from the pill
//   that made it, the rest rising in. It reads where the chips stand, so no
//   card slides in, and a card never makes a stacking context (see the
//   stylesheet), or a chip would go under the next card on its way.
// - The credits line sits on whichever card is Karaoke Night, Start here or
//   Play (a voiceprint can lead with it), and on no other. It wears the icon
//   of what it says: a gift, the gift; a balance or a first pack, the credit
//   coin First Light draws beside its credit counts, as neither is a present.
// - A stop's reason can be empty: a plan rebuilt from the stored record has
//   no voiceprint reason. Then the card has no reason line, not an empty one.
// - Merc is the host's. The screen never mounts one; it reports `celebrate`
//   as the plan opens and `point`, at Start here, a moment later. Where Merc
//   can be drawn live it fetches his showcase and the coach as it opens
//   (warmPlanShowcase), so "Show me around" does not wait for them.
// - The screen fills the host's box and scrolls its own content (what the
//   host owes the screens is in PlanExits.tsx's header). The cards and the
//   switch are in the scroll region, and so is Change my answers, last in it,
//   when the host gives a way to change them; the ways on are a row under it,
//   never pinned over it, so no card is partly under them. Not now is
//   PlanExits': it sits in the corner of the host's box, outside the region,
//   and comes last in the DOM, so Tab meets the plan first.
// - The main button starts the first stop, exactly as its card does: the same
//   `onOpenStop` with the plan's own Start here, so the same count and the
//   same way in, and its label is the card's own kicker (the owner: the
//   biggest button starts the recommended stop, not a tour). Show me around
//   stays beside it as the second button, and still enters Start here with
//   its room's tour; See every room is the quiet link.
//
// - A lesson's cover carries its title in the picture, so its card shows it
//   whole (`data-cover`), where a room's cover is cropped to the card's
//   shape. The stylesheet says how at each width.
//
// The Ear Quiz is offered beside an exercise, on this screen and never as a
// step of its own (lib/ear/quiz-offer.ts says to whom): a card after the
// stops where the plan holds an ear exercise, one quiet line under them where
// it holds a voice exercise. It is no stop: it is not in the plan's record,
// and Home's card does not list it.
//
// What the host sees: onOpenStop with the card's own stop, from the card or
// the main button; onScopeChange with what the switch should now be (it is
// the host's to keep); onShowMeAround, onSeeEveryRoom, onEarQuiz,
// onChangeAnswers and onNotNow with nothing.

import type { JSX } from 'solid-js'
import { createMemo, createUniqueId, For, Index, onCleanup, onMount, Show, } from 'solid-js'
import { CreditCoin } from '@/components/billing/CreditCoin'
import { GiftIcon } from '@/components/billing/GiftIcon'
import type { CreditsLine } from '@/components/billing/plan-credits'
import { ChevronLeft } from '@/components/icons'
import { EAR_QUIZ_PAGE, quizOffered } from '@/lib/ear/quiz-offer'
import { QUIZ_OFFER } from '@/lib/ear/quiz-offer.messages'
import type { MercState } from '@/lib/merc/constants'
import { canRunLiveMerc } from '@/lib/merc/gpu-gate'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { latestCalibration } from '@/stores/ear-lab-store'
import type { Plan, PlanStop, ScopeOffer } from './build-plan'
import { coverHasWords, exerciseIn, PLAN_DESTS, planStops } from './build-plan'
import { flyChips } from './fly-chips'
import { KICKER, PLAN_PLACES } from './plan-copy'
import { stillFor } from './plan-merc'
import { PLAN_SCREENS } from './plan-screens.messages'
import { warmPlanShowcase } from './plan-showcase'
import { PlanExits } from './PlanExits'
import styles from './PlanScreen.module.css'
import { MERC_INTRO } from './questions'

/** Merc cheers as the plan opens; by now the chips have landed and he points. */
export const CELEBRATE_MS = 1200

/** A plan opened without the questions before it: every chip rises in. */
const NO_PILLS: ReadonlyMap<string, DOMRect> = new Map()

export interface PlanScreenProps {
  plan: Plan
  /** The credits line, for the Karaoke Night card; null when there is none to show. */
  credits: CreditsLine | null
  /** Is the menu switch on? It is off until the person taps it. */
  scopeOn: boolean
  /**
   * Where each answer from the last question sat on screen, by its label: its
   * chip flies in from there. Read once, as the screen opens.
   */
  fromPills?: ReadonlyMap<string, DOMRect>
  onScopeChange: (on: boolean) => void
  /** Merc's pose, as the screen asks for it. The host's one MercPresence draws him. */
  onMercState: (s: MercState) => void
  onShowMeAround: () => void
  onOpenStop: (stop: PlanStop) => void
  onSeeEveryRoom: () => void
  /** The link to the quiz was pressed; the link itself goes there. */
  onEarQuiz: (event: MouseEvent) => void
  /**
   * Back to the questions, on the answers given. Given only where an answered
   * plan is looked at again (the layer's review): then "Change my answers"
   * ends the scroll region, after the cards and before the ways on. First
   * Light's plan, which has just been answered, never gives it.
   */
  onChangeAnswers?: () => void
  onNotNow: () => void
}

/** Every chip on the screen, in the order they stand. */
function chipsIn(root: HTMLElement | undefined): HTMLElement[] {
  if (root === undefined) return []
  return [...root.querySelectorAll<HTMLElement>('[data-chip]')]
}

// ── Pieces of a card ────────────────────────────────────────────────────

/** The answers that made a card, each in the words the person tapped. */
function Chips(props: { chips: readonly string[] }): JSX.Element {
  return (
    <Show when={props.chips.length > 0}>
      <span class={styles.chips} data-part="chips">
        {/* Index, not For: the words are new strings in another language, and
            a chip on its way to its card has to stay the one in flight. */}
        <Index each={props.chips}>
          {(chip) => (
            <span class={styles.chip} data-chip={chip()}>
              {chip()}
            </span>
          )}
        </Index>
      </span>
    </Show>
  )
}

/**
 * What the person has in credits, or what a gift or a first pack is. The gift
 * wears the gift; a balance and a first pack are credits, not presents, so
 * they wear the credit coin. Both icons are decoration and hide themselves
 * from a screen reader, and both are 18 px, so the line does not change shape
 * with its kind.
 */
function Credits(props: { line: CreditsLine }): JSX.Element {
  return (
    <span class={styles.credits} data-part="credits">
      <span class={styles.creditsIcon}>
        <Show
          when={props.line.kind === 'gift'}
          fallback={<CreditCoin size={18} />}
        >
          <GiftIcon size={18} />
        </Show>
      </span>
      <span>
        <span class={styles.creditsTitle}>{props.line.title}</span>
        <Show when={props.line.reference}>
          <span class={styles.creditsSub} data-testid="reference-price">
            {props.line.reference}
          </span>
        </Show>
        <span class={styles.creditsSub}>{props.line.sub}</span>
      </span>
    </span>
  )
}

interface StopCardProps {
  stop: PlanStop
  /** Shown only if this stop is Karaoke Night. */
  credits: CreditsLine | null
  onOpen: (stop: PlanStop) => void
}

/** One stop: its picture, what and where it is, why, and what made it. */
function StopCard(props: StopCardProps): JSX.Element {
  const dest = () => PLAN_DESTS[props.stop.dest]
  const credits = () =>
    props.stop.dest === 'karaokeNight' ? props.credits : null
  return (
    <button
      type="button"
      class={styles.stop}
      data-kind={props.stop.kind}
      data-dest={props.stop.dest}
      data-cover={coverHasWords(props.stop.dest) ? 'whole' : undefined}
      onClick={() => props.onOpen(props.stop)}
    >
      <span class={styles.cover}>
        <img src={dest().cover} alt="" draggable={false} />
      </span>
      <span class={styles.body}>
        <span class={styles.kicker}>
          <span class={styles.dot} aria-hidden="true" />
          <span>
            <span data-part="kind">{KICKER[props.stop.kind]}</span>{' '}
            <span aria-hidden="true">·</span>{' '}
            <span data-part="room">{dest().room}</span>
          </span>
        </span>
        <span class={styles.title} data-part="title">
          {props.stop.title}
        </span>
        <Show when={props.stop.why !== ''}>
          <span class={styles.why} data-part="why">
            {props.stop.why}
          </span>
        </Show>
        <Chips chips={props.stop.chips} />
        <Show when={credits()}>{(line) => <Credits line={line()} />}</Show>
      </span>
    </button>
  )
}

// ── The Ear Quiz ────────────────────────────────────────────────────────

/** The quiz as a card of its own, beside an ear exercise. A link, where a
 *  stop is a button: it is a page of its own, and a link can be opened in a
 *  tab beside the plan. */
function QuizCard(props: { onOpen: (event: MouseEvent) => void }): JSX.Element {
  return (
    <a
      class={styles.stop}
      href={EAR_QUIZ_PAGE}
      data-kind="quiz"
      data-testid="plan-ear-quiz"
      onClick={(event) => props.onOpen(event)}
    >
      <span class={styles.cover}>
        <img src={stillFor('listen')} alt="" draggable={false} />
      </span>
      <span class={styles.body}>
        <span class={styles.kicker}>
          <span class={styles.dot} aria-hidden="true" />
          <span>{QUIZ_OFFER.what}</span>
        </span>
        <span class={styles.title}>{QUIZ_OFFER.ask}</span>
      </span>
    </a>
  )
}

// ── The menu switch ─────────────────────────────────────────────────────

interface ScopeSwitchProps {
  offer: ScopeOffer
  on: boolean
  onChange: (on: boolean) => void
}

/** The one switch a plan can offer. Its words are a label too, so they flip it. */
function ScopeSwitch(props: ScopeSwitchProps): JSX.Element {
  const switchId = createUniqueId()
  const labelId = createUniqueId()
  const noteId = createUniqueId()
  return (
    <div class={styles.scope}>
      <label class={styles.scopeText} for={switchId}>
        <span id={labelId} class={styles.scopeLabel}>
          {props.offer.label}
        </span>
        <span id={noteId} class={styles.scopeNote}>
          {PLAN_SCREENS.changeAnyTime}
        </span>
      </label>
      <button
        id={switchId}
        type="button"
        role="switch"
        class={styles.switch}
        aria-checked={props.on}
        aria-labelledby={labelId}
        aria-describedby={noteId}
        onClick={() => props.onChange(!props.on)}
      >
        <span class={styles.track} aria-hidden="true">
          <span class={styles.thumb} />
        </span>
      </button>
    </div>
  )
}

// ── The screen ──────────────────────────────────────────────────────────

export function PlanScreen(props: PlanScreenProps): JSX.Element {
  const headingId = createUniqueId()
  // Start here is the big card; the rest, and the switch, stand beside or under it.
  const others = createMemo(() => planStops(props.plan).slice(1))
  /** The exercise the quiz is offered beside, for an ear not measured yet. */
  const quizBeside = createMemo(() =>
    !IS_NATIVE_BUILD && quizOffered() && latestCalibration() === null
      ? exerciseIn(props.plan)
      : null,
  )
  const alone = () =>
    others().length === 0 && props.plan.scope === null && quizBeside() !== 'ear'

  let root: HTMLDivElement | undefined
  let heading: HTMLHeadingElement | undefined
  let poseTimer: ReturnType<typeof setTimeout> | undefined

  onCleanup(() => clearTimeout(poseTimer))

  onMount(() => {
    props.onMercState('celebrate')
    poseTimer = setTimeout(() => props.onMercState('point'), CELEBRATE_MS)
    heading?.focus({ preventScroll: true })
    void flyChips(chipsIn(root), props.fromPills ?? NO_PILLS)
    if (canRunLiveMerc()) warmPlanShowcase()
  })

  const open = (stop: PlanStop): void => props.onOpenStop(stop)

  return (
    <div ref={root} class={styles.root}>
      {/* The scroll region: Merc's line, the headline and the cards. The ways
          on are outside it, under it, so nothing scrolls beneath them. */}
      <div class={styles.scroll}>
        <p class={styles.say}>{MERC_INTRO.plan}</p>
        <h1 id={headingId} ref={heading} class={styles.headline} tabindex="-1">
          {props.plan.headline.lead}
          <span class={styles.lit}>{props.plan.headline.lit}</span>
          {props.plan.headline.tail}
        </h1>
        <div
          class={styles.stops}
          role="group"
          aria-labelledby={headingId}
          data-solo={alone() ? '' : undefined}
        >
          <StopCard
            stop={props.plan.start}
            credits={props.credits}
            onOpen={open}
          />
          <Show when={!alone()}>
            <div class={styles.side}>
              <For each={others()}>
                {(stop) => (
                  <StopCard stop={stop} credits={props.credits} onOpen={open} />
                )}
              </For>
              <Show when={quizBeside() === 'ear'}>
                <QuizCard onOpen={(event) => props.onEarQuiz(event)} />
              </Show>
              <Show when={props.plan.scope}>
                {(offer) => (
                  <ScopeSwitch
                    offer={offer()}
                    on={props.scopeOn}
                    onChange={(on) => props.onScopeChange(on)}
                  />
                )}
              </Show>
            </div>
          </Show>
        </div>
        <Show when={quizBeside() === 'voice'}>
          <a
            class={styles.mention}
            href={EAR_QUIZ_PAGE}
            data-testid="plan-ear-quiz"
            onClick={(event) => props.onEarQuiz(event)}
          >
            {QUIZ_OFFER.mention}
          </a>
        </Show>
        <Show when={props.onChangeAnswers !== undefined}>
          <button
            type="button"
            class={styles.change}
            onClick={() => props.onChangeAnswers?.()}
          >
            {PLAN_PLACES.changeAnswers}
          </button>
        </Show>
      </div>
      <div class={styles.actions}>
        <button
          type="button"
          class={styles.primary}
          onClick={() => open(props.plan.start)}
        >
          {KICKER.start}
          <span class={styles.arrow} aria-hidden="true">
            <ChevronLeft />
          </span>
        </button>
        <div class={styles.more}>
          <button
            type="button"
            class={styles.secondary}
            onClick={() => props.onShowMeAround()}
          >
            {PLAN_SCREENS.showMe}
          </button>
          <button
            type="button"
            class={styles.skip}
            onClick={() => props.onSeeEveryRoom()}
          >
            {PLAN_SCREENS.everyRoom}
          </button>
        </div>
      </div>
      {/* After the cards in the DOM, so Tab reaches the plan before the way
          out; PlanExits puts the button in the corner. The props carry no
          onBack, so the plan shows no Back. */}
      <PlanExits onNotNow={props.onNotNow} />
    </div>
  )
}
