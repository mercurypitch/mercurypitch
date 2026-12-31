// ============================================================
// Glass, the small pieces that stand on its screens
// ============================================================
//
// The input level, the note being sung, the four readouts under the pane, the
// time left, the privacy note behind its "i", and the drawing that shows how
// to slide. GlassApp.tsx says when each is up.

import type { Component } from 'solid-js'
import { createSignal, onCleanup, Show } from 'solid-js'
import { GLASS_CONFIG } from '@/lib/glass/config'
import { centSign, formatSigned, percentSign } from '@/lib/i18n/format'
import { CONF_MIN, hzToCents } from '@/lib/mirror/metrics'
import { midiToNoteNameOctave } from '@/lib/note-utils'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import { GLASS_ROOM } from './glass-room.messages'

export interface LiveReadout {
  offCents: number | null
  resonance: number
  fatigue: number
  lockRun: number
}

export const IDLE_READOUT: LiveReadout = {
  offCents: null,
  resonance: 0,
  fatigue: 0,
  lockRun: 0,
}

/** Input-level bar: visible proof the mic is (or isn't) heard. */
export const LevelBar: Component<{ level: () => number }> = (props) => {
  const [percent, setPercent] = createSignal(0)
  let rafId = 0
  const tick = (): void => {
    rafId = requestAnimationFrame(tick)
    setPercent(Math.min(100, (props.level() / 0.12) * 100))
  }
  rafId = requestAnimationFrame(tick)
  onCleanup(() => cancelAnimationFrame(rafId))
  return (
    <div class="glass-levelbar" title={GLASS_ROOM.level}>
      <div class="glass-levelbar-fill" style={{ width: `${percent()}%` }} />
    </div>
  )
}

/** The privacy story, tucked into a corner: an "i" button with a popover.
 *  The full text lives on the landing; every other screen carries only
 *  this, so trust stays one tap away without occluding the experience. */
export const TrustInfo: Component = () => {
  const [open, setOpen] = createSignal(false)
  return (
    <div class="glass-info">
      <button
        class="glass-info-btn"
        aria-expanded={open()}
        aria-label={GLASS_ROOM.privacyName}
        onClick={() => setOpen((v) => !v)}
      >
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9.5" />
          <path d="M12 10.8v5.4" />
          <circle cx="12" cy="7.6" r="0.6" fill="currentColor" />
        </svg>
      </button>
      <Show when={open()}>
        <div class="glass-info-pop" role="note">
          {GLASS_ROOM.privacy}
        </div>
      </Show>
    </div>
  )
}

/** The note currently detected (calibration feedback). */
export const LiveNote: Component<{ latest: () => PitchFrame | null }> = (
  props,
) => {
  const [label, setLabel] = createSignal('—')
  let rafId = 0
  const tick = (): void => {
    rafId = requestAnimationFrame(tick)
    const frame = props.latest()
    if (frame !== null && frame.f0 > 0 && frame.conf >= CONF_MIN) {
      setLabel(midiToNoteNameOctave(Math.round(hzToCents(frame.f0) / 100)))
    }
  }
  rafId = requestAnimationFrame(tick)
  onCleanup(() => cancelAnimationFrame(rafId))
  return <div class="glass-live-note">{label()}</div>
}

/** Floating HUD chips (artifact style): offset · resonance · integrity · rep. */
export const Chips: Component<{ live: LiveReadout; rep: number }> = (props) => {
  const off = (): number | null => props.live.offCents
  const inBand = (): boolean =>
    off() !== null && Math.abs(off()!) <= GLASS_CONFIG.target.tolCents
  const offText = (): string => {
    const value = off()
    if (value === null) return '· · ·'
    if (Math.abs(value) <= GLASS_CONFIG.target.tolCents) {
      return GLASS_ROOM.onNote
    }
    // Beyond the pane's visible range a cents number is noise ("−1906¢"
    // mid-glide): say where the voice is instead.
    if (Math.abs(value) > 999) {
      return GLASS_ROOM.farOff(value < 0 ? 'low' : 'high')
    }
    return `${formatSigned(Math.round(value))}${centSign()}`
  }
  return (
    <div class="glass-chips">
      <div class="glass-chip">
        <span class="k">{GLASS_ROOM.offset}</span>
        <span class="v" classList={{ good: inBand() }}>
          {offText()}
        </span>
      </div>
      <div class="glass-chip">
        <span class="k">{GLASS_ROOM.resonance}</span>
        <span class="v" classList={{ warm: props.live.resonance > 0.6 }}>
          {Math.round(props.live.resonance * 100)}
          {percentSign()}
        </span>
      </div>
      <div class="glass-chip">
        <span class="k">{GLASS_ROOM.integrity}</span>
        <span class="v">
          {Math.round((1 - props.live.fatigue) * 100)}
          {percentSign()}
        </span>
      </div>
      <div class="glass-chip">
        <span class="k">{GLASS_ROOM.repName}</span>
        <span class="v">{props.rep}</span>
      </div>
    </div>
  )
}

export const TimeBar: Component<{ remaining: number; total: number }> = (
  props,
) => (
  <div class="glass-timebar">
    <div
      class="glass-timebar-fill"
      style={{
        width: `${Math.max(0, Math.min(100, (props.remaining / props.total) * 100))}%`,
      }}
    />
  </div>
)

/** An animated glide demo shown during the calibration brief: a dot rides a
 *  rising siren curve (synced to the audible sweep), so users SEE the "slide
 *  low to high" they hear. Reduced-motion drops the travelling dot. */
export const GlideDemo: Component = () => (
  <div class="glass-glide-demo" aria-hidden="true">
    <svg viewBox="0 0 220 120" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="glideStroke" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stop-color="#58a6ff" />
          <stop offset="1" stop-color="#2dd4bf" />
        </linearGradient>
      </defs>
      <path
        id="glassGlidePath"
        class="glass-glide-track"
        d="M14,104 C60,100 78,44 118,32 S196,18 206,14"
        fill="none"
        stroke="url(#glideStroke)"
      />
      <circle class="glass-glide-dot" r="5" fill="#7ff0dd">
        <animateMotion
          dur="2.2s"
          repeatCount="indefinite"
          calcMode="spline"
          keyPoints="0;1"
          keyTimes="0;1"
          keySplines="0.4 0 0.2 1"
          path="M14,104 C60,100 78,44 118,32 S196,18 206,14"
        />
      </circle>
    </svg>
    <span class="glass-glide-label">{GLASS_ROOM.lowToHigh}</span>
  </div>
)
