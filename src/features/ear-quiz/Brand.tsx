// ============================================================
// Whose quiz it is, and which: the app's mark and name, on the start and the
// result, and the quiz's own
// ============================================================

import type { JSX } from 'solid-js'
import { EAR_QUIZ } from './ear-quiz.messages'
import styles from './ear-quiz.module.css'

export function Brand(): JSX.Element {
  return (
    <header class={styles.brand}>
      <a href="/">
        <img src="/brand-mark.svg" width="28" height="28" alt="" />
        {EAR_QUIZ.brand}
      </a>
      {EAR_QUIZ.name}
    </header>
  )
}
