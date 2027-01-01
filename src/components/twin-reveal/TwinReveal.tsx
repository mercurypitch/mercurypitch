// ============================================================
// Twin reveal — the singer's own notes, and the voice they led to
// ============================================================
//
// What the app's onboarding, the website's first visit and the Voice Mirror
// show when a range is known: one card, one sequence, one set of words. The
// surface says what comes next (`go`) and how it shares; the rest is the same
// everywhere.
//
// Load it on demand, together with prepareReveal: this module is the whole
// chunk, font and styles included (reveal-loader.ts).

import type { JSX } from 'solid-js'
import { createMemo, onCleanup, untrack } from 'solid-js'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import type { StageInsets } from '@/lib/twin-reveal/reveal-frame'
import type { PreparedReveal } from './prepare-reveal'
import { RevealButtons } from './RevealButtons'
import { RevealStage } from './RevealStage'
import styles from './RevealStage.module.css'
import { notesPhrase, rangeLine } from './twin-card'
import { TWIN_REVEAL } from './twin-reveal.messages'

export { prepareReveal } from './prepare-reveal'

export interface TwinRevealProps {
  /** From prepareReveal. The reveal is let go of with this component. */
  prepared: PreparedReveal
  /**
   * The one way on, named for what it does, in the surface's own words. Left
   * out, it is "Keep my voiceprint" where the next step keeps it (`keeps`),
   * and "Continue" where there is no such step.
   */
  go?: string
  keeps?: boolean
  /** What the way on takes, small under it: where it starts something long. */
  takes?: string
  onGo: () => void
  onShare?: () => void
  /** A word on what was just tapped, gone again after a moment: a link copied. */
  note?: string | null
  /** What keeps the way on shut, there for as long as it does. */
  trouble?: string | null
  /** One more small button, as the surface words and draws it. */
  more?: JSX.Element
  insets?: StageInsets
  /** Seen before: it opens on its end. */
  seen?: boolean
  /** The turning card stands still on the twin: a tap in the hand. */
  onLand?: () => void
  onRest?: (resting: boolean) => void
}

export function TwinReveal(props: TwinRevealProps): JSX.Element {
  const { match, notes, reveal } = untrack(() => props.prepared)
  onCleanup(() => reveal.dispose())
  const heading = createMemo(() =>
    withSlots(TWIN_REVEAL.share({ twin: match.twin, ...slots('notes') }), {
      notes: () => <span class={styles.gold}>{notesPhrase(notes)}</span>,
    }),
  )
  const go = (): string =>
    props.go ??
    (props.keeps === true ? TWIN_REVEAL.keepButton : TWIN_REVEAL.goOn)
  return (
    <RevealStage
      reveal={reveal}
      label={TWIN_REVEAL.twinTitle}
      heading={heading()}
      line={rangeLine(match)}
      insets={props.insets}
      seen={props.seen}
      onLand={() => props.onLand?.()}
      onRest={(resting) => props.onRest?.(resting)}
    >
      {(ways) => (
        <RevealButtons
          go={go()}
          takes={props.takes}
          onGo={props.onGo}
          share={TWIN_REVEAL.shareButton}
          onShare={props.onShare}
          note={props.note}
          trouble={props.trouble}
          again={TWIN_REVEAL.playAgain}
          onAgain={ways.playAgain}
          more={props.more}
        />
      )}
    </RevealStage>
  )
}
