// ============================================================
// Merc, and what he says: the quiz's voice on every screen after the start
// ============================================================
//
// Live where the device can draw him, his stills elsewhere. He has three, so
// even a still one listens, cheers a right answer and points at a missed one.

import type { JSX } from 'solid-js'
import { children, Show } from 'solid-js'
import { MercPresence } from '@/components/room-kit/MercPresence'
import type { MercState } from '@/lib/merc/constants'
import styles from './ear-quiz.module.css'

export type QuizMerc = 'idle' | 'listen' | 'cheer' | 'point' | 'celebrate'

const POSE: Readonly<Record<QuizMerc, MercState>> = {
  idle: 'idle',
  listen: 'listen',
  cheer: 'lock',
  point: 'point',
  celebrate: 'celebrate',
}

const STILL: Readonly<Record<QuizMerc, 'listen' | 'celebrate' | 'point'>> = {
  idle: 'listen',
  listen: 'listen',
  cheer: 'celebrate',
  point: 'point',
  celebrate: 'celebrate',
}

export interface MercSaysProps {
  merc: QuizMerc
  size: number
  /** The bubble's words. Without any he stands alone. */
  children?: JSX.Element
  /** The words are read out some other way, so the bubble is only seen. */
  silent?: boolean
}

export function MercSays(props: MercSaysProps): JSX.Element {
  // Read twice below, and made once.
  const words = children(() => props.children)
  return (
    <div class={styles.host}>
      <MercPresence
        state={() => POSE[props.merc]}
        stillSrc={`/onboarding/coach/merc-${STILL[props.merc]}.webp`}
        size={props.size}
        testId="ear-quiz-merc"
      />
      <Show when={words()}>
        <div
          class={styles.bubble}
          aria-hidden={props.silent === true ? 'true' : undefined}
        >
          {words()}
        </div>
      </Show>
    </div>
  )
}
