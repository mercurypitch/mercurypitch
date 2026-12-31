// ============================================================
// Voice Mirror — "How it works" onboarding overview.
//
// One screen, four looping demo cards (glide up, glide down, hold,
// sing it back) that tell the story hands-free: a spotlight cycles
// through the cards one by one — the active card animates at full
// brightness while the rest dim to a static frame — then restarts,
// forever, until "Let's go". Hovering (desktop) or tapping (mobile)
// a card steals the spotlight; the cycle resumes when the pointer
// leaves or the pinned card finishes one loop.
//
// The "Let's go" tap is the user gesture that acquires the mic —
// the caller passes start('guided') straight through, so the iOS
// gesture-chain requirement is untouched.
// ============================================================

import type { Component } from 'solid-js'
import { createSignal, For, onCleanup, onMount } from 'solid-js'
import type { DemoKind } from '@/lib/mirror/demo-timeline'
import { buildDemoTimeline } from '@/lib/mirror/demo-timeline'
import { trackFunnel } from './funnel'
import { MIRROR_RUN } from './mirror-run.messages'
import { MIRROR_START } from './mirror-start.messages'
import { TaskDemo } from './TaskDemo'

interface HowItWorksProps {
  /** The mic-acquiring gesture — must call start('guided') synchronously. */
  onLetsGo: () => void
  onBack: () => void
}

interface StepCard {
  kind: DemoKind
  readonly title: string
  readonly blurb: string
}

const STEPS: StepCard[] = [
  {
    kind: 'glide-up',
    get title() {
      return MIRROR_RUN.task('glide-up')
    },
    get blurb() {
      return MIRROR_RUN.says('glide-up')
    },
  },
  {
    kind: 'glide-down',
    get title() {
      return MIRROR_RUN.task('glide-down')
    },
    get blurb() {
      return MIRROR_RUN.overviewSays('glide-down')
    },
  },
  {
    kind: 'hold',
    get title() {
      return MIRROR_RUN.holdCard
    },
    get blurb() {
      return MIRROR_RUN.overviewSays('hold')
    },
  },
  {
    kind: 'match',
    get title() {
      return MIRROR_RUN.matchCard
    },
    get blurb() {
      return MIRROR_RUN.overviewSays('match')
    },
  },
]

export const HowItWorks: Component<HowItWorksProps> = (props) => {
  // The auto-advancing spotlight, and an interaction pin that overrides it.
  const [spotlight, setSpotlight] = createSignal(0)
  const [pinned, setPinned] = createSignal<number | null>(null)
  const activeIndex = (): number => pinned() ?? spotlight()
  // A tap pins only until that card's loop wraps; a hover pins until leave.
  let pinnedByTap = false
  let advancedAt = 0
  // A best-effort context for the guide cues (siren/hold). The overview is
  // reached by a tap, so sticky activation usually lets it run; if the browser
  // keeps it suspended (strict autoplay), the cards simply stay silent.
  let audioContext: AudioContext | null = null

  function advance(from: number): void {
    setSpotlight((from + 1) % STEPS.length)
    advancedAt = performance.now()
  }

  onMount(() => {
    trackFunnel('howto_view')
    advancedAt = performance.now()
    if (typeof AudioContext !== 'undefined') {
      try {
        audioContext = new AudioContext()
      } catch {
        audioContext = null
      }
    }
    // Watchdog: the cycle normally advances on the active card's loop end,
    // but that loop pauses when its canvas is offscreen (small viewports)
    // or under reduced motion — the story must keep stepping regardless.
    const watchdog = setInterval(() => {
      if (pinned() !== null) {
        advancedAt = performance.now()
        return
      }
      const loopMs =
        buildDemoTimeline(STEPS[spotlight()].kind).durationSec * 1000
      if (performance.now() - advancedAt > loopMs + 2000) {
        advance(spotlight())
      }
    }, 1000)
    onCleanup(() => {
      clearInterval(watchdog)
      void audioContext?.close().catch(() => undefined)
      audioContext = null
    })
  })

  function handleLoopEnd(index: number): void {
    if (pinned() === index) {
      if (!pinnedByTap) return // hover keeps the card looping
      setPinned(null)
      pinnedByTap = false
      advance(index)
      return
    }
    if (pinned() === null && spotlight() === index) {
      advance(index)
    }
  }

  // Pin on pointermove, not pointerenter: enter also fires when a card
  // renders under a stationary cursor (right after the "Start singing"
  // click), which would silently pin card 1 and stall the story. Always
  // downgrade a tap-pin to a hover-pin — leaving pinnedByTap stale would
  // make pointer-leave refuse to unpin this card.
  function pinByPointer(index: number, pointerType: string): void {
    if (pointerType !== 'mouse') return
    pinnedByTap = false
    setPinned(index)
  }

  function unpinByPointer(pointerType: string): void {
    if (pointerType !== 'mouse' || pinnedByTap) return
    const resumeFrom = pinned()
    setPinned(null)
    if (resumeFrom !== null) setSpotlight(resumeFrom)
  }

  function pinByTap(index: number): void {
    pinnedByTap = true
    setPinned(index)
  }

  return (
    <section class="mirror-panel mirror-howto">
      <p class="mirror-progress">{MIRROR_START.howItWorks('voice-mirror')}</p>
      <h2 class="mirror-howto-title">{MIRROR_RUN.overviewTitle}</h2>
      <p class="mirror-howto-sub">{MIRROR_RUN.overviewLede}</p>
      {/* Pinning is a pointer-only garnish — the auto-cycle already shows
          every step, so cards stay plain (non-focusable) divs. */}
      <div class="mirror-howto-steps">
        <For each={STEPS}>
          {(step, index) => (
            <div
              class="mirror-howto-card"
              classList={{ 'is-active': activeIndex() === index() }}
              onPointerMove={(e) => pinByPointer(index(), e.pointerType)}
              onPointerLeave={(e) => unpinByPointer(e.pointerType)}
              onClick={() => pinByTap(index())}
            >
              <div class="mirror-howto-head">
                <span class="mirror-howto-num">{index() + 1}</span>
                <h3>{step.title}</h3>
              </div>
              <TaskDemo
                kind={step.kind}
                size="card"
                label={MIRROR_RUN.demo({ instruction: step.blurb })}
                active={() => activeIndex() === index()}
                onLoopEnd={() => handleLoopEnd(index())}
                getAudioContext={() => audioContext}
              />
              <p class="mirror-howto-blurb">{step.blurb}</p>
            </div>
          )}
        </For>
      </div>
      <div
        class="mirror-howto-dots"
        role="img"
        aria-label={MIRROR_RUN.showingStep({
          n: activeIndex() + 1,
          all: STEPS.length,
        })}
      >
        <For each={STEPS}>
          {(_, index) => (
            <span
              class="mirror-howto-dot"
              classList={{ 'is-active': activeIndex() === index() }}
            />
          )}
        </For>
      </div>
      <button class="mirror-cta" onClick={() => props.onLetsGo()}>
        {MIRROR_RUN.letsGo}
      </button>
      <p class="mirror-trust">{MIRROR_START.onlyYou}</p>
      <button class="mirror-textbtn" onClick={() => props.onBack()}>
        {MIRROR_RUN.back}
      </button>
    </section>
  )
}
