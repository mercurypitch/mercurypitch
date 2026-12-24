// ============================================================
// Party phone key row — lower and higher, on the singer's own song
// ============================================================

import type { PublicItem } from '../src/protocol'
import { keyText, MAX_KEY } from '../src/song-key'
import { escapeHtml } from './common'
import type { Keys } from './guest-key'
import { createKeys } from './guest-key'
import { moveSong, mySongIds } from './guest-songs'
import { isMine, phone } from './guest-state'

const ICON =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true" focusable="false">'
const ICON_LOWER = `${ICON}<path d="M6 12h12" /></svg>`
const ICON_HIGHER = `${ICON}<path d="M6 12h12M12 6v12" /></svg>`

let onChange: () => void = () => undefined

export const keys: Keys = createKeys({
  send: (message) => phone.send(message),
  songIds: mySongIds,
  workOut: moveSong,
  onChange: () => onChange(),
})

export function bindKeys(changed: () => void): void {
  onChange = changed
}

/** Only a page from a secure address may work on sound. */
const canWork = (): boolean =>
  window.isSecureContext &&
  typeof WebAssembly === 'object' &&
  typeof OfflineAudioContext === 'function' &&
  typeof AudioWorkletNode === 'function'

function mayChange(item: PublicItem): boolean {
  const { party } = phone
  if (party === null || !isMine(item) || item.media.kind === 'youtube')
    return false
  return (!party.tvOnline || party.tvReceives) && canWork()
}

function step(item: PublicItem, by: -1 | 1, key: number): string {
  const [act, label, icon] =
    by < 0
      ? ['lower', 'Lower the key', ICON_LOWER]
      : ['higher', 'Raise the key', ICON_HIGHER]
  const isEnd = Math.abs(key + by) > MAX_KEY ? ' disabled' : ''
  return `<button type="button" class="icon-btn" data-act="${act}" data-id="${escapeHtml(item.id)}" aria-label="${label}" title="${label}"${isEnd}>${icon}</button>`
}

/** The stepper, or '' where there is nothing to change. */
export function keyRow(item: PublicItem): string {
  if (!mayChange(item)) return ''
  const key = keys.keyFor(item)
  return (
    `<div class="key" role="group" aria-label="Key"><span class="key-name">Key</span>` +
    `${step(item, -1, key)}<output class="key-value">${keyText(key)}</output>${step(item, 1, key)}</div>`
  )
}
