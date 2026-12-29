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
import { createLyricsQuestion, loadedVideoLyricsModule, loadVideoLyricsModule, TV_RETRY_DELAYS_MS, } from './lyrics-source'
import type { TimedLyricLine, VideoLyricsContent, VideoLyricsRecordOutcome, VideoLyricsSearchOutcome, VideoLyricsWindow, VideoPlayback, } from './video-lyrics-api'

type FitBox = Extract<VideoLyricsBox, { fits: true }>
type LoadedRecord = { id: number; content: VideoLyricsContent }
const POLL_MS = 100
const WAVE_MIN_X = 24
const WAVE_SPAN_X = 752
const WAVE_HEIGHT_PX = 30

export const shouldFetchVideoLyrics = (
  state: VideoLyricsState | undefined,
  item: PublicItem | null,
): boolean =>
  item?.media.kind === 'youtube' && activeVideoLyrics(state).mode !== 'off'

/** Normalized 0..1 progress through the active timed line, capped on long breaks. */
export function lineProgressAt(
  lines: readonly TimedLyricLine[],
  activeIndex: number,
  effectiveSec: number,
): number | null {
  if (activeIndex < 0 || activeIndex >= lines.length) return null
  const start = lines[activeIndex].time
  const next =
    activeIndex + 1 < lines.length ? lines[activeIndex + 1].time : start + 4.5
  const duration = Math.max(0.8, Math.min(6.5, (next - start) * 0.92))
  return Math.max(0, Math.min(1, (effectiveSec - start) / duration))
}

/** Smoothly tracks the SVG cubic crest of the Mercury Wave horizon at x. */
function waveYAt(x: number): number {
  if (x >= 285 && x <= 385) {
    const t = (x - 285) / 100
    const u = 1 - t
    return 11 * u * u * u + 33 * u * u * t + 6 * u * t * t + 11 * t * t * t
  }
  if (x > 385 && x <= 485) {
    const t = (x - 385) / 100
    const u = 1 - t
    return 11 * u * u * u + 60 * u * u * t + 33 * u * t * t + 11 * t * t * t
  }
  return 11
}

/** Splits the active line into theme-reactive word spans preserving exact text. */
export function renderCurrentWordsHtml(
  text: string,
  progress: number | null,
): string {
  if (progress === null) return escapeHtml(text)
  const parts = text.split(/(\s+)/)
  const weights: number[] = []
  let total = 0
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i]
    if (part !== '' && !/^\s+$/.test(part)) {
      const w = part.length + 1.5
      weights.push(w)
      total += w
    }
  }
  if (weights.length === 0) return escapeHtml(text)
  const target = progress * total
  let acc = 0
  let nowIdx = progress >= 0.98 ? weights.length : 0
  if (progress < 0.98) {
    for (let i = 0; i < weights.length; i += 1) {
      acc += weights[i]
      if (target <= acc || i === weights.length - 1) {
        nowIdx = i
        break
      }
    }
  }
  let wordIdx = 0
  return parts
    .map((part) => {
      if (part === '' || /^\s+$/.test(part)) return escapeHtml(part)
      const hue = wordIdx % 4
      const state =
        wordIdx < nowIdx
          ? `is-sung c${hue}`
          : wordIdx === nowIdx
            ? `is-now c${hue}`
            : 'is-ahead'
      wordIdx += 1
      return `<span class="vl-w ${state}">${escapeHtml(part)}</span>`
    })
    .join('')
}

const lineHtml = (cls: string, text: string): string =>
  text === '' ? '' : `<p class="vl-line ${cls}">${escapeHtml(text)}</p>`

const railRowHtml = (
  rowCls: string,
  stopCls: string,
  innerHtml: string,
): string =>
  innerHtml === ''
    ? ''
    : `<div class="vl-rail-row ${rowCls}"><span class="vl-stop ${stopCls}" aria-hidden="true"></span>${innerHtml}</div>`

export function renderVideoLyricsBody(
  content: VideoLyricsContent,
  win: Pick<VideoLyricsWindow, 'prev' | 'current' | 'next' | 'after'> | null,
  place: VideoLyricsPlace,
  progress: number | null = null,
): string {
  if (content.kind === 'plain') {
    return `<div class="vl-plain">${content.lines.map((l) => `<p class="vl-plain-line">${escapeHtml(l)}</p>`).join('')}</div>`
  }
  const cur = win === null ? '' : win.current
  const curHtml =
    cur === ''
      ? '<p class="vl-line vl-current is-empty">&nbsp;</p>'
      : `<p class="vl-line vl-current">${renderCurrentWordsHtml(cur, progress)}</p>`
  const nextHtml = lineHtml('vl-next', win === null ? '' : win.next)
  if (place === 'below') {
    return `<div class="vl-timed is-below">${curHtml}${nextHtml}</div>`
  }
  const prevRow = railRowHtml(
    'is-prev',
    'is-dim',
    lineHtml('vl-prev', win === null ? '' : win.prev),
  )
  const curRow = railRowHtml(
    'is-cur',
    cur === '' ? 'is-dim' : 'is-active',
    curHtml,
  )
  const nextRow = railRowHtml('is-next', 'is-next', nextHtml)
  const afterRow = railRowHtml(
    'is-after',
    'is-dim',
    lineHtml('vl-after', win === null ? '' : win.after),
  )
  return `<div class="vl-timed is-rail"><div class="vl-rail-axis" aria-hidden="true"></div>${prevRow}${curRow}${nextRow}${afterRow}</div>`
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
  let customRecord: LoadedRecord | null = null
  let lastPickedRecordId: number | undefined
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
  let lastBodyHtml = ''

  function updateWave(visible: boolean, progress: number | null): void {
    const wave = document.getElementById('vl-wave')
    if (wave === null) return
    wave.hidden = !visible
    if (!visible) return
    const rect = document.getElementById('vl-wave-rect')
    const dot = document.getElementById('vl-wave-dot')
    const x =
      progress === null ? 0 : Math.round(WAVE_MIN_X + progress * WAVE_SPAN_X)
    if (rect !== null) rect.setAttribute('width', String(x))
    if (dot !== null) {
      dot.hidden = progress === null
      if (progress !== null) {
        dot.style.left = `${((x / 800) * 100).toFixed(2)}%`
        dot.style.top = `${((waveYAt(x) / 22) * 100).toFixed(2)}%`
      }
    }
  }

  function writeBody(html: string): void {
    if (html === lastBodyHtml) return
    lastBodyHtml = html
    setHtml('vl-body', html)
  }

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
    if (customRecord !== null) {
      activeRecord = customRecord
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
    lastBodyHtml = ''
    updateWave(false, null)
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
    updateWave(false, null)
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
    writeBody(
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
    const showWave = box.place === 'below'
    if (mod === null || currentItem === null) {
      updateWave(showWave, null)
      writeBody(renderVideoLyricsBody(content, null, box.place))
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
    const progress = lineProgressAt(
      content.lines,
      win.activeIndex,
      step.songTimeSec - shiftMs / 1000,
    )
    updateWave(showWave, progress)
    const railPad = box.place === 'side' ? Math.round(box.floorPx * 0.9) : 0
    const availW = Math.max(80, innerW - railPad)
    const waveH = showWave ? WAVE_HEIGHT_PX : 0
    const innerH = Math.max(
      box.floorPx * 1.4,
      box.lyricsH - 2 - waveH - padY * 2,
    )
    const measure = createCanvasMeasurer(font)
    const key = `${box.place}|${availW}|${innerH}|${box.curPx}|${font}|${win.prev}\x1f${win.current}\x1f${win.next}\x1f${win.after}`
    if (timedCache?.key !== key) {
      timedCache = {
        key,
        fitted: fitTimedWindow(win, box.place, availW, innerH, box, measure),
      }
    }
    const { fitted } = timedCache
    const style = byId('video-lyrics').style
    style.setProperty('--vl-cur', `${fitted.curPx}px`)
    style.setProperty('--vl-sub', `${fitted.subPx}px`)
    style.setProperty('--vl-ctx', `${fitted.ctxPx}px`)
    style.setProperty('--vl-rail-pad', `${railPad}px`)
    if (showWave) {
      const curW =
        fitted.current === ''
          ? 0
          : Math.min(availW, measure(fitted.current, fitted.curPx, 700))
      const nextW =
        fitted.next === ''
          ? 0
          : Math.min(availW, measure(fitted.next, fitted.subPx, 600))
      const span = curW > 0 ? curW : nextW
      const waveW =
        span === 0
          ? Math.min(availW, 280)
          : Math.max(
              Math.min(availW, 200),
              Math.min(availW, Math.round(span + 32)),
            )
      style.setProperty('--vl-wave-w', `${waveW}px`)
    }
    writeBody(renderVideoLyricsBody(content, fitted, box.place, progress))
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

  function applyCustom(itemId: string, raw: string): void {
    if (
      currentItem?.id !== itemId ||
      !shouldFetchVideoLyrics(latestState, currentItem)
    ) {
      return
    }
    const targetItem = currentItem.id
    void loadVideoLyricsModule()
      .then((mod) => {
        if (currentItem?.id !== targetItem || mod.parseCustom === undefined)
          return
        const content = mod.parseCustom(raw)
        if (content === null) return
        customRecord = { id: 0, content }
        localShift = null
        lastPickedRecordId = activeVideoLyrics(latestState).recordId
        onNote(`video-lyrics: custom applied (${content.kind})`)
        resolveContent()
        syncDom()
      })
      .catch(() => undefined)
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
        localShift = autoPick = customRecord = null
        lastPickedRecordId = undefined
        records = {}
        lastSongTimeSec = 0
        notedError = false
        lastNoFit = ''
      }
      const active = activeVideoLyrics(state)
      if (customRecord !== null && active.recordId !== lastPickedRecordId) {
        customRecord = null
      }
      lastPickedRecordId = active.recordId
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
      if (message.t === 'videoLyricsCustom')
        applyCustom(message.itemId, message.text)
    },
  }
}
