// ============================================================
// Party phone playlists — auto-discovered `.mpplay` lists and
// Load Playlist bottom sheet (verdict 2026-12-30-mercurypitch-mpplay-ux).
// ============================================================

import type { ClientMessage, PlaylistTrackInput } from '../src/protocol'
import { PARTY_LIMITS } from '../src/protocol'
import { escapeHtml, setHtml } from './common'
import { bringBack, hasLibrarySource, myPlaylists, openPlaylistFile, } from './guest-songs'
import { isHost, phone } from './guest-state'
import type { LibraryPlaylist, LibraryPlaylistTrack } from './phone-songs-api'

type AddPlaylistRequest = (
  build: (req: number) => Extract<ClientMessage, { t: 'addPlaylist' }>,
) => void

const ICON_PLAYLIST =
  '<svg class="pl-ic" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 15V6" /><path d="M18.5 18a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" /><path d="M12 12H3" /><path d="M16 6H3" /><path d="M12 18H3" /></svg>'
const ICON_EXTERNAL =
  '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>'
const ICON_ARROW =
  '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>'
const ICON_CLOSE =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>'
const ICON_WARN =
  '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>'

let activeSheet: LibraryPlaylist | null = null
let sheetMode: 'append' | 'replace' = 'append'
let assignUnassignedToMe = false
let sendBatch: AddPlaylistRequest = () => undefined
let setStatus: (text: string, isError: boolean) => void = () => undefined
let canAddNow: () => boolean = () => true

function myGuestName(): string {
  const party = phone.party
  if (party === null || phone.guestId === null) return 'Host'
  const me = party.guests.find((g) => g.id === phone.guestId)
  return me === undefined ? 'Host' : me.name
}

function resolveTracks(playlist: LibraryPlaylist): {
  playable: LibraryPlaylistTrack[]
  missingCount: number
} {
  const playable: LibraryPlaylistTrack[] = []
  let missingCount = 0
  for (let i = 0; i < playlist.tracks.length; i += 1) {
    const track = playlist.tracks[i]
    if (hasLibrarySource(track.fileHash)) playable.push(track)
    else missingCount += 1
  }
  return { playable, missingCount }
}

function totalMinutes(tracks: readonly LibraryPlaylistTrack[]): string {
  let sec = 0
  for (let i = 0; i < tracks.length; i += 1) {
    sec += tracks[i].durationSec ?? 0
  }
  if (sec <= 0) return ''
  return `${Math.max(1, Math.round(sec / 60))} min`
}

function playlistSubline(pl: LibraryPlaylist): string {
  const parts: string[] = [
    `${pl.tracks.length} ${pl.tracks.length === 1 ? 'song' : 'songs'}`,
  ]
  if (pl.source === 'drive') parts.push('Drive')
  else if (pl.singers.length > 0) {
    const names = escapeHtml(pl.singers.slice(0, 3).join(', '))
    parts.push(`<span class="singers">${names}</span>`)
  } else parts.push('This device')
  const base = parts.join(' · ')
  if (pl.unassignedCount > 0) {
    return `${base} · <span class="pl-warn">${pl.unassignedCount} unassigned</span>`
  }
  return base
}

export function renderPlaylists(): void {
  const section = document.getElementById('playlists-section')
  if (section === null) return
  const lists = myPlaylists()
  const hasApi = phone.api !== ''
  const disabled = !canAddNow()
  if (lists.length === 0) {
    section.hidden = !hasApi
    if (hasApi) {
      setHtml(
        'playlists-section',
        '<div class="pl-empty-row">' +
          '<span>No playlists synced yet</span>' +
          `<a class="pl-head-link" href="/#/karaoke?playlists=1" target="_blank" rel="noopener">Build in MercuryPitch ${ICON_ARROW}</a>` +
          '</div>',
      )
    }
    renderPlaylistSheet()
    return
  }
  section.hidden = false
  const rows = lists
    .map((pl) => {
      const name = escapeHtml(pl.name)
      return (
        `<li class="item"><div class="row">` +
        `${ICON_PLAYLIST}` +
        `<span class="meta"><span class="title">${name}</span>` +
        `<span class="who">${playlistSubline(pl)}</span></span>` +
        `<button type="button" data-playlist="${escapeHtml(pl.id)}"${disabled ? ' disabled' : ''} aria-label="Load ${name}">Load</button>` +
        `</div></li>`
      )
    })
    .join('')
  setHtml(
    'playlists-section',
    '<div class="pl-head">' +
      '<h3 class="list-title">Your playlists</h3>' +
      `<a class="pl-head-link" href="/#/karaoke?playlists=1" target="_blank" rel="noopener">Make one ${ICON_EXTERNAL}</a>` +
      '</div>' +
      `<ul class="queue songs pl-list">${rows}</ul>` +
      '<div class="pl-divider"></div>',
  )
  renderPlaylistSheet()
}

export function openPlaylistSheet(playlist: LibraryPlaylist): void {
  activeSheet = playlist
  sheetMode = 'append'
  assignUnassignedToMe = false
  renderPlaylistSheet()
}

export function closePlaylistSheet(): void {
  if (activeSheet === null) return
  activeSheet = null
  renderPlaylistSheet()
}

function renderSheetPreview(
  playable: readonly LibraryPlaylistTrack[],
  hostName: string,
): string {
  const shown = playable.slice(0, 4)
  const items = shown
    .map((track, idx) => {
      const singer = track.singerName?.trim()
      const hasSinger = singer !== undefined && singer !== ''
      const label = hasSinger
        ? escapeHtml(singer)
        : assignUnassignedToMe
          ? escapeHtml(hostName)
          : 'Unassigned'
      const cls =
        !hasSinger && !assignUnassignedToMe
          ? 'pl-preview-singer is-none'
          : 'pl-preview-singer'
      return (
        `<li class="pl-preview-li">` +
        `<span class="pl-preview-idx">${idx + 1}</span>` +
        `<span class="pl-preview-title">${escapeHtml(track.title)}</span>` +
        `<span class="${cls}">${label}</span>` +
        `</li>`
      )
    })
    .join('')
  const rest = playable.length - shown.length
  const tail =
    rest > 0 ? `+ ${rest} more ${rest === 1 ? 'song' : 'songs'} · ` : ''
  const foot =
    sheetMode === 'replace' && (phone.party?.queue.length ?? 0) > 0
      ? `${tail}Clears ${phone.party!.queue.length} waiting songs on the TV`
      : `${tail}Sends ahead to the TV automatically`
  return `<ul class="pl-preview-ul">${items}</ul><p class="pl-more-note">${escapeHtml(foot)}</p>`
}

function playlistSourceLabel(source: LibraryPlaylist['source']): string {
  if (source === 'drive') return 'Drive'
  if (source === 'local') return 'This device'
  return 'File'
}

function sheetSubtitle(
  pl: LibraryPlaylist,
  playable: readonly LibraryPlaylistTrack[],
  missingCount: number,
): string {
  const src = playlistSourceLabel(pl.source)
  if (missingCount > 0) {
    return `${playable.length} of ${pl.tracks.length} available · ${src}`
  }
  const count = `${playable.length} ${playable.length === 1 ? 'song' : 'songs'}`
  return [count, totalMinutes(playable), src]
    .filter((p) => p !== '')
    .join(' · ')
}

function sheetModeHtml(host: boolean, queueLen: number): string {
  if (!host || queueLen === 0) return ''
  const appendCls = sheetMode === 'append' ? ' is-on' : ''
  const replaceCls = sheetMode === 'replace' ? ' is-warn' : ''
  return (
    '<div class="pl-seg" role="group" aria-label="Queue mode">' +
    `<button type="button" class="pl-seg-btn${appendCls}" data-pl-mode="append">Add to end</button>` +
    `<button type="button" class="pl-seg-btn${replaceCls}" data-pl-mode="replace">Replace queue (${queueLen})</button>` +
    '</div>'
  )
}

function sheetWarningsHtml(
  host: boolean,
  playableCount: number,
  missingCount: number,
): string {
  const parts: string[] = []
  if (missingCount > 0) {
    const noun = missingCount === 1 ? 'song isn’t' : 'songs aren’t'
    parts.push(
      `<div class="pl-warn-box">${ICON_WARN}<span>${missingCount} ${noun} synced to Drive or this device yet and will be skipped.</span></div>`,
    )
  }
  if (!host && playableCount > PARTY_LIMITS.maxWaitingPerGuest) {
    parts.push(
      `<div class="pl-warn-box">${ICON_WARN}<span>Only the host can load more than ${PARTY_LIMITS.maxWaitingPerGuest} songs at once.</span></div>`,
    )
  }
  return parts.join('')
}

function sheetToggleHtml(
  pl: LibraryPlaylist,
  unassigned: number,
  me: string,
): string {
  if (unassigned === 0) return ''
  const others = pl.singers.slice(0, 3).join(', ')
  const sub =
    assignUnassignedToMe && others !== ''
      ? `Others keep ${others}`
      : 'Leave off to assign singers in Up next'
  const noun = unassigned === 1 ? 'song' : 'songs'
  return (
    `<button type="button" class="pl-toggle-row" role="switch" aria-checked="${assignUnassignedToMe}" data-pl-toggle="assign">` +
    `<span class="pl-toggle-copy"><span class="pl-toggle-ask"><span class="pl-warn">${unassigned} unassigned ${noun}</span> · Assign to ${escapeHtml(me)}</span>` +
    `<small>${escapeHtml(sub)}</small></span>` +
    `<span class="toggle" aria-hidden="true"><i></i></span>` +
    `</button>`
  )
}

function sheetCtaLabel(count: number): string {
  const noun = count === 1 ? 'song' : 'songs'
  return sheetMode === 'replace'
    ? `Replace with ${count} ${noun}`
    : `Add ${count} ${noun}`
}

function renderPlaylistSheet(): void {
  const hostEl = document.getElementById('playlist-sheet')
  if (hostEl === null) return
  if (activeSheet === null) {
    hostEl.hidden = true
    setHtml('playlist-sheet', '')
    return
  }
  const pl = activeSheet
  const host = isHost()
  const queueLen = phone.party?.queue.length ?? 0
  const { playable, missingCount } = resolveTracks(pl)
  const unassigned = playable.filter(
    (t) => t.singerName === undefined || t.singerName.trim() === '',
  ).length
  const me = myGuestName()
  const canConfirm =
    playable.length > 0 &&
    (host || playable.length <= PARTY_LIMITS.maxWaitingPerGuest)
  const preview =
    playable.length > 0
      ? renderSheetPreview(playable, me)
      : '<p class="pl-more-note">Sign in and sync these songs to Drive in MercuryPitch first.</p>'

  hostEl.hidden = false
  setHtml(
    'playlist-sheet',
    `<div class="pl-scrim">` +
      `<div class="pl-sheet" role="dialog" aria-modal="true" aria-labelledby="pl-sheet-title">` +
      `<div class="pl-sheet-head">` +
      `<div><h3 id="pl-sheet-title" class="pl-sheet-title">${escapeHtml(pl.name)}</h3>` +
      `<p class="pl-sheet-sub">${escapeHtml(sheetSubtitle(pl, playable, missingCount))}</p></div>` +
      `<button type="button" class="pl-close-btn" data-pl-close="1" aria-label="Close">${ICON_CLOSE}</button>` +
      `</div>` +
      `<div class="pl-sheet-body">${sheetModeHtml(host, queueLen)}${sheetWarningsHtml(host, playable.length, missingCount)}${sheetToggleHtml(pl, unassigned, me)}${preview}</div>` +
      `<div class="pl-sheet-foot">` +
      `<button type="button" class="pl-btn-cancel" data-pl-close="1">Cancel</button>` +
      `<button type="button" class="pl-btn-primary" data-pl-confirm="1"${canConfirm ? '' : ' disabled'}>${escapeHtml(sheetCtaLabel(playable.length))}</button>` +
      `</div>` +
      `</div>` +
      `</div>`,
  )
}

function confirmSheet(): void {
  if (activeSheet === null) return
  const pl = activeSheet
  const { playable } = resolveTracks(pl)
  if (playable.length === 0) return
  const mode: 'append' | 'replace' =
    isHost() && (phone.party?.queue.length ?? 0) > 0 ? sheetMode : 'append'
  const tracks: PlaylistTrackInput[] = playable.map((track) => {
    const singer = track.singerName?.trim() ?? ''
    const hasSinger = singer !== ''
    return {
      song: {
        id: track.fileHash,
        title: track.title,
        // Nominal estimate used for queue validation; real bytes are checked on WebRTC header.
        bytes: Math.max(1024, Math.round((track.durationSec ?? 210) * 24000)),
      },
      ...(hasSinger ? { singerName: singer } : {}),
      ...(!hasSinger && !assignUnassignedToMe ? { unassigned: true } : {}),
      ...(track.vocalVolume !== undefined
        ? { vocalVolume: track.vocalVolume }
        : {}),
    }
  })
  closePlaylistSheet()
  sendBatch((req) => ({
    t: 'addPlaylist',
    name: pl.name,
    mode,
    tracks,
    req,
  }))
  window.setTimeout(() => bringBack(), 150)
}

export function handlePickedPlaylistFile(file: File): void {
  setStatus('Reading playlist…', false)
  void openPlaylistFile(file).then((res) => {
    if (!res.ok) {
      setStatus(res.error, true)
      return
    }
    setStatus('', false)
    openPlaylistSheet(res.playlist)
  })
}

export function bindPlaylists(deps: {
  sendBatch: AddPlaylistRequest
  setStatus: (text: string, isError: boolean) => void
  canAddNow: () => boolean
}): void {
  sendBatch = deps.sendBatch
  setStatus = deps.setStatus
  canAddNow = deps.canAddNow

  const section = document.getElementById('playlists-section')
  if (section !== null) {
    section.addEventListener('click', (event) => {
      const target = event.target as HTMLElement | null
      const btn =
        target === null ? null : target.closest('button[data-playlist]')
      const id = btn === null ? null : btn.getAttribute('data-playlist')
      if (id === null) return
      const pl = myPlaylists().find((each) => each.id === id)
      if (pl !== undefined) openPlaylistSheet(pl)
    })
  }

  const sheetHost = document.getElementById('playlist-sheet')
  if (sheetHost !== null) {
    sheetHost.addEventListener('click', (event) => {
      const target = event.target as HTMLElement | null
      if (target === null) return
      if (
        target.classList.contains('pl-scrim') ||
        target.closest('[data-pl-close]') !== null
      ) {
        closePlaylistSheet()
        return
      }
      const modeBtn = target.closest('button[data-pl-mode]')
      if (modeBtn !== null) {
        sheetMode =
          modeBtn.getAttribute('data-pl-mode') === 'replace'
            ? 'replace'
            : 'append'
        renderPlaylistSheet()
        return
      }
      if (target.closest('[data-pl-toggle="assign"]') !== null) {
        assignUnassignedToMe = !assignUnassignedToMe
        renderPlaylistSheet()
        return
      }
      if (target.closest('[data-pl-confirm]') !== null) {
        confirmSheet()
      }
    })
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activeSheet !== null) closePlaylistSheet()
  })
}
