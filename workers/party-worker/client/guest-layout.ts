// ============================================================
// Party host TV layout switch — single "On the TV" switch in the stage card
// ============================================================
//
// Reuses the phone page's segmented switch (.tabs/.tab) and text button
// (button.link). A tap switches this song; while this song differs from the
// party's default, one line below offers "Keep for every song". Guests see none.

import type { PublicItem, PublicState } from '../src/protocol'
import type { StageLayout } from '../src/stage-layout'
import { activeStageLayout, readStageLayout, STAGE_LAYOUTS, } from '../src/stage-layout'
import { escapeHtml } from './common'
import { isHost, phone } from './guest-state'

const LABELS: Record<StageLayout, string> = {
  both: 'Both',
  'big-lyrics': 'Big lyrics',
  'big-pitch': 'Big pitch',
}

/** Host-only "On the TV" switch inside #now for our own songs while the TV is
 * online and visible. Empty for guests, YouTube videos, or an empty stage. */
export function stageLayoutHtml(
  state: PublicState,
  current: PublicItem | null,
  host: boolean,
): string {
  if (
    !host ||
    current === null ||
    current.media.kind === 'youtube' ||
    !state.tvOnline ||
    state.tvBehind
  ) {
    return ''
  }
  const active = activeStageLayout(state.layout)
  const party = readStageLayout(state.layout?.party)
  const idAttr = escapeHtml(current.id)
  const buttons = STAGE_LAYOUTS.map((layout) => {
    const pressed = layout === active
    return (
      `<button type="button" class="tab" data-act="song-layout" ` +
      `data-id="${idAttr}" data-layout="${layout}" ` +
      `aria-pressed="${String(pressed)}">${LABELS[layout]}</button>`
    )
  }).join('')
  const note =
    active !== party
      ? `<div class="layout-note"><span>This song only</span>` +
        `<button type="button" class="link" data-act="party-layout" ` +
        `data-layout="${active}">Keep for every song</button></div>`
      : ''
  return `<div class="layout-row"><div class="layout-head"><span>On the TV</span></div><div class="tabs layout-tabs" role="group" aria-label="Layout on the TV">${buttons}</div>${note}</div>`
}

/** Sends a host layout tap for either this song or the whole party. */
export function onLayoutTap(scope: 'song' | 'party', button: Element): void {
  const state = phone.party
  if (state === null || !isHost()) return
  const layout = readStageLayout(button.getAttribute('data-layout'))
  if (scope === 'song') {
    const itemId = button.getAttribute('data-id') ?? state.current?.id
    if (itemId === undefined || itemId === '') return
    phone.send({ t: 'layout', layout, scope: 'song', itemId })
    return
  }
  phone.send({ t: 'layout', layout, scope: 'party' })
}
