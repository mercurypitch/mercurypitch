// ============================================================
// Party sound stream — a phone's song through MediaSource
// ============================================================
//
// Samsung's and LG's TV browsers play no file from memory, and on 26 Dec 2026
// neither did a Philips. They all take a stream the page feeds them, which is
// how YouTube plays there.

import type { Mp4Sound } from './mp4-sound'

/** One fragment, and how far ahead of the song they go. A TV's buffer is small. */
const FRAGMENT_SEC = 5
const AHEAD_SEC = 40
/** What was heard may go, all but this much. */
const KEEP_SEC = 10
const TICK_MS = 500

export interface SoundStream {
  readonly url: string
  stop(): void
  /** How far it got, for the TV log. */
  describe(): string
}

export function canStream(sound: Mp4Sound): boolean {
  return (
    typeof MediaSource === 'function' && MediaSource.isTypeSupported(sound.type)
  )
}

/** Feeds the song to the element that plays `url`. */
export function streamTo(
  audio: HTMLAudioElement,
  sound: Mp4Sound,
  onFailed: (why: string) => void,
): SoundStream {
  const source = new MediaSource()
  const url = URL.createObjectURL(source)
  const inFragment = Math.ceil(FRAGMENT_SEC / sound.frameSeconds)
  let buffer: SourceBuffer | null = null
  let opened = false
  let next = 0
  let count = 0
  let timer = 0

  function stop(): void {
    window.clearInterval(timer)
    buffer = null
    URL.revokeObjectURL(url)
  }

  function fail(why: string): void {
    if (buffer === null) return
    stop()
    onFailed(why)
  }

  /** Makes room behind the song. False when there is nothing to give up. */
  function drop(from: SourceBuffer): boolean {
    const { buffered } = from
    const until = audio.currentTime - KEEP_SEC
    if (buffered.length === 0 || until - buffered.start(0) < FRAGMENT_SEC)
      return false
    from.remove(buffered.start(0), until)
    return true
  }

  function feed(): void {
    if (buffer === null || buffer.updating || source.readyState !== 'open')
      return
    const { buffered } = buffer
    const ready = buffered.length === 0 ? 0 : buffered.end(buffered.length - 1)
    try {
      if (!opened) {
        opened = true
        buffer.appendBuffer(sound.opening() as BufferSource)
        return
      }
      if (next >= sound.frames) {
        source.endOfStream()
        window.clearInterval(timer)
        return
      }
      if (ready - audio.currentTime > AHEAD_SEC) {
        drop(buffer)
        return
      }
      const to = Math.min(sound.frames, next + inFragment)
      buffer.appendBuffer(sound.fragment(next, to, count + 1) as BufferSource)
      next = to
      count += 1
    } catch (error) {
      // Full: once some of it was heard, there is room again.
      const { name } = error as { name?: string }
      if (name === 'QuotaExceededError' && ready > audio.currentTime + 1) {
        if (!buffer.updating) drop(buffer)
        return
      }
      fail(`stream: ${String(error)}`)
    }
  }

  source.addEventListener('sourceopen', () => {
    if (buffer !== null || source.readyState !== 'open') return
    try {
      buffer = source.addSourceBuffer(sound.type)
      source.duration = sound.seconds
      // The encoder's own start falls away before zero.
      buffer.timestampOffset = -sound.startsAt
    } catch (error) {
      stop()
      onFailed(`stream: ${String(error)}`)
      return
    }
    buffer.addEventListener('updateend', feed)
    buffer.addEventListener('error', () => fail('stream: not taken'))
    timer = window.setInterval(feed, TICK_MS)
    feed()
  })
  return {
    url,
    stop,
    describe: () =>
      `${source.readyState}, ${count} fragments, ${audio.buffered.length === 0 ? 0 : audio.buffered.end(0).toFixed(1)}s there`,
  }
}
