// ============================================================
// Shared mobile QR camera scanner for /party and /games/join
// ============================================================
//
// Uses native BarcodeDetector when present (Android Chrome / Edge) and lazily
// loads qr-decoder.js (jsQR) only when the user taps Scan QR on browsers
// without BarcodeDetector (iOS Safari / Firefox). Accepts only same-host
// party/game links or bare 8-character room codes.

import { escapeHtml } from './dom'

const CODE_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/
const GUEST_PATH_RE = /^\/(P|G)\/([A-Za-z0-9-]{8,12})\/?$/
const HOST_PATH_RE = /^\/(H|GH)\/([A-Za-z0-9-]{8,12})\/([A-Za-z0-9]+)\/?$/
const SCAN_INTERVAL_MS = 180
const MAX_FRAME_WIDTH = 640

export type ScannedRoomTarget =
  | { readonly kind: 'url'; readonly url: string }
  | { readonly kind: 'code'; readonly code: string }

function cleanCode(raw: string): string | null {
  const code = raw.toUpperCase().replace(/[^A-Z0-9]/g, '')
  return CODE_RE.test(code) ? code : null
}

function parseRoomPath(pathname: string): ScannedRoomTarget | null {
  const host = HOST_PATH_RE.exec(pathname)
  if (host !== null) {
    const code = cleanCode(host[2] ?? '')
    const token = host[3] ?? ''
    if (code !== null && token.length >= 8 && token.length <= 64) {
      return { kind: 'url', url: `/${host[1]}/${code}/${token}` }
    }
    return null
  }
  const guest = GUEST_PATH_RE.exec(pathname)
  if (guest !== null) {
    const code = cleanCode(guest[2] ?? '')
    if (code !== null) return { kind: 'url', url: `/${guest[1]}/${code}` }
  }
  return null
}

/** Validates a scanned QR payload against same-host party/game paths or a bare room code. */
export function parseScannedRoomTarget(
  raw: string,
  currentHost: string,
): ScannedRoomTarget | null {
  const trimmed = raw.trim()
  if (trimmed === '' || trimmed.length > 256) return null
  if (trimmed.indexOf('://') !== -1) {
    try {
      const parsed = new URL(trimmed)
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:')
        return null
      if (parsed.host.toLowerCase() !== currentHost.toLowerCase()) return null
      return parseRoomPath(parsed.pathname)
    } catch {
      return null
    }
  }
  if (trimmed.charAt(0) === '/') return parseRoomPath(trimmed)
  const bare = cleanCode(trimmed)
  return bare === null ? null : { kind: 'code', code: bare }
}

/** True when the browser exposes camera capture (HTTPS mobile/desktop browsers). */
export function canScanQr(): boolean {
  if (typeof navigator === 'undefined') return false
  const devices = navigator.mediaDevices as MediaDevices | undefined
  return devices !== undefined && typeof devices.getUserMedia === 'function'
}

interface BarcodeLike {
  detect(source: HTMLVideoElement): Promise<readonly { rawValue?: string }[]>
}

type BarcodeCtor = new (opts: { formats: string[] }) => BarcodeLike

type QrDecodeFn = (
  data: Uint8ClampedArray,
  width: number,
  height: number,
) => string | null

declare global {
  interface Window {
    PartyQrDecode?: QrDecodeFn
  }
}

let decoderLoad: Promise<QrDecodeFn | null> | null = null

function loadFallbackDecoder(url: string): Promise<QrDecodeFn | null> {
  if (typeof window.PartyQrDecode === 'function')
    return Promise.resolve(window.PartyQrDecode)
  if (decoderLoad !== null) return decoderLoad
  decoderLoad = new Promise((resolve) => {
    const script = document.createElement('script')
    script.src = url
    script.async = true
    script.onload = () =>
      resolve(
        typeof window.PartyQrDecode === 'function'
          ? window.PartyQrDecode
          : null,
      )
    script.onerror = () => {
      decoderLoad = null
      resolve(null)
    }
    document.head.appendChild(script)
  })
  return decoderLoad
}

export interface QrScannerCopy {
  readonly title: string
  readonly hint: string
  readonly close: string
  readonly denied: string
  readonly unavailable: string
  readonly wrongQr: string
}

export interface QrScannerOptions {
  readonly decoderUrl: string
  readonly copy: QrScannerCopy
  readonly onResult: (target: ScannedRoomTarget) => void
}

function makeNativeDetector(): BarcodeLike | null {
  const ctor = (window as unknown as { BarcodeDetector?: BarcodeCtor })
    .BarcodeDetector
  if (typeof ctor !== 'function') return null
  try {
    return new ctor({ formats: ['qr_code'] })
  } catch {
    return null
  }
}

/** Opens a rear-camera QR modal, decodes the TV QR code, and stops all tracks on exit. */
export function openQrScanner(opts: QrScannerOptions): () => void {
  const backdrop = document.createElement('div')
  backdrop.className = 'mp-qr-backdrop'
  backdrop.innerHTML = `
    <div class="mp-qr-sheet" role="dialog" aria-modal="true" aria-label="${escapeHtml(opts.copy.title)}">
      <div class="mp-qr-head">
        <h2>${escapeHtml(opts.copy.title)}</h2>
        <button type="button" class="mp-qr-close" data-qr-close>${escapeHtml(opts.copy.close)}</button>
      </div>
      <div class="mp-qr-view">
        <video class="mp-qr-video" playsinline muted autoplay></video>
        <div class="mp-qr-frame" aria-hidden="true"></div>
      </div>
      <p class="mp-qr-status" role="status">${escapeHtml(opts.copy.hint)}</p>
    </div>`
  document.body.appendChild(backdrop)

  const video = backdrop.querySelector('video') as HTMLVideoElement
  const statusEl = backdrop.querySelector('.mp-qr-status') as HTMLElement
  let stream: MediaStream | null = null
  let timer = 0
  let closed = false
  let busy = false

  const setStatus = (text: string, isError = false): void => {
    statusEl.textContent = text
    statusEl.className = isError ? 'mp-qr-status is-error' : 'mp-qr-status'
  }

  const cleanup = (): void => {
    if (closed) return
    closed = true
    window.clearInterval(timer)
    if (stream !== null) {
      for (const track of stream.getTracks()) track.stop()
      stream = null
    }
    video.srcObject = null
    document.removeEventListener('keydown', onKey)
    document.removeEventListener('visibilitychange', onVis)
    backdrop.parentNode?.removeChild(backdrop)
  }

  const onKey = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' || e.keyCode === 27) cleanup()
  }
  const onVis = (): void => {
    if (document.visibilityState === 'hidden') cleanup()
  }

  backdrop.addEventListener('click', (e) => {
    const target = e.target
    if (
      target === backdrop ||
      (target instanceof Element && target.closest('[data-qr-close]') !== null)
    ) {
      cleanup()
    }
  })
  document.addEventListener('keydown', onKey)
  document.addEventListener('visibilitychange', onVis)

  const handlePayload = (raw: string): void => {
    const parsed = parseScannedRoomTarget(raw, window.location.host)
    if (parsed === null) {
      setStatus(opts.copy.wrongQr, true)
      return
    }
    cleanup()
    opts.onResult(parsed)
  }

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const detector = makeNativeDetector()

  const startLoop = (
    fallback:
      | ((data: Uint8ClampedArray, w: number, h: number) => string | null)
      | null,
  ): void => {
    timer = window.setInterval(() => {
      if (closed || busy || video.readyState < 2 || video.videoWidth === 0)
        return
      if (detector !== null) {
        busy = true
        detector
          .detect(video)
          .then((found) => {
            busy = false
            if (closed) return
            for (const item of found) {
              if (typeof item.rawValue === 'string' && item.rawValue !== '') {
                handlePayload(item.rawValue)
                return
              }
            }
          })
          .catch(() => {
            busy = false
          })
        return
      }
      if (fallback === null || ctx === null) return
      const scale = Math.min(1, MAX_FRAME_WIDTH / video.videoWidth)
      const w = Math.max(1, Math.round(video.videoWidth * scale))
      const h = Math.max(1, Math.round(video.videoHeight * scale))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      ctx.drawImage(video, 0, 0, w, h)
      const frame = ctx.getImageData(0, 0, w, h)
      const decoded = fallback(frame.data, w, h)
      if (decoded !== null && decoded !== '') handlePayload(decoded)
    }, SCAN_INTERVAL_MS)
  }

  const decoderPromise =
    detector !== null
      ? Promise.resolve(null)
      : loadFallbackDecoder(opts.decoderUrl)

  void navigator.mediaDevices
    .getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false,
    })
    .then(async (media) => {
      if (closed) {
        for (const track of media.getTracks()) track.stop()
        return
      }
      stream = media
      video.srcObject = media
      const playing = video.play() as Promise<void> | undefined
      if (playing !== undefined && typeof playing.catch === 'function') {
        playing.catch(() => undefined)
      }
      const fallback = await decoderPromise
      if (closed) return
      if (detector === null && fallback === null) {
        setStatus(opts.copy.unavailable, true)
        return
      }
      startLoop(fallback)
    })
    .catch((err: unknown) => {
      if (closed) return
      const name =
        err !== null && typeof err === 'object' && 'name' in err
          ? String((err as { name: unknown }).name)
          : ''
      setStatus(
        name === 'NotAllowedError' || name === 'SecurityError'
          ? opts.copy.denied
          : opts.copy.unavailable,
        true,
      )
    })

  return cleanup
}
