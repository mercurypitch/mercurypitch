// ============================================================
// Adding lyrics as the Karaoke room's stage draws it, for its copy tests
// ============================================================
//
// Where a song has no lyrics the stage draws the search inline and, under
// it, the uploader, compact and with no way to skip it. jsdom has neither a
// clipboard nor a file to read, so a test plays the part of both. The tests
// of the English and of the words in the pseudo-language start from this one.

import { fireEvent, render } from '@solidjs/testing-library'
import { vi } from 'vitest'
import { LyricsSongPicker } from '@/components/LyricsSongPicker'
import { LyricsUploader } from '@/components/LyricsUploader'
import type { LyricsSearchMatch } from '@/lib/lyrics-service'
import type { ClosestSong } from '@/lib/song-name/find-song'

/** The search, with what it found, or the song the name comes closest to. */
export function searchLyrics(
  matches: LyricsSearchMatch[],
  closest?: ClosestSong,
): HTMLElement {
  return render(() => (
    <LyricsSongPicker
      variant="inline"
      matches={matches}
      closest={closest}
      query=""
      onQueryChange={vi.fn()}
      onPick={vi.fn()}
      onRefine={vi.fn()}
    />
  )).container
}

/** The file to choose, the paste and the way to LRCLIB, under it. */
export function addYourOwn(): HTMLElement {
  return render(() => (
    <LyricsUploader
      compact
      suggestion="Goodbye to Spring"
      searchUrl="https://lrclib.net/search/x"
      onUpload={vi.fn()}
    />
  )).container
}

/** A clipboard that holds `text`, or one that refuses; undone by the return. */
export function stubClipboard(text?: string): () => void {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: {
      readText: async () =>
        text === undefined
          ? Promise.reject(new Error('refused'))
          : Promise.resolve(text),
    },
  })
  return () => Reflect.deleteProperty(navigator, 'clipboard')
}

interface ReadingFile {
  result: string
  onload?(): void
  onerror?(): void
}

/** Files that are read only when the test says so, newest last. */
export function stubFileReader(): ReadingFile[] {
  const reading: ReadingFile[] = []
  vi.stubGlobal('FileReader', function FileReaderStub(this: object): void {
    reading.push(Object.assign(this, { result: '', readAsText: vi.fn() }))
  })
  return reading
}

/** Choose a file by its name, as the device's own picker hands it over. */
export function chooseFile(root: Element, name: string): void {
  const input = root.querySelector('input[type="file"]')
  if (input === null) throw new Error('no file input')
  fireEvent.change(input, { target: { files: [new File(['words'], name)] } })
}
