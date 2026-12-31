// ============================================================
// Room notices — the short line the TV shows for a few seconds
// ============================================================
//
// Ids only ever go up. The TV skips a notice whose id it has already shown, so
// starting again at 1 after a cleared notice would hide the next one.

import type { GamesLocale } from '../src/i18n'

export interface NoticeHost {
  notice: { id: number; text: string } | null
  /** Last notice id given out; missing in rooms stored before it existed. */
  noticeSeq?: number
  locale?: GamesLocale
}

export function setNotice(room: NoticeHost, text: string): void {
  const id = Math.max(room.noticeSeq ?? 0, room.notice?.id ?? 0) + 1
  room.noticeSeq = id
  room.notice = { id, text }
}

/**
 * Tells the TV that the host skipped, that a pool starts over, or both. The
 * notice of the previous question or prompt goes either way.
 */
export function noticeDraw(
  room: NoticeHost,
  hasWrapped: boolean,
  skipped?: { hr: string; en: string },
): void {
  room.notice = null
  const en = room.locale === 'en'
  const lines: string[] = []
  if (skipped !== undefined) lines.push(en ? skipped.en : skipped.hr)
  if (hasWrapped) {
    lines.push(
      en
        ? 'All items in this selection have been played. Starting a fresh pass'
        : 'Sve iz ovog odabira je odigrano. Kreće novi krug',
    )
  }
  if (lines.length > 0) setNotice(room, lines.join('. '))
}
