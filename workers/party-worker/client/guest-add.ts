// ============================================================
// Party phone page — adding a YouTube song by link, or by name through YouTube
// ============================================================

import type { ServerMessage } from '../src/protocol'
import { ERROR_TEXT } from '../src/protocol'
import { looksLikeLink, parseYouTubeVideoId } from '../src/youtube-id'
import { byId } from './common'
import { phone } from './guest-state'

type Result = Extract<ServerMessage, { t: 'result' }>

let nextReq = 1
let pendingReq = 0

function field(): HTMLInputElement {
  return byId<HTMLInputElement>('add-input')
}

export function setAddStatus(text: string, isError: boolean): void {
  const status = byId('add-status')
  status.textContent = text
  status.className = isError ? 'status is-error' : 'status'
}

/** Pages served over HTTPS may read the clipboard after a tap; others can't. */
function canReadClipboard(): boolean {
  const clipboard = navigator.clipboard as Clipboard | undefined
  return clipboard !== undefined && typeof clipboard.readText === 'function'
}

/** Paste while the field is empty, Search for a name, Add for a link. */
export function renderAddButton(): void {
  const value = field().value.trim()
  const button = byId<HTMLButtonElement>('add-button')
  const canPaste = value === '' && canReadClipboard()
  let label = 'Add'
  if (canPaste) label = 'Paste'
  else if (value !== '' && !looksLikeLink(value)) label = 'Search'
  button.textContent = label
  button.disabled = pendingReq !== 0 || (value === '' && !canPaste)
}

function openYouTubeSearch(query: string): void {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${query} karaoke`)}`
  window.open(url, '_blank')
  // Empty the field, so the link pasted on the way back is all it holds and
  // goes straight in.
  field().value = ''
  renderAddButton()
  setAddStatus('In YouTube: Share, Copy link. Then paste it here.', false)
}

function pasteLink(): void {
  navigator.clipboard
    .readText()
    .then((copied) => {
      if (parseYouTubeVideoId(copied.trim()) === null) {
        setAddStatus('No YouTube link copied yet.', true)
        return
      }
      field().value = copied.trim()
      submitAdd()
    })
    .catch(() => {
      // The phone said no: the field still takes a paste by hand.
      field().focus()
    })
}

function submitAdd(): void {
  const value = field().value.trim()
  if (pendingReq !== 0) return
  if (value === '') {
    if (canReadClipboard()) pasteLink()
    return
  }
  if (!looksLikeLink(value)) {
    openYouTubeSearch(value)
    return
  }
  if (parseYouTubeVideoId(value) === null) {
    setAddStatus(ERROR_TEXT.bad_link, true)
    return
  }
  const req = nextReq
  nextReq += 1
  if (!phone.send({ t: 'add', text: value, req })) {
    setAddStatus('Not connected yet. Try again in a second.', true)
    return
  }
  pendingReq = req
  setAddStatus('Adding…', false)
  renderAddButton()
}

export function onAddResult(message: Result): void {
  if (message.req !== pendingReq) return
  pendingReq = 0
  if (message.ok) {
    field().value = ''
    setAddStatus(`Added “${message.title}”.`, false)
  } else {
    setAddStatus(ERROR_TEXT[message.error], true)
  }
  renderAddButton()
}

export function bindAdd(): void {
  byId('add-form').addEventListener('submit', (event) => {
    event.preventDefault()
    submitAdd()
  })
  const input = field()
  input.addEventListener('input', () => {
    // A new value makes the last result stale.
    if (pendingReq === 0) setAddStatus('', false)
    renderAddButton()
  })
  // A pasted YouTube link goes straight in: one less tap.
  input.addEventListener('paste', () => {
    window.setTimeout(() => {
      renderAddButton()
      if (parseYouTubeVideoId(input.value) !== null) submitAdd()
    }, 0)
  })
}
