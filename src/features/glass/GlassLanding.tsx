// ============================================================
// Glass, the first page and the page that explains it
// ============================================================

import type { Component } from 'solid-js'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { GLASS_LANDING } from './glass-landing.messages'
import { IconGlide, IconReplay, IconShatter } from './icons'

export const Landing: Component<{
  onStart: () => void
  onHowItWorks: () => void
}> = (props) => (
  <section class="glass-panel glass-landing">
    <p class="glass-wordmark">
      <span class="glass-wm-mercury">Mercury</span>
      <span class="glass-wm-pitch">Pitch</span>
      <span class="glass-wm-tail">{GLASS_LANDING.name}</span>
    </p>
    <h1>{GLASS_LANDING.title}</h1>
    <p class="glass-lead">
      {withSlots(GLASS_LANDING.lead(slots('your')), {
        your: () => <em>{GLASS_LANDING.your}</em>,
      })}
    </p>
    <div class="glass-actions">
      <button class="glass-cta" onClick={() => props.onStart()}>
        {GLASS_LANDING.start}
      </button>
    </div>
    <button class="glass-textbtn" onClick={() => props.onHowItWorks()}>
      {GLASS_LANDING.how}
    </button>
    <p class="glass-trust">{GLASS_LANDING.trust}</p>
  </section>
)

export const HowItWillWork: Component<{
  onStart: () => void
  onBack: () => void
}> = (props) => (
  <section class="glass-panel glass-steps">
    <h2>{GLASS_LANDING.how}</h2>
    <ol class="glass-step-list">
      <li>
        <span class="glass-step-icon">
          <IconGlide />
        </span>
        <div>
          <h3>{GLASS_LANDING.glideTitle}</h3>
          <p>{GLASS_LANDING.glideHow}</p>
        </div>
      </li>
      <li>
        <span class="glass-step-icon">
          <IconReplay />
        </span>
        <div>
          <h3>{GLASS_LANDING.hearTitle}</h3>
          <p>{GLASS_LANDING.hearHow}</p>
        </div>
      </li>
      <li>
        <span class="glass-step-icon">
          <IconShatter />
        </span>
        <div>
          <h3>{GLASS_LANDING.shatterTitle}</h3>
          <p>{GLASS_LANDING.shatterHow}</p>
        </div>
      </li>
    </ol>
    <div class="glass-actions">
      <button class="glass-cta" onClick={() => props.onStart()}>
        {GLASS_LANDING.start}
      </button>
      <button
        class="glass-cta glass-cta-secondary"
        onClick={() => props.onBack()}
      >
        {GLASS_LANDING.back}
      </button>
    </div>
  </section>
)
