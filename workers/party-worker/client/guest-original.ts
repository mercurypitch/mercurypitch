// ============================================================
// Party guest original singer — the host's button and slider for the artist
// ============================================================
//
// Beside Pause and Skip, once the TV has the artist's voice for the song on
// stage (tv-original.ts). The slider is there while the voice is on.

import { ORIGINAL } from '../src/original'
import type { PublicState } from '../src/protocol'
import { isHost, phone } from './guest-state'

/** A finger on the slider sends its place this often at most. */
const SEND_MS = 250
/** The room's word on an earlier place may still come in for so long. */
const OWN_MS = 1000

const ICON_VOCALS =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2 10v4M6 6v12M10 3v18M14 8v8M18 5v14M22 10v4" /></svg>'

let wanted: number | null = null
let sent: number | null = null
let sendTimer = 0
let movedAt = 0
let showTimer = 0
let dragging = false

function canSet({ original, tvOnline }: PublicState): boolean {
  return isHost() && tvOnline && original !== undefined && original.here
}

/** Button markup stays invariant across level changes so setHtml('now-main')
 * never replaces #original-level mid-drag; showLevel/onSlide update the text. */
export function originalButton(state: PublicState): string {
  if (!canSet(state)) return ''
  const isOn = state.original?.on === true
  return `<button type="button" class="original${isOn ? ' is-on' : ''}" data-act="original" aria-pressed="${isOn}" aria-label="Original singer" title="Original singer">${ICON_VOCALS}<span id="original-label">Vocals</span></button>`
}

/** Its place is set once it stands (showLevel), so that a finger on it isn't
 * thrown off by every word from the room. */
export function originalSlider(state: PublicState): string {
  if (!canSet(state) || state.original?.on !== true) return ''
  const { least, most, step } = ORIGINAL
  return (
    '<label class="original-slider"><span>Backing</span>' +
    `<input id="original-level" type="range" min="${least}" max="${most}" step="${step}" aria-label="Original singer against the backing" />` +
    '<span>Singer</span></label>'
  )
}

const slider = (): HTMLInputElement | null =>
  document.getElementById('original-level') as HTMLInputElement | null

function updateLabel(isOn: boolean, level: number | undefined): void {
  const el = document.getElementById('original-label')
  if (el === null) return
  const next = isOn && level !== undefined ? `Vocals ${level}%` : 'Vocals'
  if (el.textContent !== next) el.textContent = next
}

/** Puts the slider where the room has it, unless a finger was there just now. */
export function showLevel(): void {
  const input = slider()
  const original = phone.party?.original
  const isOn = original?.on === true
  const level = original?.level
  window.clearTimeout(showTimer)
  if (input === null || level === undefined) {
    updateLabel(false, undefined)
    return
  }
  const left = movedAt + OWN_MS - Date.now()
  const own = dragging || left > 0
  const place = own && wanted !== null ? wanted : level
  if (!dragging && input.value !== String(place)) input.value = String(place)
  updateLabel(isOn, place)
  if (!dragging && left > 0) showTimer = window.setTimeout(showLevel, left + 50)
}

export function onOriginalTap(): void {
  const original = phone.party?.original
  if (original !== undefined) phone.send({ t: 'original', on: !original.on })
}

function send(): void {
  sendTimer = 0
  if (wanted === null || wanted === sent) return
  sent = wanted
  phone.send({ t: 'original', level: wanted })
  sendTimer = window.setTimeout(send, SEND_MS)
}

function flushNow(): void {
  if (sendTimer !== 0) {
    window.clearTimeout(sendTimer)
    sendTimer = 0
  }
  if (wanted === null || wanted === sent) return
  sent = wanted
  phone.send({ t: 'original', level: wanted })
}

export function onSlideStart(event: Event): void {
  const input = slider()
  if (input === null || event.target !== input) return
  dragging = true
  window.clearTimeout(showTimer)
}

export function onSlide(event: Event): void {
  const input = slider()
  if (input === null || event.target !== input) return
  wanted = Number(input.value)
  // It may have been moved from another screen since.
  if (!dragging && Date.now() - movedAt > OWN_MS) sent = null
  movedAt = Date.now()
  updateLabel(true, wanted)
  if (sendTimer === 0) send()
}

export function onSlideEnd(event: Event): void {
  const input = slider()
  if (event.type === 'change') {
    if (input === null || event.target !== input) return
    wanted = Number(input.value)
    movedAt = Date.now()
    updateLabel(true, wanted)
  } else if (!dragging) {
    return
  }
  dragging = false
  flushNow()
  window.clearTimeout(showTimer)
  showTimer = window.setTimeout(showLevel, OWN_MS + 50)
}

/** Resets module drag/throttle state (tests only). */
export function resetOriginalState(): void {
  window.clearTimeout(sendTimer)
  window.clearTimeout(showTimer)
  wanted = null
  sent = null
  sendTimer = 0
  movedAt = 0
  showTimer = 0
  dragging = false
}
