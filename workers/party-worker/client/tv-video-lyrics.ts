// ============================================================
// Party TV video lyrics — sibling panel beside or below the YouTube player
// ============================================================
//
// Owns the TV's #video-lyrics panel: keeps zero pixels over the player,
// follows playback and server align taps, and stays inert while off.

import type { ClientMessage, PublicItem, PublicState, ServerMessage, } from '../src/protocol'
import type { VideoLyricsPlace, VideoLyricsState } from '../src/video-lyrics'
import { activeVideoLyrics } from '../src/video-lyrics'
import { byId, escapeHtml, setHtml, setText } from './common'
import type { VideoLyricsBox } from './lyrics-box'
import { computeVideoLyricsBox } from './lyrics-box'
import type { FittedTimedView } from './lyrics-fit'
import { createCanvasMeasurer, fitPlainPages, fitTimedWindow, pageFontFamily, plainPageIndex, } from './lyrics-fit'
import { createLyricsQuestion, loadedVideoLyricsModule, TV_RETRY_DELAYS_MS, } from './lyrics-source'
import type { VideoLyricsContent, VideoLyricsRecordOutcome, VideoLyricsSearchOutcome, VideoLyricsWindow, VideoPlayback, } from './video-lyrics-api'

type FitBox = Extract<VideoLyricsBox, { fits: true }>
type LoadedRecord = { id: number; content: VideoLyricsContent }
const POLL_MS = 100

export const shouldFetchVideoLyrics = (
  state: VideoLyricsState | undefined,
  item: PublicItem | null,
): boolean =>
  item?.media.kind === 'youtube' && activeVideoLyrics(state).mode !== 'off'

const lineHtml = (cls: string, text: string): string =>
  text === '' ? '' : `<p class="vl-line ${cls}">${escapeHtml(text)}</p>`

export function renderVideoLyricsBody(
  content: VideoLyricsContent,
  win: Pick<VideoLyricsWindow, 'prev' | 'current' | 'next' | 'after'> | null,
  place: VideoLyricsPlace,
): string {
  if (content.kind === 'plain') {
    return `<div class="vl-plain">${content.lines.map((l) => `<p class="vl-plain-line">${escapeHtml(l)}</p>`).join('')}</div>`
  }
  const cur = win === null ? '' : win.current
  const curHtml =
    cur === ''
      ? '<p class="vl-line vl-current is-empty">&nbsp;</p>'
      : lineHtml('vl-current', cur)
  const nextHtml = lineHtml('vl-next', win === null ? '' : win.next)
  return place === 'below'
    ? `<div class="vl-timed is-below">${curHtml}${nextHtml}</div>`
    : `<div class="vl-timed">${lineHtml('vl-prev', win === null ? '' : win.prev)}${curHtml}${nextHtml}${lineHtml('vl-after', win === null ? '' : win.after)}</div>`
}

function stageAvailable(): { width: number; height: number } {
  const bodyEl = document.querySelector('.body') as HTMLElement | null
  const stageEl = document.querySelector('.stage') as HTMLElement | null
  const hintEl = byId('hint')
  const isBare = document.body.classList.contains('is-bare')
  const width = stageEl === null ? window.innerWidth : stageEl.clientWidth
  let height = bodyEl === null ? window.innerHeight : bodyEl.clientHeight
  if (!isBare && hintEl.offsetHeight > 0) {
    const mt = parseFloat(window.getComputedStyle(hintEl).marginTop || '0')
    height -= hintEl.offsetHeight + (Number.isFinite(mt) ? mt : 0)
  }
  return isBare
    ? { width: Math.floor(width * 0.94), height: Math.floor(height * 0.94) }
    : { width, height }
}

const isAd = (pb: VideoPlayback | null, item: PublicItem | null): boolean =>
  pb !== null &&
  item !== null &&
  pb.videoId !== '' &&
  pb.videoId !== item.media.id

export interface TvVideoLyrics {
  follow(
    playing: boolean,
    item: PublicItem | null,
    party: PublicState | null,
  ): void
  onMessage(message: ServerMessage): void
}

export function createTvVideoLyrics(
  playbackOf: () => VideoPlayback | null,
  send: (message: ClientMessage) => void,
  onNote: (line: string) => void,
  /** The panel came or went, and with it the room beside it changed. */
  onRoom: () => void,
): TvVideoLyrics {
  let isPlaying = false
  let currentItem: PublicItem | null = null
  let latestState: VideoLyricsState | undefined
  let autoPick: LoadedRecord | null = null
  let activeRecord: LoadedRecord | null = null
  /** This video's answered records (from search or fetchById); failures are
   * never cached. */
  let records: Record<number, VideoLyricsContent | null> = {}
  /** From a tap on a line until the room says so too, or says something new. */
  let localShift: {
    recordId: number
    shiftMs: number
    from: number
    fromId: number | undefined
  } | null = null
  let lastSongTimeSec = 0
  let pollTimer = 0
  let notedError = false
  let lastNoFit = ''
  let activeBox: FitBox | null = null
  let plainCache: {
    content: VideoLyricsContent
    key: string
    px: number
    pages: string[][]
  } | null = null
  let timedCache: { key: string; fitted: FittedTimedView } | null = null

  const noteError = (message: string): void => {
    if (notedError) return
    notedError = true
    onNote(`video-lyrics: ${message}`)
  }
  const searchQ = createLyricsQuestion<VideoLyricsSearchOutcome>(
    TV_RETRY_DELAYS_MS,
    noteError,
  )
  const recordQ = createLyricsQuestion<VideoLyricsRecordOutcome>(
    TV_RETRY_DELAYS_MS,
    noteError,
  )

  function clearActive(): void {
    searchQ.reset()
    recordQ.reset()
    activeRecord = null
  }

  function resolveContent(): void {
    const active = activeVideoLyrics(latestState)
    if (
      !shouldFetchVideoLyrics(latestState, currentItem) ||
      currentItem === null
    ) {
      activeRecord = null
      return
    }
    const id = active.recordId ?? localShift?.recordId
    if (id === undefined) {
      activeRecord = autoPick
      return
    }
    if (Object.prototype.hasOwnProperty.call(records, id)) {
      const content = records[id] ?? null
      activeRecord = content === null ? autoPick : { id, content }
      return
    }
    // What is up stays up until this one is here.
    activeRecord = activeRecord ?? autoPick
    recordQ.ask(
      `${currentItem.id}:${id}`,
      (mod) => mod.fetchById(id),
      (res) => {
        records[id] = res.content
        resolveContent()
        syncDom()
      },
    )
  }

  function hidePanel(): void {
    const panel = byId('video-lyrics')
    if (panel.hidden) return
    window.clearInterval(pollTimer)
    pollTimer = 0
    activeBox = null
    byId('player-wrap').style.width = ''
    for (const k of ['width', 'height', 'marginLeft', 'marginTop'] as const)
      panel.style[k] = ''
    panel.hidden = true
    document.body.classList.remove('has-video-lyrics', 'is-vl-below')
    onRoom()
  }

  function paintPlain(
    content: Extract<VideoLyricsContent, { kind: 'plain' }>,
    box: FitBox,
    innerW: number,
    padY: number,
    font: string,
  ): void {
    const pb = playbackOf()
    const ad = isAd(pb, currentItem)
    if (pb !== null && !ad && Number.isFinite(pb.time))
      lastSongTimeSec = Math.max(0, pb.time)
    const headH = Math.round(Math.round(box.floorPx * 0.8) * 1.9)
    const innerH = Math.max(
      box.floorPx * 1.4,
      box.lyricsH - 2 - headH - padY * 2,
    )
    const key = `${innerW}|${innerH}|${box.plainPx}|${font}`
    if (plainCache?.content !== content || plainCache.key !== key) {
      const fitted = fitPlainPages(
        content.lines,
        innerW,
        innerH,
        box.plainPx,
        box.floorPx,
        createCanvasMeasurer(font),
      )
      plainCache = { content, key, px: fitted.px, pages: fitted.pages }
    }
    byId('video-lyrics').style.setProperty('--vl-plain', `${plainCache.px}px`)
    const dur = pb !== null && !ad && pb.duration > 0 ? pb.duration : 0
    const idx = plainPageIndex(plainCache.pages.length, lastSongTimeSec, dur)
    byId('vl-head').hidden = false
    setText('vl-meta', 'Words without timing')
    setText(
      'vl-badge',
      plainCache.pages.length > 1
        ? `${idx + 1} / ${plainCache.pages.length}`
        : '',
    )
    setHtml(
      'vl-body',
      renderVideoLyricsBody(
        { kind: 'plain', lines: plainCache.pages[idx] ?? [] },
        null,
        box.place,
      ),
    )
  }

  function paintTimed(
    content: Extract<VideoLyricsContent, { kind: 'timed' }>,
    box: FitBox,
    innerW: number,
    padY: number,
    font: string,
  ): void {
    byId('vl-head').hidden = true
    setText('vl-meta', '')
    setText('vl-badge', '')
    const mod = loadedVideoLyricsModule()
    if (mod === null || currentItem === null) {
      setHtml('vl-body', renderVideoLyricsBody(content, null, box.place))
      return
    }
    const active = activeVideoLyrics(latestState)
    const shiftMs =
      localShift !== null && localShift.recordId === activeRecord?.id
        ? localShift.shiftMs
        : active.recordId === undefined || active.recordId === activeRecord?.id
          ? active.shiftMs
          : 0
    const step = mod.windowAt(
      content.lines,
      playbackOf(),
      currentItem.media.id,
      shiftMs,
      lastSongTimeSec,
    )
    lastSongTimeSec = step.songTimeSec
    const win = step.window
    const innerH = Math.max(box.floorPx * 1.4, box.lyricsH - 2 - padY * 2)
    const key = `${box.place}|${innerW}|${innerH}|${box.curPx}|${font}|${win.prev}\x1f${win.current}\x1f${win.next}\x1f${win.after}`
    if (timedCache?.key !== key) {
      timedCache = {
        key,
        fitted: fitTimedWindow(
          win,
          box.place,
          innerW,
          innerH,
          box,
          createCanvasMeasurer(font),
        ),
      }
    }
    const { fitted } = timedCache
    const style = byId('video-lyrics').style
    style.setProperty('--vl-cur', `${fitted.curPx}px`)
    style.setProperty('--vl-sub', `${fitted.subPx}px`)
    style.setProperty('--vl-ctx', `${fitted.ctxPx}px`)
    setHtml('vl-body', renderVideoLyricsBody(content, fitted, box.place))
  }

  function paintLines(content: VideoLyricsContent, box: FitBox): void {
    const padX = Math.round(box.floorPx * 0.8)
    const padY = Math.round(box.floorPx * 0.5)
    const innerW = Math.max(80, box.lyricsW - 2 - padX * 2)
    const font = pageFontFamily()
    if (content.kind === 'plain') paintPlain(content, box, innerW, padY, font)
    else paintTimed(content, box, innerW, padY, font)
  }

  function syncDom(): void {
    const active = activeVideoLyrics(latestState)
    if (
      !isPlaying ||
      currentItem?.media.kind !== 'youtube' ||
      active.mode === 'off' ||
      activeRecord === null
    ) {
      return hidePanel()
    }
    const avail = stageAvailable()
    const box = computeVideoLyricsBox(
      avail.width,
      avail.height,
      active.mode,
      window.innerHeight,
    )
    if (!box.fits) {
      const noFit = `${avail.width}x${avail.height}/${window.innerWidth}x${window.innerHeight}/${active.mode}`
      if (noFit !== lastNoFit) {
        lastNoFit = noFit
        onNote(`video-lyrics: no-fit ${noFit}`)
      }
      return hidePanel()
    }
    lastNoFit = ''
    activeBox = box
    const panel = byId('video-lyrics')
    const headPx = Math.round(box.floorPx * 0.8)
    document.body.classList.add('has-video-lyrics')
    document.body.classList.toggle('is-vl-below', box.place === 'below')
    byId('player-wrap').style.width = `${box.videoW}px`
    panel.style.width = `${box.lyricsW}px`
    panel.style.height = `${box.lyricsH}px`
    panel.style.marginLeft = box.place === 'side' ? `${box.gap}px` : ''
    panel.style.marginTop = box.place === 'below' ? `${box.gap}px` : ''
    panel.style.setProperty('--vl-pad-x', `${headPx}px`)
    panel.style.setProperty('--vl-pad-y', `${Math.round(box.floorPx * 0.5)}px`)
    panel.style.setProperty('--vl-head-px', `${headPx}px`)
    panel.style.setProperty('--vl-head-h', `${Math.round(headPx * 1.9)}px`)
    if (panel.hidden) {
      panel.hidden = false
      onRoom()
    }
    paintLines(activeRecord.content, box)
    if (pollTimer === 0) {
      pollTimer = window.setInterval(() => {
        if (activeBox !== null && activeRecord !== null)
          paintLines(activeRecord.content, activeBox)
      }, POLL_MS)
    }
  }

  function align(itemId: string, recordId: number, lineIndex: number): void {
    if (
      !isPlaying ||
      currentItem?.id !== itemId ||
      !shouldFetchVideoLyrics(latestState, currentItem)
    ) {
      return
    }
    if (!Object.prototype.hasOwnProperty.call(records, recordId)) {
      const picked = activeVideoLyrics(latestState).recordId
      if (picked === undefined) {
        send({ t: 'videoLyrics', scope: 'song', itemId, recordId })
      } else if (picked === recordId) {
        // It may have given up on this one.
        recordQ.reset()
        resolveContent()
      }
      return
    }
    const content = records[recordId] ?? null
    const mod = loadedVideoLyricsModule()
    if (content?.kind !== 'timed' || mod === null) return
    const pb = playbackOf()
    if (pb === null || isAd(pb, currentItem)) return
    const shiftMs = mod.alignLine(content.lines, lineIndex, pb.time)
    if (shiftMs === null) return
    activeRecord = { id: recordId, content }
    const active = activeVideoLyrics(latestState)
    localShift = {
      recordId,
      shiftMs,
      from: active.shiftMs,
      fromId: active.recordId,
    }
    send({ t: 'videoLyrics', scope: 'song', itemId, recordId, shiftMs })
    syncDom()
  }

  window.addEventListener('resize', syncDom)

  return {
    follow(playing, item, party) {
      const state = party?.videoLyrics
      const changed = (item?.id ?? '') !== (currentItem?.id ?? '')
      isPlaying = playing
      currentItem = item
      latestState = state
      if (changed) {
        clearActive()
        localShift = autoPick = null
        records = {}
        lastSongTimeSec = 0
        notedError = false
        lastNoFit = ''
      }
      const active = activeVideoLyrics(state)
      if (
        localShift !== null &&
        (localShift.from !== active.shiftMs ||
          localShift.fromId !== active.recordId)
      )
        localShift = null
      if (shouldFetchVideoLyrics(state, item) && item !== null) {
        searchQ.ask(
          item.id,
          (mod, isWanted) => mod.search(item.title, item.by, isWanted),
          (res) => {
            for (const c of res.candidates) records[c.id] = c.content
            autoPick =
              res.picked === null
                ? null
                : { id: res.picked.id, content: res.picked.content }
            resolveContent()
            syncDom()
          },
          () => noteError('search unanswered'),
        )
        resolveContent()
      } else {
        searchQ.stop()
        recordQ.stop()
      }
      syncDom()
    },

    onMessage(message) {
      if (message.t === 'videoLyricsAlign')
        align(message.itemId, message.recordId, message.align)
    },
  }
}
