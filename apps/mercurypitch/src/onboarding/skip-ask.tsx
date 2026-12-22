// ============================================================
// The question before the first run is let go: "Skip your voiceprint?"
// ============================================================
//
// The way out asks first while what the first run is for is still to come:
// Skip on the first note, and Back there and on the range until it is
// measured, with the mic not refused and no range kept on this phone
// (NativeOnboarding.tsx says when). Skip on the range asks nothing: it goes
// to the next step, not out. As First Light asks on the web
// (skip-confirm.tsx): Keep going full width and first, Yes, skip small under
// it. Keep going, Escape and Back over it keep the beat; Yes, skip lets the
// first run go as Not now does. The beat stays live under it, so a range can
// still be measured, and once what it asks about is no longer true (the
// range measured, the beat moved on) it closes by itself, counted neither
// way.
//
// The web's own confirm is not imported: it reads the web's onboarding
// store. Its words are, and a test holds the two to the same title and
// answers.
//
// THE SCREEN BEFORE THE SYSTEM ALERT HAS NO WAY PAST IT. Until the mic has
// been answered in this layer (granted, refused, or would not open), on a
// phone that has never granted it, the first ask for the mic is the screen
// before the system's alert, and App Store review rejects one with a way
// past that alert: Skip is away there (micAnsweredSince). Back is the
// phone's own, and still asks.

import type { Accessor, Component } from 'solid-js'
import { createEffect, createSignal, untrack } from 'solid-js'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { singMicGranted } from '@/features/sing-room/sing-room-settings'
import { ONBOARDING_COPY } from './onboarding-copy'

/** The question's two counts: asked, and kept (Keep going). */
export type SkipAskEvent =
  | 'native_onboarding_skip_asked_voiceprint'
  | 'native_onboarding_skip_kept_voiceprint'

export interface SkipAskDeps {
  /** The question is true now: on this beat, with the voiceprint to come. */
  due: () => boolean
  /** Where it is asked: once this moves on, it closes. */
  where: () => string
  /** The way out it asks before, on Yes, skip. */
  leave: () => void
  count: (event: SkipAskEvent) => void
}

export interface SkipAsk {
  readonly asking: Accessor<boolean>
  /**
   * The way out, asked for by Skip or Back: Keep going while the question
   * is up, the question while it is due, else out at once.
   */
  readonly notNow: () => void
  /** The question, drawn inside the layer so it wears the layer's skin. */
  readonly Ask: Component
}

export function createSkipAsk(deps: SkipAskDeps): SkipAsk {
  /** Where it was asked, while it is up. */
  const [asked, setAsked] = createSignal<string | null>(null)
  const asking = (): boolean => asked() !== null

  // No longer true under it: closed, counted neither way.
  createEffect(() => {
    const at = asked()
    if (at !== null && (deps.where() !== at || !deps.due())) setAsked(null)
  })

  const keep = (): void => {
    if (untrack(asked) === null) return
    setAsked(null)
    deps.count('native_onboarding_skip_kept_voiceprint')
  }

  const notNow = (): void => {
    if (untrack(asked) !== null) {
      keep()
      return
    }
    if (!untrack(deps.due)) {
      deps.leave()
      return
    }
    deps.count('native_onboarding_skip_asked_voiceprint')
    setAsked(untrack(deps.where))
  }

  const Ask: Component = () => (
    <ConfirmDialog
      open={asking()}
      title={ONBOARDING_COPY.skipAsk.title}
      message={ONBOARDING_COPY.skipAsk.body}
      variant="stay"
      cancelLabel={ONBOARDING_COPY.skipAsk.keep}
      confirmLabel={ONBOARDING_COPY.skipAsk.skip}
      isolateKeyboard
      onConfirm={() => {
        if (untrack(asked) === null) return
        setAsked(null)
        deps.leave()
      }}
      onCancel={keep}
    />
  )

  return { asking, notNow, Ask }
}

/**
 * The mic answered in this layer, or granted on this phone before: true
 * from then on, whatever comes after (a retry's own refusal included).
 */
export function micAnsweredSince(refused: () => boolean): Accessor<boolean> {
  const [answered, setAnswered] = createSignal(untrack(singMicGranted))
  createEffect(() => {
    if (singMicGranted() || refused()) setAnswered(true)
  })
  return answered
}
