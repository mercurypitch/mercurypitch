// ============================================================
// A card leaving the app: encoded, shared, saved or copied
// ============================================================
//
// What every surface with a picture to pass on does once it is drawn: the
// Voice Mirror, Glass, the progress cards, First Light and the Ear Quiz. Who
// draws the card says its title and text; nothing here knows what is on it.

export function cardToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('Card export failed'))
    }, 'image/png')
  })
}

/**
 * The picture a shared link unfurls with: the same card, as a JPEG.
 *
 * Not the PNG the share sheet gets. Over all 31 twins the square card is 1.8
 * to 2.3 MB as a PNG — a painted portrait is the worst case for lossless —
 * and at most 270 KB like this. It has to be uploaded in the few seconds
 * between the tap and the first crawler, often over a phone's connection,
 * and WhatsApp skips a preview image of PNG size altogether.
 *
 * Null when the browser hands back anything but a JPEG; the store takes
 * nothing else, and an unfurl with the stock picture is the right fallback.
 */
export function cardToUnfurlBlob(
  canvas: HTMLCanvasElement,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => resolve(blob?.type === 'image/jpeg' ? blob : null),
      'image/jpeg',
      0.88,
    )
  })
}

/** Append the local date (ISO, sortable) to a download name so a folder of
 *  voiceprints tracks progress chronologically — e.g. "voiceprint-2026-07-07.png". */
export function datedFilename(base: string): string {
  const d = new Date()
  const p = (n: number): string => String(n).padStart(2, '0')
  return `${base}-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.png`
}

/** How a card left: through the share sheet, as a saved file, as a saved file
 *  with its link put on the clipboard beside it, or not at all. */
export type ShareOutcome =
  | 'shared'
  | 'downloaded'
  | 'downloaded-link-copied'
  | 'dismissed'

/**
 * Share the card via the Web Share API (Level 2, files) when available,
 * otherwise trigger a plain download. Returns how it was delivered —
 * `'dismissed'` when the user closed the share sheet without sending, which
 * callers must NOT count as a share (it used to both force a download the
 * user never asked for and inflate the live `card_shared` Ads conversion).
 *
 * A browser with no share sheet — Chrome and Firefox on a desktop — saves
 * the picture and has nowhere to put the text. A card that carries a link
 * used to lose it there, so on a desktop "Share" produced a file and the
 * one thing that brings a friend back never left the page. Given a `link`,
 * that path now puts it on the clipboard beside the saved file and says so
 * with `'downloaded-link-copied'`.
 */
export interface ShareCardMeta {
  /** What the sheet and the message say. Every card brings its own: with none
   *  the picture would go out alone, and its link with it. */
  title: string
  text: string
  /** The bare link inside `text`, for the path that has no share sheet. */
  link?: string
  /** Called once, synchronously, at the moment a LINK is on its way out:
   *  just before the share sheet opens, or once the link is on the
   *  clipboard where there is no sheet. It is where work done on that
   *  link's behalf belongs — never run for a picture saved on its own,
   *  which would be work done for nobody. Must not await: Safari drops a
   *  share that does not begin inside the tap. */
  onLinkLeaving?: () => void
}

/** Only a card that carries a link can come back with it copied, so the
 *  cards that pass none (Glass, Cosmic, progress) keep the three outcomes
 *  they have always handled. */
export function shareCard(
  blob: Blob,
  filename: string,
  meta: ShareCardMeta & { link?: undefined },
): Promise<Exclude<ShareOutcome, 'downloaded-link-copied'>>
export function shareCard(
  blob: Blob,
  filename: string,
  meta: ShareCardMeta & { link: string },
): Promise<ShareOutcome>
export async function shareCard(
  blob: Blob,
  filename: string,
  meta: ShareCardMeta,
): Promise<ShareOutcome> {
  const file = new File([blob], filename, { type: 'image/png' })
  const shareData: ShareData = {
    files: [file],
    title: meta.title,
    text: meta.text,
  }
  // Once, whichever way the link gets out: a second call would store the
  // same card again, to be answered with a 409.
  let handedOut = false
  const linkLeaving = (): void => {
    if (handedOut) return
    handedOut = true
    meta.onLinkLeaving?.()
  }

  if (
    typeof navigator.canShare === 'function' &&
    navigator.canShare(shareData) &&
    typeof navigator.share === 'function'
  ) {
    try {
      linkLeaving()
      await navigator.share(shareData)
      return 'shared'
    } catch (err) {
      // Cancelling the sheet is a decision, not a failure: no download,
      // no share.
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'dismissed'
      }
      // Anything else and the sheet did not take it — and may never have
      // opened: Chrome rejects with NotAllowedError once the tap's
      // activation has run out, which drawing two 1080px cards is enough to
      // do on a slow phone. Fall through to the way out below, so the card
      // is saved AND the link goes on the clipboard, rather than the link
      // being left on the floor by the one path that was meant to carry it.
    }
  }
  downloadBlob(blob, filename)
  if (meta.link !== undefined && (await copyText(meta.link))) {
    linkLeaving()
    return 'downloaded-link-copied'
  }
  return 'downloaded'
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

/** Put text on the clipboard. False wherever that is refused or missing —
 *  the clipboard is absent in an insecure context whatever the types say. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

/**
 * A line under the share buttons, and how it should look: a copied link is
 * worth seeing from across the room, a refused clipboard is worth seeing
 * too but in the other colour.
 */
export interface ShareStatus {
  text: string
  tone: 'ok' | 'bad'
}

/** Said well, in green. */
export function statusOk(text: string): ShareStatus {
  return { text, tone: 'ok' }
}

/** Said plainly, in red: nothing happened, and the reader has to know. */
export function statusBad(text: string): ShareStatus {
  return { text, tone: 'bad' }
}

/** What to show after a share, or null when the sheet was simply closed. */
export function shareOutcomeStatus(
  outcome: ShareOutcome,
  carriedLink = false,
): ShareStatus | null {
  const message = shareOutcomeMessage(outcome, carriedLink)
  return message === null ? null : statusOk(message)
}

/** What to show after a copy — only one of the three went well. */
export function copyOutcomeStatus(outcome: CopyOutcome): ShareStatus {
  const message = copyOutcomeMessage(outcome)
  return outcome === 'copied' ? statusOk(message) : statusBad(message)
}

/**
 * What to tell someone after `shareCard`, in the words the Mirror uses.
 *
 * `carriedLink` is for the callers that passed one. "Saved" is the whole
 * truth for a card with no link in it and half of it for a card whose link
 * was meant to travel alongside: Firefox and Safari refuse a clipboard
 * write that did not begin inside the tap, and drawing the card takes
 * longer than that. Those callers all have a Copy link button, so the line
 * points at it rather than leaving someone to wonder where the link went.
 */
export function shareOutcomeMessage(
  outcome: ShareOutcome,
  carriedLink = false,
): string | null {
  switch (outcome) {
    case 'shared':
      return 'Shared!'
    case 'downloaded-link-copied':
      return 'Saved, and the link is copied. Paste it beside the picture.'
    case 'downloaded':
      return carriedLink
        ? 'Saved. The link did not copy here. Use Copy link for that.'
        : 'Saved. Post it anywhere.'
    case 'dismissed':
      return null
  }
}

export type CopyOutcome = 'copied' | 'unsupported' | 'failed'

/** Whether the card can be copied here — the async Clipboard API with image
 *  write support (desktop Chrome / Edge / Safari, and Firefox 127+). Used to
 *  hide the copy button where it could only ever fail. */
export function supportsImageClipboard(): boolean {
  return (
    typeof ClipboardItem !== 'undefined' &&
    typeof navigator.clipboard?.write === 'function'
  )
}

/**
 * Copy the card PNG to the clipboard. Pass the toBlob() promise straight in
 * (not an awaited Blob): Safari only honours a clipboard write that begins
 * synchronously inside the click gesture, and ClipboardItem accepts a
 * Promise<Blob> so the encode can still finish asynchronously.
 */
export async function copyCardToClipboard(
  blob: Blob | Promise<Blob>,
): Promise<CopyOutcome> {
  if (!supportsImageClipboard()) return 'unsupported'
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
    return 'copied'
  } catch {
    return 'failed'
  }
}

/** User-facing status line for a copy attempt — shared across surfaces. */
export function copyOutcomeMessage(outcome: CopyOutcome): string {
  switch (outcome) {
    case 'copied':
      return 'Copied to clipboard!'
    case 'unsupported':
      return 'Copy not supported here. Use Share.'
    default:
      return 'Copy failed. Use Share instead.'
  }
}
