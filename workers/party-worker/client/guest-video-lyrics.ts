// ============================================================
// Party host phone video lyrics controls — "Lyrics on the TV" switch and folds
// ============================================================
//
// Host-only controls inside #now while a YouTube video is on stage and the TV
// is online and visible. Queries LRCLIB via lyrics-source.ts only while Beside
// or Below is on, and sends only mode, record id, shift or align to the room.

import type { PublicItem, PublicState } from '../src/protocol'
import type { VideoLyricsMode, VideoLyricsState } from '../src/video-lyrics'
import { activeVideoLyrics, clampShiftMs, parseVideoLyricsMode, readAlignLine, readCustomLrc, readRecordId, readShiftBy, readVideoLyricsMode, } from '../src/video-lyrics'
import { byId, escapeHtml, setHtml } from './common'
import type { TvSwitchOption } from './guest-layout'
import { CHEV, tvSwitchHtml } from './guest-layout'
import { isHost, phone } from './guest-state'
import { createLyricsQuestion, UnsupportedLyricsBrowserError, } from './lyrics-source'
import type { VideoLyricsCandidate, VideoLyricsContent, VideoLyricsRecordOutcome, VideoLyricsSearchOutcome, } from './video-lyrics-api'

const FOLD_IDS = ['vl-fold-timing', 'vl-fold-other']
const VL_SVG =
  'class="tab-icon" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"'
const MODE_OPTIONS: readonly TvSwitchOption<VideoLyricsMode>[] = [
  {
    value: 'off',
    label: 'Off',
    icon: `<svg ${VL_SVG}><rect x="2" y="3" width="12" height="10" rx="1.5" /><line x1="2.5" y1="2.5" x2="13.5" y2="13.5" /></svg>`,
  },
  {
    value: 'side',
    label: 'Beside',
    icon: `<svg ${VL_SVG}><rect x="2" y="3" width="6.5" height="10" rx="1" /><line x1="10.5" y1="5.5" x2="14" y2="5.5" /><line x1="10.5" y1="8" x2="14" y2="8" /><line x1="10.5" y1="10.5" x2="13" y2="10.5" /></svg>`,
  },
  {
    value: 'below',
    label: 'Below',
    icon: `<svg ${VL_SVG}><rect x="2" y="2.5" width="12" height="6.5" rx="1" /><line x1="3" y1="11.5" x2="13" y2="11.5" /><line x1="4.5" y1="13.8" x2="11.5" y2="13.8" /></svg>`,
  },
]

export interface VideoLyricsLookupState {
  phase: 'idle' | 'loading' | 'done'
  candidates: readonly VideoLyricsCandidate[]
  pickedId: number | null
  query: string
  answered: boolean
  recordFailed?: boolean
  unsupported?: boolean
  fetchedById?: Readonly<Record<number, VideoLyricsContent | null>>
}

const EMPTY_LOOKUP: VideoLyricsLookupState = {
  phase: 'idle',
  candidates: [],
  pickedId: null,
  query: '',
  answered: true,
}

export function formatShiftReadout(shiftMs: number): string {
  const clamped = clampShiftMs(shiftMs)
  if (clamped === 0) return 'On time'
  return `${clamped > 0 ? '+' : '-'}${(Math.abs(clamped) / 1000).toFixed(1)} s`
}

function activeRecord(
  state: VideoLyricsState | undefined,
  lookup: VideoLyricsLookupState,
): { id: number; content: VideoLyricsContent } | null {
  const targetId = activeVideoLyrics(state).recordId ?? lookup.pickedId
  if (targetId === null) return null
  const hit = lookup.candidates.find((c) => c.id === targetId)
  if (hit !== undefined) return { id: hit.id, content: hit.content }
  const fetched = lookup.fetchedById?.[targetId] ?? null
  return fetched === null ? null : { id: targetId, content: fetched }
}

const MAPPER_CTA_HTML =
  '<div class="vl-cta">' +
  '<p class="vl-cta-copy">Need word-by-word sync or tighter timing? Map the song in Karaoke Night, then play it from the MercuryPitch tab or paste it into Paste custom LRC.</p>' +
  '<a class="vl-cta-link" href="/#/karaoke/upload" target="_blank" rel="noopener">Open Karaoke Night LRC mapper</a>' +
  '</div>'

/** Static shell mounted once inside #now-video-lyrics so typing and scroll keep state. */
export const videoLyricsShellHtml = (): string =>
  `<div id="vl-mode-host"></div><div id="vl-status" hidden></div>` +
  `<div id="vl-tools" class="vl-tools" hidden>` +
  `<details id="vl-fold-timing" class="fold vl-subfold" hidden>` +
  `<summary>${CHEV}Timing <span id="vl-timing-val" class="fold-count"></span></summary>` +
  `<div class="vl-subbody"><div id="vl-align-host"></div><div id="vl-shift-host"></div><div id="vl-timing-cta" hidden>${MAPPER_CTA_HTML}</div></div>` +
  `</details><details id="vl-fold-other" class="fold vl-subfold">` +
  `<summary>${CHEV}Other lyrics</summary><div class="vl-subbody">` +
  `<div id="vl-versions-body"></div><div class="vl-search-stack">` +
  `<input id="vl-query" type="text" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="Artist - Song" aria-label="Search lyrics on LRCLIB" />` +
  `<button type="button" class="vl-find" data-act="vl-search">Find</button>` +
  `</div>` +
  `<details id="vl-fold-paste" class="vl-paste-fold">` +
  `<summary>${CHEV}Paste custom LRC</summary>` +
  `<div class="vl-paste-body">` +
  `<textarea id="vl-custom-text" class="vl-paste-text" rows="4" spellcheck="false" placeholder="[00:12.40] Paste timed LRC or plain lyrics..." aria-label="Custom LRC lyrics"></textarea>` +
  `<div class="vl-paste-actions"><button type="button" class="vl-find" data-act="vl-custom-apply">Use on TV</button></div>` +
  `<p id="vl-custom-status" class="vl-paste-msg" role="status" hidden></p>` +
  `<p class="vl-paste-tip">Fixed the timing? Sharing it on <a href="https://lrclib.net" target="_blank" rel="noopener">lrclib.net</a> helps everyone next time.</p>` +
  `<div id="vl-other-cta" hidden>${MAPPER_CTA_HTML}</div>` +
  `</div></details></div></details></div>`

export interface VideoLyricsSections {
  modeHtml: string
  off: boolean
  statusHtml: string
  alignHtml: string
  shiftHtml: string
  timingValue: string
  versionsHtml: string
}

function statusHtmlOf(
  lookup: VideoLyricsLookupState,
  chosenId: number | null,
): string {
  if (lookup.unsupported === true) {
    return '<p class="vl-status is-warn">This phone can’t pick lyrics</p>'
  }
  if (lookup.phase === 'loading') {
    return '<p class="vl-status">Looking for the words</p>'
  }
  if (!lookup.answered || lookup.recordFailed === true) {
    return (
      '<div class="vl-status is-warn"><span>LRCLIB doesn’t answer</span>' +
      '<button type="button" class="link" data-act="vl-retry">Try again</button></div>'
    )
  }
  if (lookup.phase !== 'done') return ''
  const isGone = chosenId !== null && lookup.fetchedById?.[chosenId] === null
  if (lookup.candidates.length === 0 || isGone) {
    return '<p class="vl-status is-warn">No lyrics found</p>'
  }
  return chosenId !== null
    ? ''
    : '<p class="vl-status is-warn">Which song is it?</p>'
}

function versionsHtmlOf(
  candidates: readonly VideoLyricsCandidate[],
  activeId: number | null,
  idAttr: string,
): string {
  const shown = candidates.slice(0, 6)
  if (shown.length === 0) return ''
  return `<ul class="vl-picks">${shown
    .map((c) => {
      const timed = c.content.kind === 'timed'
      return (
        `<li><button type="button" class="vl-pick" data-act="vl-pick" ` +
        `data-id="${idAttr}" data-record-id="${c.id}" aria-pressed="${String(activeId === c.id)}">` +
        `<span class="vl-pick-text"><span class="vl-pick-title">${escapeHtml(c.title)}</span>` +
        `<span class="vl-pick-artist">${escapeHtml(c.artist)}</span></span>` +
        `<span class="vl-pick-kind${timed ? ' is-timed' : ''}">${timed ? 'Timed' : 'Plain'}</span>` +
        `</button></li>`
      )
    })
    .join('')}</ul>`
}

export function videoLyricsSections(
  state: PublicState,
  item: PublicItem,
  lookup: VideoLyricsLookupState,
): VideoLyricsSections {
  const vl = state.videoLyrics
  const active = activeVideoLyrics(vl)
  const modeHtml = tvSwitchHtml({
    heading: 'Lyrics on the TV',
    groupLabel: 'Lyrics on the TV',
    songAct: 'vl-song-mode',
    partyAct: 'vl-party-mode',
    attr: 'data-mode',
    itemId: item.id,
    active: active.mode,
    party: readVideoLyricsMode(vl?.party),
    options: MODE_OPTIONS,
  })
  if (active.mode === 'off') {
    return {
      modeHtml,
      off: true,
      statusHtml: '',
      alignHtml: '',
      shiftHtml: '',
      timingValue: '',
      versionsHtml: '',
    }
  }
  const idAttr = escapeHtml(item.id)
  const chosen = activeRecord(vl, lookup)
  const timingValue = formatShiftReadout(active.shiftMs)
  const timed = chosen !== null && chosen.content.kind === 'timed'
  const alignHtml =
    timed && chosen.content.kind === 'timed'
      ? '<p class="vl-align-head">Tap the line being sung</p>' +
        `<ul class="vl-align-list">${chosen.content.lines
          .map(
            (l, i) =>
              `<li><button type="button" class="vl-align-line" data-act="vl-align" data-id="${idAttr}" data-record-id="${chosen.id}" data-line="${i}">${escapeHtml(l.text)}</button></li>`,
          )
          .join('')}</ul>`
      : ''
  const shiftHtml = timed
    ? `<div class="vl-shift-row">` +
      `<button type="button" data-act="vl-shift" data-id="${idAttr}" data-record-id="${chosen.id}" data-delta="-500" aria-label="Earlier by 0.5 seconds">Earlier</button>` +
      `<span class="vl-shift-val">${timingValue}</span>` +
      `<button type="button" data-act="vl-shift" data-id="${idAttr}" data-record-id="${chosen.id}" data-delta="500" aria-label="Later by 0.5 seconds">Later</button>` +
      `</div>${active.shiftMs === 0 ? '' : `<button type="button" class="vl-reset" data-act="vl-reset" data-id="${idAttr}" data-record-id="${chosen.id}">Reset</button>`}`
    : ''
  const activeId = active.recordId ?? lookup.pickedId
  return {
    modeHtml,
    off: false,
    statusHtml: statusHtmlOf(lookup, activeId),
    alignHtml,
    shiftHtml,
    timingValue,
    versionsHtml: versionsHtmlOf(lookup.candidates, activeId, idAttr),
  }
}

export function createHostVideoLyrics() {
  const autoQ = createLyricsQuestion<VideoLyricsSearchOutcome>()
  const manualQ = createLyricsQuestion<VideoLyricsSearchOutcome>()
  const recordQ = createLyricsQuestion<VideoLyricsRecordOutcome>()
  /** Every version this video's searches and lookups brought. */
  let fetchedById: Record<number, VideoLyricsContent | null> = {}
  let lookupItemId = ''
  let hasAuto = false
  let hasManual = false
  let failedSearch: 'auto' | string | null = null
  let failedRecord: number | null = null
  let lookup: VideoLyricsLookupState = EMPTY_LOOKUP
  let mounted = false
  let onUpdate: () => void = () => undefined

  function mountShell(): void {
    if (mounted) return
    mounted = true
    byId('now-video-lyrics').innerHTML = videoLyricsShellHtml()
    for (const id of FOLD_IDS) {
      const fold = byId<HTMLDetailsElement>(id)
      fold.addEventListener('toggle', () => {
        if (!fold.open) return
        for (const other of FOLD_IDS)
          if (other !== id) byId<HTMLDetailsElement>(other).open = false
      })
    }
    byId<HTMLInputElement>('vl-query').addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return
      e.preventDefault()
      runManualFromInput()
    })
  }

  function setQueryIfIdle(value: string): void {
    if (!mounted) return
    const input = byId<HTMLInputElement>('vl-query')
    if (document.activeElement !== input) input.value = value
  }

  function openOtherIfUnpicked(count: number, hasPick: boolean): void {
    if (!mounted) return
    const hasRoomPick =
      activeVideoLyrics(phone.party?.videoLyrics).recordId !== undefined
    if (count === 0 || (!hasPick && !hasRoomPick)) {
      byId<HTMLDetailsElement>('vl-fold-other').open = true
    }
  }

  function askAuto(item: PublicItem, isRetry: boolean): void {
    if (isRetry) {
      autoQ.reset()
      lookup = {
        ...lookup,
        phase: 'loading',
        answered: true,
        unsupported: false,
        fetchedById,
      }
    }
    autoQ.ask(
      item.id,
      (mod, isWanted) => mod.search(item.title, item.by, isWanted),
      (res) => {
        for (const c of res.candidates) fetchedById[c.id] = c.content
        hasAuto = true
        if (failedSearch === 'auto') failedSearch = null
        const pickedId = res.picked?.id ?? null
        if (hasManual) {
          lookup = { ...lookup, pickedId, fetchedById }
        } else {
          lookup = {
            ...lookup,
            phase: 'done',
            candidates: res.candidates,
            pickedId,
            query: res.query,
            answered: true,
            unsupported: false,
            fetchedById,
          }
          setQueryIfIdle(res.query)
        }
        if (
          isRetry &&
          pickedId !== null &&
          activeVideoLyrics(phone.party?.videoLyrics).recordId === undefined
        ) {
          phone.send({
            t: 'videoLyrics',
            scope: 'song',
            itemId: item.id,
            recordId: pickedId,
          })
        }
        onUpdate()
        if (!hasManual)
          openOtherIfUnpicked(res.candidates.length, pickedId !== null)
      },
      (err) => {
        const unsupported = err instanceof UnsupportedLyricsBrowserError
        if (!hasManual) {
          failedSearch = unsupported ? null : 'auto'
          lookup = {
            ...lookup,
            phase: 'done',
            answered: false,
            unsupported,
            fetchedById,
          }
        } else if (unsupported) {
          lookup = { ...lookup, unsupported }
        }
        onUpdate()
      },
    )
  }

  function runManual(item: PublicItem, query: string): void {
    hasManual = true
    failedSearch = null
    lookup = {
      ...lookup,
      phase: 'loading',
      query,
      answered: true,
      unsupported: false,
    }
    manualQ.reset()
    manualQ.ask(
      `${item.id}:${query}`,
      (mod, isWanted) => mod.searchManual(query, isWanted),
      (res) => {
        for (const c of res.candidates) fetchedById[c.id] = c.content
        failedSearch = null
        lookup = {
          ...lookup,
          phase: 'done',
          candidates: res.candidates,
          query: res.query,
          answered: true,
          unsupported: false,
          fetchedById,
        }
        onUpdate()
        openOtherIfUnpicked(res.candidates.length, lookup.pickedId !== null)
      },
      (err) => {
        const unsupported = err instanceof UnsupportedLyricsBrowserError
        failedSearch = unsupported ? null : query
        lookup = {
          ...lookup,
          phase: 'done',
          answered: false,
          unsupported,
          fetchedById,
        }
        onUpdate()
      },
    )
    onUpdate()
  }

  function maybeFetchRecord(itemId: string, recordId: number): void {
    if (Object.prototype.hasOwnProperty.call(fetchedById, recordId)) return
    recordQ.ask(
      `${itemId}:${recordId}`,
      (mod) => mod.fetchById(recordId),
      (res) => {
        fetchedById[recordId] = res.content
        if (failedRecord === recordId) failedRecord = null
        lookup = { ...lookup, recordFailed: false, fetchedById }
        onUpdate()
      },
      (err) => {
        const unsupported = err instanceof UnsupportedLyricsBrowserError
        failedRecord = unsupported ? null : recordId
        lookup = {
          ...lookup,
          recordFailed: !unsupported,
          unsupported,
          fetchedById,
        }
        onUpdate()
      },
    )
  }

  /** Nothing of the last video stays. */
  function forget(): void {
    lookupItemId = ''
    hasAuto = hasManual = false
    failedSearch = null
    failedRecord = null
    autoQ.reset()
    manualQ.reset()
    recordQ.reset()
    fetchedById = {}
    lookup = EMPTY_LOOKUP
  }

  function setCustomStatus(message: string, isError = false): void {
    if (!mounted) return
    const el = byId('vl-custom-status')
    el.hidden = message === ''
    el.textContent = message
    el.className = isError ? 'vl-paste-msg is-error' : 'vl-paste-msg'
  }

  function applyCustomFromInput(): void {
    const current = phone.party?.current ?? null
    if (!isHost() || current?.media.kind !== 'youtube') return
    const raw = byId<HTMLTextAreaElement>('vl-custom-text').value
    const clean = readCustomLrc(raw)
    if (clean === undefined) {
      setCustomStatus(
        raw.trim() === ''
          ? 'Paste LRC or lyric lines first.'
          : 'Pasted text is too long (32 KB max).',
        true,
      )
      return
    }
    phone.send({ t: 'videoLyricsCustom', itemId: current.id, text: clean })
    setCustomStatus('Sent custom lyrics to the TV.')
  }

  function startSong(item: PublicItem): void {
    forget()
    lookupItemId = item.id
    lookup = { ...EMPTY_LOOKUP, phase: 'loading', fetchedById }
    if (mounted) {
      for (const id of FOLD_IDS) byId<HTMLDetailsElement>(id).open = false
      byId<HTMLDetailsElement>('vl-fold-paste').open = false
      byId<HTMLTextAreaElement>('vl-custom-text').value = ''
      setCustomStatus('')
    }
    setQueryIfIdle('')
    askAuto(item, false)
  }

  function askWhatIsMissing(item: PublicItem, recordId?: number): void {
    if (lookupItemId !== item.id) startSong(item)
    else if (failedSearch !== 'auto') askAuto(item, false)
    if (recordId !== undefined) maybeFetchRecord(item.id, recordId)
  }

  function stopAsking(): void {
    autoQ.stop()
    manualQ.stop()
    recordQ.stop()
    if (!hasManual || lookup.phase !== 'loading') return
    // The host's own search won't be answered now: back to the automatic one,
    // which is asked for again unless its answer is there.
    hasManual = hasAuto
    lookup = { ...lookup, phase: hasAuto ? 'done' : 'loading' }
  }

  function runManualFromInput(): void {
    const current = phone.party?.current ?? null
    if (!isHost() || current?.media.kind !== 'youtube') return
    const query = byId<HTMLInputElement>('vl-query').value.trim()
    if (query === '') return
    lookupItemId = current.id
    runManual(current, query)
  }

  function retryFailed(current: PublicItem): void {
    if (failedRecord !== null) {
      const id = failedRecord
      failedRecord = null
      recordQ.reset()
      lookup = { ...lookup, recordFailed: false }
      maybeFetchRecord(current.id, id)
      return onUpdate()
    }
    const query = failedSearch
    if (query === null) return
    failedSearch = null
    if (query !== 'auto') return runManual(current, query)
    askAuto(current, true)
    onUpdate()
  }

  const songTaps: Record<
    string,
    (s: PublicState, cur: PublicItem, id: string, btn: Element) => void
  > = {
    'vl-retry': (_s, cur) => retryFailed(cur),
    'vl-song-mode': (_s, _c, itemId, btn) => {
      const mode = parseVideoLyricsMode(btn.getAttribute('data-mode'))
      if (mode !== undefined)
        phone.send({ t: 'videoLyrics', scope: 'song', itemId, mode })
    },
    'vl-align': (_s, _c, itemId, btn) => {
      const recordId = readRecordId(Number(btn.getAttribute('data-record-id')))
      const align = readAlignLine(Number(btn.getAttribute('data-line')))
      if (recordId !== undefined && align !== undefined) {
        phone.send({ t: 'videoLyrics', scope: 'song', itemId, recordId, align })
      }
    },
    'vl-shift': (_s, _c, itemId, btn) => {
      const recordId = readRecordId(Number(btn.getAttribute('data-record-id')))
      const shiftBy = readShiftBy(Number(btn.getAttribute('data-delta')))
      if (recordId !== undefined && shiftBy !== undefined) {
        phone.send({
          t: 'videoLyrics',
          scope: 'song',
          itemId,
          recordId,
          shiftBy,
        })
      }
    },
    'vl-reset': (_s, _c, itemId, btn) => {
      const recordId = readRecordId(Number(btn.getAttribute('data-record-id')))
      if (recordId !== undefined) {
        phone.send({
          t: 'videoLyrics',
          scope: 'song',
          itemId,
          recordId,
          shiftMs: 0,
        })
      }
    },
    'vl-pick': (_s, _c, itemId, btn) => {
      const recordId = readRecordId(Number(btn.getAttribute('data-record-id')))
      if (recordId === undefined) return
      recordQ.reset()
      if (failedRecord !== null) {
        failedRecord = null
        lookup = { ...lookup, recordFailed: false }
      }
      setCustomStatus('')
      phone.send({ t: 'videoLyrics', scope: 'song', itemId, recordId })
    },
  }

  return {
    bind(rerender: () => void): void {
      onUpdate = rerender
    },

    render(state: PublicState): void {
      const current = state.current
      const visible =
        isHost() &&
        state.tvOnline &&
        !state.tvBehind &&
        current?.media.kind === 'youtube'
      byId('now-video-lyrics').hidden = !visible
      if (!visible || current === null) {
        if (current?.media.kind !== 'youtube') forget()
        return
      }
      mountShell()
      const active = activeVideoLyrics(state.videoLyrics)
      if (failedRecord !== null && active.recordId !== failedRecord) {
        failedRecord = null
        lookup = { ...lookup, recordFailed: false }
      }
      if (active.mode === 'off') stopAsking()
      else askWhatIsMissing(current, active.recordId)
      const sec = videoLyricsSections(state, current, lookup)
      setHtml('vl-mode-host', sec.modeHtml)
      byId('vl-status').hidden = sec.statusHtml === ''
      setHtml('vl-status', sec.statusHtml)
      byId('vl-tools').hidden = sec.off
      if (sec.off) return
      const timingFold = byId<HTMLDetailsElement>('vl-fold-timing')
      const hasTiming = sec.alignHtml !== '' && sec.shiftHtml !== ''
      timingFold.hidden = !hasTiming
      if (hasTiming) {
        byId('vl-timing-val').textContent = sec.timingValue
        setHtml('vl-align-host', sec.alignHtml)
        setHtml('vl-shift-host', sec.shiftHtml)
      } else timingFold.open = false
      const showMapperCta = phone.api !== ''
      byId('vl-timing-cta').hidden = !showMapperCta
      byId('vl-other-cta').hidden = !showMapperCta
      setHtml('vl-versions-body', sec.versionsHtml)
    },

    onTap(act: string, button: Element): boolean {
      const state = phone.party
      if (state === null || !isHost()) return false
      if (act === 'vl-party-mode') {
        const mode = parseVideoLyricsMode(button.getAttribute('data-mode'))
        if (mode !== undefined)
          phone.send({ t: 'videoLyrics', scope: 'party', mode })
        return true
      }
      if (act === 'vl-search') {
        runManualFromInput()
        return true
      }
      if (act === 'vl-custom-apply') {
        applyCustomFromInput()
        return true
      }
      const handler = songTaps[act]
      if (handler === undefined || state.current?.media.kind !== 'youtube')
        return false
      handler(
        state,
        state.current,
        button.getAttribute('data-id') ?? state.current.id,
        button,
      )
      return true
    },
  }
}

const host = createHostVideoLyrics()
export const bindVideoLyrics = (rerender: () => void): void =>
  host.bind(rerender)
export const renderHostVideoLyrics = (state: PublicState): void =>
  host.render(state)
export const onVideoLyricsTap = (act: string, button: Element): boolean =>
  host.onTap(act, button)
