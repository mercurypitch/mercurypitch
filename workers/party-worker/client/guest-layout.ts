// ============================================================
// Party host TV switches — shared "On the TV" / "Lyrics on the TV" control
// ============================================================
//
// Reuses the phone page's segmented switch (.tabs/.tab) and text button
// (button.link). A tap switches this song; while this song differs from the
// party's default, one line below offers "Keep for every song". Guests see none.

import type { PublicItem, PublicState } from '../src/protocol'
import type { StageLayout } from '../src/stage-layout'
import { activeStageLayout, readStageLayout } from '../src/stage-layout'
import { escapeHtml } from './common'
import { isHost, phone } from './guest-state'

export const CHEV =
  '<svg class="chev" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M4.5 2.5 8 6l-3.5 3.5" /></svg>'

export interface TvSwitchOption<T extends string> {
  readonly value: T
  readonly label: string
}

const STAGE_OPTIONS: readonly TvSwitchOption<StageLayout>[] = [
  { value: 'both', label: 'Both' },
  { value: 'big-lyrics', label: 'Big lyrics' },
  { value: 'big-pitch', label: 'Big pitch' },
]

/** Shared segmented switch + conditional "This song only / Keep for every song"
 * row used by both stage layouts ("On the TV") and video lyrics ("Lyrics on the TV"). */
export function tvSwitchHtml<T extends string>(opts: {
  readonly heading: string
  readonly groupLabel: string
  readonly songAct: string
  readonly partyAct: string
  readonly attr: 'data-layout' | 'data-mode'
  readonly itemId: string
  readonly active: T
  readonly party: T
  readonly options: readonly TvSwitchOption<T>[]
}): string {
  const idAttr = escapeHtml(opts.itemId)
  const buttons = opts.options
    .map(
      ({ value, label }) =>
        `<button type="button" class="tab" data-act="${opts.songAct}" ` +
        `data-id="${idAttr}" ${opts.attr}="${value}" ` +
        `aria-pressed="${String(value === opts.active)}">${label}</button>`,
    )
    .join('')
  const note =
    opts.active !== opts.party
      ? `<div class="layout-note"><span>This song only</span>` +
        `<button type="button" class="link" data-act="${opts.partyAct}" ` +
        `${opts.attr}="${opts.active}">Keep for every song</button></div>`
      : ''
  return `<div class="layout-head"><span>${opts.heading}</span></div><div class="tabs layout-tabs" role="group" aria-label="${opts.groupLabel}">${buttons}</div>${note}`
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
  const inner = tvSwitchHtml({
    heading: 'On the TV',
    groupLabel: 'Layout on the TV',
    songAct: 'song-layout',
    partyAct: 'party-layout',
    attr: 'data-layout',
    itemId: current.id,
    active,
    party,
    options: STAGE_OPTIONS,
  })
  return `<div class="layout-row">${inner}</div>`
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
