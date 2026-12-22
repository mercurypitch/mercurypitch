// ============================================================
// A stand-in for the panel the studio stands round, for its copy tests
// ============================================================
//
// The studio (KaraokeStudio.tsx) draws a bar and two sheets of its own round
// UvrPanel.tsx, whose words have tests of their own
// (src/components/__tests__/studio-songs-english.test.tsx). The tests of the
// studio's English and of its words in the pseudo-language both put this in
// the panel's place: it draws nothing, lends the studio a view to switch, and
// keeps what the studio handed it.

import type { Component } from 'solid-js'
import { createSignal, untrack } from 'solid-js'
import type { UvrStudioHosting, UvrStudioView, } from '@/components/uvr-studio-hosting'

/** What the studio handed its panel, as the panel came up. */
export const handed: { studio?: UvrStudioHosting } = {}

export const PanelStandIn: Component<{ studio?: UvrStudioHosting }> = (
  props,
) => {
  const [view, showView] = createSignal<UvrStudioView>('upload')
  untrack(() => {
    handed.studio = props.studio
    props.studio?.attach({ view, showView, openGuide: () => undefined })
  })
  return null
}
