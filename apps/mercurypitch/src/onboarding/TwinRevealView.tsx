// ============================================================
// TwinRevealView: the reveal as a card that turns (S7b beat 5)
// ============================================================
//
// The range just measured lights up on a card, the card turns, and there is
// the legend it led to: the same reveal the website plays
// (src/components/twin-reveal). It has the whole screen: the layer keeps its
// own row away while the card turns, and Merc's line waits for its end.
//
// For a range no voice type overlaps, and where the card cannot be drawn, the
// two cards of RevealView stand here as before.

import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import type { RevealAhead } from '@/components/twin-reveal/reveal-loader'
import { twinMatch } from '@/components/twin-reveal/reveal-loader'
import { TwinRevealDoor } from '@/components/twin-reveal/TwinRevealDoor'
import type { StageInsets } from '@/lib/twin-reveal/reveal-frame'
import { RefreshIcon } from '../shell/icons'
import styles from './NativeOnboarding.module.css'
import { ONBOARDING_COPY } from './onboarding-copy'
import type { RevealViewProps } from './RevealView'
import { RevealView } from './RevealView'

export interface TwinRevealViewProps extends RevealViewProps {
  /** Holds the card, printed as the range locked. */
  ahead: RevealAhead
  /** What the layer's row and the phone's edges keep of the screen. */
  insets: StageInsets
}

/** What the layer's own row and the phone's edges keep of the stage. */
export function layerInsets(layer: HTMLElement | undefined): StageInsets {
  const row = layer?.firstElementChild
  if (layer === undefined || row == null) return { top: 0, bottom: 0 }
  const edge = parseFloat(window.getComputedStyle(layer).paddingBottom)
  return {
    top: row.getBoundingClientRect().bottom - layer.getBoundingClientRect().top,
    bottom: Number.isFinite(edge) ? edge : 0,
  }
}

export function TwinRevealView(props: TwinRevealViewProps): JSX.Element {
  const cards = (): JSX.Element => <RevealView {...props} />
  return (
    <Show when={twinMatch(props.range)} keyed fallback={cards()}>
      {(match) => (
        <TwinRevealDoor
          box={{ class: styles.beat, 'data-testid': 'onboarding-reveal' }}
          ahead={props.ahead}
          match={match}
          go={
            props.keeps
              ? ONBOARDING_COPY.keepVoiceprint
              : ONBOARDING_COPY.singWithMerc
          }
          onGo={() => props.onContinue()}
          onShare={() => props.controller.share(props.range)}
          note={props.controller.shareNote()}
          more={
            <button
              type="button"
              onClick={() => props.onFindAgain()}
              data-testid="onboarding-find-range"
            >
              <RefreshIcon size={18} />
              {ONBOARDING_COPY.findRangeAgain}
            </button>
          }
          insets={props.insets}
          seen={props.controller.seen()}
          onLand={() => props.controller.landed()}
          onState={(state) => props.controller.stage(state)}
          fallback={cards()}
        />
      )}
    </Show>
  )
}
