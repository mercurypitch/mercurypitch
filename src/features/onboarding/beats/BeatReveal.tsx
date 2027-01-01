// ============================================================
// Beat 5 — Twin, as a reveal
// ============================================================
//
// The singer's own notes light up, the card turns, and there is the legend
// those notes led to (src/components/twin-reveal, the same one the app plays).
// It has the whole screen: FirstLight opens the frame for it and keeps the
// bar with Not now away while the card turns.
//
// Where it cannot be shown, and for a run that read no clean range, BeatTwin
// says the same in words.

import type { Component } from 'solid-js'
import { createSignal, Show } from 'solid-js'
import type { RevealAhead } from '@/components/twin-reveal/reveal-loader'
import { twinMatch } from '@/components/twin-reveal/reveal-loader'
import type { RevealState } from '@/components/twin-reveal/TwinRevealDoor'
import { TwinRevealDoor } from '@/components/twin-reveal/TwinRevealDoor'
import type { ShareStatus } from '@/lib/card-share'
import type { StageInsets } from '@/lib/twin-reveal/reveal-frame'
import type { BeatTwinProps } from './BeatTwin'
import { BeatTwin } from './BeatTwin'

export interface BeatRevealProps extends BeatTwinProps {
  /** Holds the card, printed while the singer read the last instruction. */
  ahead: RevealAhead
  /** The Keep beat comes next, so the button may promise it. */
  keeps: boolean
  /** What the bar at the top keeps of the screen. */
  insets: StageInsets
  onState: (state: RevealState) => void
}

/** What the overlay's rail keeps of the stage: its button reaches lowest. */
export function railInsets(
  overlay: HTMLElement | undefined,
  rail: HTMLElement | undefined,
): StageInsets {
  const way = rail?.querySelector('button')
  if (way == null || overlay === undefined) return { top: 0, bottom: 0 }
  const { top } = overlay.getBoundingClientRect()
  return { top: way.getBoundingClientRect().bottom - top, bottom: 0 }
}

export const BeatReveal: Component<BeatRevealProps> = (props) => {
  const [note, setNote] = createSignal<ShareStatus | null>(null)

  const share = async (): Promise<void> => {
    setNote(null)
    setNote((await props.onShare?.()) ?? null)
  }

  const inWords = () => (
    <BeatTwin
      result={props.result}
      strip={props.strip}
      planDue={props.planDue}
      onContinue={() => props.onContinue()}
      onShare={props.onShare}
    />
  )

  return (
    <Show when={twinMatch(props.result.range)} keyed fallback={inWords()}>
      {(match) => (
        <TwinRevealDoor
          box={{ 'data-beat': 'twin' }}
          ahead={props.ahead}
          match={match}
          keeps={props.keeps}
          onGo={() => props.onContinue()}
          onShare={props.onShare === undefined ? undefined : () => void share()}
          note={note()?.text}
          insets={props.insets}
          onState={(state) => props.onState(state)}
          fallback={inWords()}
        />
      )}
    </Show>
  )
}

export default BeatReveal
