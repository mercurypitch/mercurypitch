import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { LyricsChange } from '@/lib/lyrics-change'
import type { LyricsSearchMatch } from '@/lib/lyrics-service'
import { aboutLyrics, ChangeLyricsSheet } from './ChangeLyricsSheet'
import { LyricsTrialBar } from './LyricsTrialBar'

afterEach(cleanup)

const MATCH: LyricsSearchMatch = {
  id: 7,
  artist: 'Odd Harbor',
  title: 'Lanterns',
  duration: 204,
  syncedLyrics: '[00:01.00]Lanterns on the water',
}

describe('what lyrics are beside the song', () => {
  it.each([
    [{ timed: true, duration: 200.9 }, 'Timed · same length'],
    [{ timed: true, duration: 204 }, 'Timed · 4 s longer'],
    [{ timed: false, duration: 188 }, 'Not timed · 12 s shorter'],
    [{ timed: true, duration: 272 }, 'Timed · 1:12 longer'],
    [{ timed: true }, 'Timed'],
  ])('%o is "%s"', (lyrics, said) => {
    expect(aboutLyrics(lyrics, 200)).toBe(said)
  })

  it('says no length beside a song whose own is not known yet', () => {
    expect(aboutLyrics({ timed: true, duration: 200 }, 0)).toBe('Timed')
  })
})

function mount(opts: {
  handsOver?: boolean
  matches?: LyricsSearchMatch[]
  inUse?: number
}) {
  const [end, setEnd] =
    createSignal<ReturnType<LyricsChange['searchEnd']>>(null)
  const close = vi.fn()
  const change: LyricsChange = {
    has: () => true,
    search: vi.fn(),
    searchEnd: end,
    inUse: () => opts.inUse ?? null,
    tried: () => null,
    tryMatch: vi.fn(() => Promise.resolve(opts.handsOver !== false)),
    tryOwn: vi.fn(),
    keep: vi.fn(() => Promise.resolve(true)),
    drop: vi.fn(),
    hasEarlier: () => false,
    bringBack: vi.fn(),
  }
  render(() => (
    <ChangeLyricsSheet
      isOpen
      close={close}
      change={change}
      songSec={200}
      matches={opts.matches ?? []}
      closest={null}
      query="Lanterns"
      onQuery={() => {}}
      onSearch={() => {}}
      searching={false}
    />
  ))
  return { change, close, setEnd }
}

describe('the sheet', () => {
  it('tries a result and goes out of the way', async () => {
    const { change, close } = mount({ matches: [MATCH] })
    expect(screen.getByText('Timed · 4 s longer')).toBeTruthy()

    fireEvent.click(screen.getByText('Lanterns'))

    await vi.waitFor(() => expect(close).toHaveBeenCalledOnce())
    expect(change.drop).not.toHaveBeenCalled()
    expect(change.tryMatch).toHaveBeenCalledWith(MATCH)
  })

  it('names the result whose lyrics the song has, and a tap there changes nothing', async () => {
    const other = { ...MATCH, id: 8, title: 'Lanterns (Live)' }
    const { change, close } = mount({ matches: [other, MATCH], inUse: 7 })
    const rows = screen.getAllByRole('button', { name: /Odd Harbor/ })
    expect(rows.map((row) => row.getAttribute('aria-current'))).toEqual([
      null,
      'true',
    ])
    expect(rows[1].textContent).toContain('In use · Timed · 4 s longer')
    expect(rows[0].textContent).not.toContain('In use')

    fireEvent.click(rows[1])

    await vi.waitFor(() => expect(close).toHaveBeenCalledOnce())
    expect(change.tryMatch).not.toHaveBeenCalled()
  })

  it('has a button that closes it', () => {
    const { change, close } = mount({ matches: [MATCH] })
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(close).toHaveBeenCalledOnce()
    expect(change.tryMatch).not.toHaveBeenCalled()
    expect(change.drop).toHaveBeenCalledOnce()
  })

  it('stays with its results when LRCLIB did not hand them over', async () => {
    const { change, close } = mount({ matches: [MATCH], handsOver: false })
    fireEvent.click(screen.getByText('Lanterns'))
    await vi.waitFor(() => expect(change.tryMatch).toHaveBeenCalled())
    await Promise.resolve()
    expect(close).not.toHaveBeenCalled()
  })

  it('says what to do when nothing was found, and when nobody answered', () => {
    const { setEnd } = mount({})
    setEnd('nothing')
    expect(screen.getByRole('status').textContent).toBe(
      'Nothing found. Try the title alone, or choose a file.',
    )
    setEnd('unreachable')
    expect(screen.getByRole('status').textContent).toBe(
      'LRCLIB could not be reached. Check the connection, or choose a file.',
    )
  })

  it.each([
    ['times.lrc', '[ar:Odd Harbor]\n[00:01.00]\n[00:04.00]\n'],
    ['blank.txt', ' \n\n'],
  ])('asks for another file when %s has no words', async (name, text) => {
    const { change, close } = mount({})
    const input = document.querySelector<HTMLInputElement>('input[type=file]')!
    fireEvent.change(input, { target: { files: [new File([text], name)] } })
    expect((await screen.findByRole('alert')).textContent).toBe(
      'There are no words in that file. Choose another.',
    )
    expect(change.tryOwn).not.toHaveBeenCalled()
    expect(close).not.toHaveBeenCalled()
  })

  it('tries a file of words', async () => {
    const { change, close } = mount({})
    const input = document.querySelector<HTMLInputElement>('input[type=file]')!
    fireEvent.change(input, {
      target: { files: [new File(['Lanterns on the water'], 'mine.txt')] },
    })
    await vi.waitFor(() => expect(close).toHaveBeenCalled())
    expect(change.tryOwn).toHaveBeenCalledWith({
      text: 'Lanterns on the water',
      format: 'txt',
      filename: 'mine.txt',
    })
  })
})

describe('the bar over lyrics being tried', () => {
  it('names them as the header does, and says what each button puts on the stage', () => {
    const onOld = vi.fn()
    const onKeep = vi.fn(() => Promise.resolve())
    render(() => (
      <LyricsTrialBar
        ref={() => {}}
        class=""
        tried={{
          artist: 'Odd Harbor',
          title: 'Lanterns',
          timed: true,
          duration: 204,
        }}
        songSec={200}
        onOld={onOld}
        onKeep={onKeep}
      />
    ))
    expect(screen.getByRole('status').textContent).toBe(
      'Lanterns · Odd HarborTimed · 4 s longer',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Old lyrics' }))
    expect(onOld).toHaveBeenCalledOnce()
    expect(onKeep).not.toHaveBeenCalled()
  })

  it('has nothing more to choose while the lyrics are being stored', async () => {
    const onOld = vi.fn()
    let stored = (): void => {}
    const onKeep = vi.fn(() => new Promise<void>((done) => (stored = done)))
    render(() => (
      <LyricsTrialBar
        ref={() => {}}
        class=""
        tried={{ artist: '', title: 'lanterns', timed: true }}
        songSec={200}
        onOld={onOld}
        onKeep={onKeep}
      />
    ))
    const keep = screen.getByRole('button', { name: 'Keep these' })
    const old = screen.getByRole('button', { name: 'Old lyrics' })
    fireEvent.click(keep)
    fireEvent.click(keep)
    fireEvent.click(old)
    expect(keep.getAttribute('aria-busy')).toBe('true')
    expect(onKeep).toHaveBeenCalledOnce()
    expect(onOld).not.toHaveBeenCalled()

    // Not stored after all: the bar is still here, and so are both ways.
    stored()
    await vi.waitFor(() => expect(keep.getAttribute('aria-busy')).toBe('false'))
    fireEvent.click(old)
    expect(onOld).toHaveBeenCalledOnce()
  })
})
