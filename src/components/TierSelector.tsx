// ============================================================
// TierSelector — Shared accuracy tier selection buttons
// Used in both WelcomeScreen and SettingsPanel
// ============================================================

import type { Component } from 'solid-js'
import { EXERCISE_LEVEL } from '@/stores/exercise-level.messages'
import { accuracyTier, applyAccuracyTier } from '@/stores/settings-store'
import { TIER_SELECTOR } from './tier-selector.messages'
import styles from './TierSelector.module.css'

interface TierSelectorProps {
  /** Optional extra CSS class on the wrapper */
  class?: string
}

export const TierSelector: Component<TierSelectorProps> = (props) => {
  return (
    <div class={`${styles.tierSelector} ${props.class ?? ''}`}>
      {/* A radiogroup, like the sidebar's own Strictness and Room controls:
          the tint that marks the active tier is the only thing that said so,
          so a screen reader read three identical buttons and heard nothing
          change when one was pressed. */}
      <div
        class={styles.tierButtons}
        role="radiogroup"
        aria-label={TIER_SELECTOR.tiers}
      >
        <button
          class={`${styles.tierBtn} ${styles.tierLearning}${accuracyTier() === 'learning' ? ` ${styles.tierActive}` : ''}`}
          role="radio"
          aria-checked={accuracyTier() === 'learning'}
          onClick={() => applyAccuracyTier('learning')}
          title={TIER_SELECTOR.tip('learning')}
        >
          <span class={styles.tierIconWrap}>
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M12 22c4-4 8-7.5 8-12a8 8 0 1 0-16 0c0 4.5 4 8 8 12z" />
              <path d="M12 12V8" />
              <path d="M10 14c0-1.1.9-2 2-2s2 .9 2 2" />
            </svg>
          </span>
          <span class={styles.tierName}>{EXERCISE_LEVEL.learning}</span>
          <span class={styles.tierDesc}>
            {TIER_SELECTOR.within('learning')}
          </span>
        </button>
        <button
          class={`${styles.tierBtn} ${styles.tierSinger}${accuracyTier() === 'singer' ? ` ${styles.tierActive}` : ''}`}
          role="radio"
          aria-checked={accuracyTier() === 'singer'}
          onClick={() => applyAccuracyTier('singer')}
          title={TIER_SELECTOR.tip('singer')}
        >
          <span class={styles.tierIconWrap}>
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
              <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
              <line x1="12" y1="18" x2="12" y2="22" />
              <line x1="8" y1="22" x2="16" y2="22" />
            </svg>
          </span>
          <span class={styles.tierName}>{EXERCISE_LEVEL.singer}</span>
          <span class={styles.tierDesc}>{TIER_SELECTOR.within('singer')}</span>
        </button>
        <button
          class={`${styles.tierBtn} ${styles.tierProfessional}${accuracyTier() === 'professional' ? ` ${styles.tierActive}` : ''}`}
          role="radio"
          aria-checked={accuracyTier() === 'professional'}
          onClick={() => applyAccuracyTier('professional')}
          title={TIER_SELECTOR.tip('professional')}
        >
          <span class={styles.tierIconWrap}>
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </span>
          <span class={styles.tierName}>{EXERCISE_LEVEL.professional}</span>
          <span class={styles.tierDesc}>
            {TIER_SELECTOR.within('professional')}
          </span>
        </button>
      </div>
    </div>
  )
}
