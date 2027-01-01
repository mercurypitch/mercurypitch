// ============================================================
// Party phone page — adding a song, from YouTube or from MercuryPitch
// ============================================================

import { EXAMPLE_SONGS } from '../src/example-songs'
import type { ClientMessage, Media, PublicState, ServerMessage, } from '../src/protocol'
import { ERROR_TEXT, sameMedia } from '../src/protocol'
import { looksLikeLink, parseYouTubeVideoId } from '../src/youtube-id'
import { byId, escapeHtml, setHtml, setText } from './common'
import { bindPlaylists, handlePickedPlaylistFile, renderPlaylists, } from './guest-playlists'
import { accountLabel, askDrive, driveState, isSignedIn, mySongIds, mySongs, openSong, readiness, takeSong, } from './guest-songs'
import { phone } from './guest-state'
import type { LibrarySong } from './phone-songs-api'

type Result = Extract<ServerMessage, { t: 'result' }>
type AddMessage = Extract<
  ClientMessage,
  { t: 'add' | 'addExample' | 'addPhone' | 'addPlaylist' }
>

/** The last song asked for, by its number. */
let asked = 0
/** The party still has to answer that. */
let isWaiting = false
/** A song on this phone is being read. */
let reading = false
/** More of them than this wait behind "Show all". */
const FIRST_SONGS = 6
let showsAll = false

function field(): HTMLInputElement {
  return byId<HTMLInputElement>('add-input')
}

/** So long a song that went in is news. */
const ADDED_MS = 5000
let clearing = 0

/** A song's name between the words around it; only the name is cut. */
type Named = readonly [before: string, name: string, after: string]

export function setAddStatus(text: string | Named, isError: boolean): void {
  window.clearTimeout(clearing)
  const status = byId('add-status')
  if (typeof text === 'string') status.textContent = text
  else {
    const name = document.createElement('span')
    name.className = 'status-name'
    name.textContent = text[1]
    status.textContent = text[0]
    status.appendChild(name)
    status.appendChild(document.createTextNode(text[2]))
  }
  status.className = isError ? 'status is-error' : 'status'
}

/** Asks the party for a song and waits for its answer, one at a time. */
function ask(messageFor: (req: number) => AddMessage): void {
  if (isWaiting) return
  asked += 1
  if (!phone.send(messageFor(asked))) {
    setAddStatus('Not connected yet. Try again in a second.', true)
    return
  }
  isWaiting = true
  setAddStatus('Adding…', false)
  renderAdd()
}

export function onAddResult(message: Result): void {
  if (message.req !== asked) return
  isWaiting = false
  if (message.ok) {
    field().value = ''
    // Android puts its keyboard away and leaves the field in use.
    field().blur()
    setAddStatus(['Added “', message.title, '”.'], false)
    clearing = window.setTimeout(() => setAddStatus('', false), ADDED_MS)
  } else {
    setAddStatus(ERROR_TEXT[message.error], true)
  }
  renderAdd()
}

/** The connection went before the answer came. */
export function onAddLost(): void {
  if (isWaiting) onAddRefused('The connection dropped. Try again.')
}

/** The party answered without saying which question it meant. */
export function onAddRefused(why: string): void {
  isWaiting = false
  setAddStatus(why, true)
  renderAdd()
}

// ── YouTube ──────────────────────────────────────────────────

/** Pages served over HTTPS may read the clipboard after a tap; others can't. */
function canReadClipboard(): boolean {
  const clipboard = navigator.clipboard as Clipboard | undefined
  return clipboard !== undefined && typeof clipboard.readText === 'function'
}

const ADD_ICON_ATTRS =
  'class="act-icon" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"'
const ICON_PASTE = `<svg ${ADD_ICON_ATTRS}><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><rect x="8" y="2" width="8" height="4" rx="1" /></svg>`
const ICON_SEARCH = `<svg ${ADD_ICON_ATTRS}><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>`
const ICON_PLUS = `<svg ${ADD_ICON_ATTRS}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>`

/** Paste while the field is empty, Search for a name, Add for a link. */
function renderAddButton(): void {
  const value = field().value.trim()
  const button = byId<HTMLButtonElement>('add-button')
  const canPaste = value === '' && canReadClipboard()
  let label = 'Add'
  let icon = ICON_PLUS
  if (canPaste) {
    label = 'Paste'
    icon = ICON_PASTE
  } else if (value !== '' && !looksLikeLink(value)) {
    label = 'Search'
    icon = ICON_SEARCH
  }
  setHtml('add-button', `${icon}<span>${label}</span>`)
  button.disabled = isWaiting || (value === '' && !canPaste)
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
      submitLink()
    })
    .catch(() => {
      // The phone said no: the field still takes a paste by hand.
      field().focus()
    })
}

function submitLink(): void {
  const value = field().value.trim()
  if (value === '') {
    if (canReadClipboard()) pasteLink()
  } else if (!looksLikeLink(value)) openYouTubeSearch(value)
  else if (parseYouTubeVideoId(value) === null)
    setAddStatus(ERROR_TEXT.bad_link, true)
  else ask((req) => ({ t: 'add', text: value, req }))
}

// ── MercuryPitch ─────────────────────────────────────────────

function isLive(state: PublicState | null, media: Media): boolean {
  if (state === null) return false
  const live = state.current === null ? [] : [state.current]
  return live.concat(state.queue).some((item) => sameMedia(item.media, media))
}

function minutes(seconds: number): string {
  const rest = seconds % 60
  return `${Math.floor(seconds / 60)}:${rest < 10 ? '0' : ''}${rest}`
}

function renderExamples(): void {
  const rows = EXAMPLE_SONGS.map((song) => {
    const live = isLive(phone.party, { kind: 'example', id: song.id })
    const title = escapeHtml(song.title)
    return (
      `<li class="item"><div class="row"><span class="meta"><span class="title">${title}</span>` +
      `<span class="who"><a href="${song.url}" target="_blank" rel="noopener">${escapeHtml(song.artist)}</a> · ${minutes(song.duration)} · <span class="license">${song.license}</span></span></span>` +
      `<button type="button" data-song="${song.id}"${live || isWaiting ? ' disabled' : ''} aria-label="${live ? `${title} is in the queue` : `Add ${title}`}">${live ? 'Added' : 'Add'}</button></div></li>`
    )
  })
  setHtml('examples', rows.join(''))
}

function songRow(song: LibrarySong): string {
  const live = isLive(phone.party, { kind: 'phone', id: song.id })
  const ready = readiness(song.id)
  const title = escapeHtml(song.title)
  const facts = [
    song.duration > 0 ? minutes(Math.round(song.duration)) : '',
    song.hasLyrics === false ? 'No lyrics' : '',
    song.inDrive ? 'In your Drive' : '',
  ].filter((fact) => fact !== '')
  let label = live ? 'Added' : 'Add'
  let busy = ''
  if (ready !== null) {
    label = `${Math.round(ready * 100)}%`
    busy = ` class="is-busy" style="--done:${label}"`
  }
  return (
    `<li class="item"><div class="row"><span class="meta"><span class="title">${title}</span>` +
    `<span class="who">${facts.join(' · ')}</span></span>` +
    `<button type="button"${busy} data-mine="${escapeHtml(song.id)}"${live || !canAddMine() ? ' disabled' : ''} aria-label="${live ? `${title} is in the queue` : `Add ${title}`}">${label}</button></div></li>`
  )
}

/** Below the songs, while Drive is asked or when it didn't answer. */
function driveRow(): string {
  const state = driveState()
  if (state !== 'asking' && state !== 'failed') return ''
  const text =
    state === 'asking' ? 'Looking in your Drive' : 'Your Drive didn’t answer'
  const button =
    state === 'asking'
      ? ''
      : '<button type="button" data-drive="again">Try again</button>'
  return `<li class="item"><div class="row"><span class="meta"><span class="who">${text}</span></span>${button}</div></li>`
}

/** The app's songs on this phone and in its owner's Drive. Only the app's own
 * address has any. */
function renderMine(): void {
  const songs = mySongs()
  const drive = driveRow()
  const none = songs.length === 0 && drive === ''
  byId('mine-section').hidden = none
  const hasApi = phone.api !== ''
  const signedIn = hasApi && isSignedIn()
  const label = signedIn ? accountLabel() : null
  const loginHref = `/#/login?return=${encodeURIComponent(window.location.pathname || '/party')}`
  const accountBtn = document.getElementById('btn-account')
  if (accountBtn !== null) {
    accountBtn.hidden = !hasApi
    accountBtn.classList.toggle('is-signed-in', signedIn)
    accountBtn.setAttribute(
      'href',
      signedIn ? '/#/settings/account' : loginHref,
    )
    if (signedIn) {
      accountBtn.setAttribute('target', '_blank')
      accountBtn.setAttribute('rel', 'noopener')
    } else {
      accountBtn.removeAttribute('target')
      accountBtn.removeAttribute('rel')
    }
    const tip = signedIn
      ? label !== null
        ? `Signed in as ${label} · Switch account`
        : 'MercuryPitch account · Switch account'
      : 'Sign in to MercuryPitch'
    accountBtn.setAttribute('title', tip)
    accountBtn.setAttribute('aria-label', tip)
  }
  const signinEl = byId('mp-signin')
  signinEl.hidden = !hasApi
  if (hasApi) {
    setHtml(
      'mp-signin',
      signedIn
        ? `<span class="mp-signin-text">MercuryPitch · <strong class="mp-signin-who">${escapeHtml(label ?? 'Signed in')}</strong></span>` +
            '<a class="mp-signin-link is-subtle" href="/#/settings/account" target="_blank" rel="noopener">Switch</a>'
        : '<span class="mp-signin-text">Have songs in MercuryPitch? Sign in to load your library.</span>' +
            `<a class="mp-signin-link" href="${escapeHtml(loginHref)}">Sign in</a>`,
    )
  }
  byId('examples-title').hidden = none && !hasApi
  const shown = showsAll ? songs : songs.slice(0, FIRST_SONGS)
  setHtml('mine', shown.map(songRow).join('') + drive)
  const all = byId('show-all')
  all.hidden = shown.length === songs.length
  setText('show-all', `Show all ${songs.length}`)
}

/** A song from this phone. The same one again is fine: that is how a song
 * gets back after the page was closed. */
function addOwn(
  status: string | Named,
  open: () => ReturnType<typeof openSong>,
): void {
  if (reading || isWaiting) return
  reading = true
  setAddStatus(status, false)
  const opening = open()
  renderAdd()
  void opening.then((opened) => {
    reading = false
    if (typeof opened === 'string') setAddStatus(opened, true)
    else if (isLive(phone.party, { kind: 'phone', id: opened.id })) {
      phone.send({ t: 'have', songIds: mySongIds() })
      setAddStatus(['“', opened.title, '” is on its way to the TV.'], false)
    } else ask((req) => ({ t: 'addPhone', song: opened, req }))
    renderAdd()
  })
}

function tvRefuses(): boolean {
  const party = phone.party
  return party !== null && party.tvOnline && !party.tvReceives
}

function canAddMine(): boolean {
  return !tvRefuses() && !reading && !isWaiting
}

function renderFileButton(): void {
  byId<HTMLButtonElement>('pick-song').disabled = !canAddMine()
  byId('pick-refused').hidden = !tvRefuses()
}

// ── Both ─────────────────────────────────────────────────────

export function renderAdd(): void {
  renderAddButton()
  renderMine()
  renderPlaylists()
  renderExamples()
  renderFileButton()
}

function showSource(source: 'youtube' | 'ours'): void {
  for (const each of ['youtube', 'ours']) {
    byId(`tab-${each}`).setAttribute('aria-selected', String(each === source))
    byId(`from-${each}`).hidden = each !== source
  }
  if (!isWaiting) setAddStatus('', false)
  if (source === 'ours') askDrive()
}

export function bindAdd(): void {
  byId('tab-youtube').addEventListener('click', () => showSource('youtube'))
  byId('tab-ours').addEventListener('click', () => showSource('ours'))
  byId('from-youtube').addEventListener('submit', (event) => {
    event.preventDefault()
    submitLink()
  })
  byId('examples').addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null
    const button = target === null ? null : target.closest('button[data-song]')
    const songId = button === null ? null : button.getAttribute('data-song')
    if (songId !== null) ask((req) => ({ t: 'addExample', songId, req }))
  })
  byId('mine').addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null
    if (target !== null && target.closest('[data-drive]') !== null) askDrive()
    const button = target === null ? null : target.closest('button[data-mine]')
    const songId = button === null ? null : button.getAttribute('data-mine')
    const song = mySongs().find((each) => each.id === songId)
    if (song === undefined) return
    addOwn(['Getting “', song.title, '” ready…'], () => takeSong(song.id))
  })
  byId('show-all').addEventListener('click', () => {
    showsAll = true
    renderAdd()
  })
  const file = byId<HTMLInputElement>('song-file')
  byId('pick-song').addEventListener('click', () => file.click())
  file.addEventListener('change', () => {
    const picked = file.files === null ? null : file.files[0]
    if (picked !== null && picked !== undefined) {
      if (picked.name.trim().toLowerCase().endsWith('.mpplay')) {
        handlePickedPlaylistFile(picked)
      } else addOwn('Reading the song…', () => openSong(picked))
    }
    // The same file can be picked again.
    file.value = ''
  })
  bindPlaylists({
    sendBatch: (build) => ask(build),
    setStatus: setAddStatus,
    canAddNow: canAddMine,
  })
  const input = field()
  input.addEventListener('input', () => {
    // A new value makes the last result stale.
    if (!isWaiting) setAddStatus('', false)
    renderAddButton()
  })
  // A pasted YouTube link goes straight in: one less tap.
  input.addEventListener('paste', () => {
    window.setTimeout(() => {
      renderAddButton()
      if (parseYouTubeVideoId(input.value) !== null) submitLink()
    }, 0)
  })
}
