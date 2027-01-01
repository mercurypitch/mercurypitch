// ============================================================
// Word times, on or off — which timing a singer goes back to
// ============================================================

import { createSignal } from 'solid-js'
import { describe, expect, it } from 'vitest'
import type { LyricsVersion, LyricsVersionKind } from '@/lib/lyrics-versions'
import { createWordTimesSwitch } from '@/lib/word-times-switch'

const made = (kind: LyricsVersionKind, createdAt: number): LyricsVersion => ({
  kind,
  text: '[00:01.00] De bo',
  createdAt,
})

function song(
  versions: LyricsVersion[],
  active: LyricsVersionKind | null,
  hasHandWork = false,
) {
  const [activeKind, switchTo] = createSignal(active)
  const word = createWordTimesSwitch({
    versions: () => versions,
    activeKind,
    hasHandWork: () => hasHandWork,
    switchTo,
  })
  return { word, activeKind }
}

describe('the switch for word times', () => {
  it.each([
    ['word times and the Original', ['imported', 'word-times'], true],
    ['word times alone', ['word-times'], false],
    ['other versions alone', ['imported', 'edited'], false],
    ['no lyrics', [], false],
  ] as const)('is there for %s: %s', (_what, kinds, there) => {
    const versions = kinds.map((kind, i) => made(kind, i))
    expect(song(versions, null).word.available()).toBe(there)
  })

  it('is not there for lyrics the singer has work of their own on', () => {
    const versions = [made('imported', 1), made('word-times', 2)]
    expect(song(versions, 'imported', true).word.available()).toBe(false)
    expect(song(versions, 'word-times', true).word.available()).toBe(false)
  })

  it('goes back to the version the singer came from', () => {
    const { word, activeKind } = song(
      [made('imported', 1), made('word-times', 3), made('edited', 2)],
      'imported',
    )
    expect(word.on()).toBe(false)
    word.toggle()
    expect([word.on(), activeKind()]).toEqual([true, 'word-times'])
    word.toggle()
    expect([word.on(), activeKind()]).toEqual([false, 'imported'])
  })

  it('goes back to the version made last when the song opened with word times', () => {
    const { word, activeKind } = song(
      [made('imported', 1), made('word-times', 9), made('auto-sync', 5)],
      'word-times',
    )
    word.toggle()
    expect(activeKind()).toBe('auto-sync')
    word.toggle()
    expect(activeKind()).toBe('word-times')
  })
})
