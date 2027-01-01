// ============================================================
// The icon inside a stop's orb
// ============================================================
//
// The app's own set (premium-exercises/glyphs.tsx): a stop wears the icon its
// exercise has in the picker and on the Sing screen's row, in the same line,
// so it is known here at a glance. All six stand in one box (GLYPH_W), in
// currentColor: the orb's state sets the colour.

import type { Component, JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { BridgeGlyph, EchoGlyph, LanternGlyph, SongGlyph, SpotlightGlyph, WaveGlyph, } from '@/features/premium-exercises/glyphs'
import type { StopGlyph } from './path-view'

const GLYPHS: Readonly<Record<StopGlyph, Component>> = {
  wave: WaveGlyph,
  arch: BridgeGlyph,
  lantern: LanternGlyph,
  stars: EchoGlyph,
  spotlight: SpotlightGlyph,
  notes: SongGlyph,
}

export interface PathGlyphProps {
  glyph: StopGlyph
  class?: string
  style?: JSX.CSSProperties
}

export function PathGlyph(props: PathGlyphProps): JSX.Element {
  return (
    <span
      class={props.class}
      style={props.style}
      aria-hidden="true"
      data-glyph={props.glyph}
    >
      <Dynamic component={GLYPHS[props.glyph]} />
    </span>
  )
}
