// ============================================================
// The phone stage's More: speed and the A/B loop, wired to the mixer
// ============================================================
//
// KaraokeMoreSheet.test.tsx proves the sheet keeps the rules when it is
// handed a binding. This mounts the mixer whole at phone width, the only
// place the sheet appears, and checks the binding StemMixer hands it: the
// points land where the song is, B on A is refused with the mixer's own
// reason, the switch waits for a loop, the bar draws it, and the speed
// chosen is the speed the mixer plays at. So with the switch for the studio's
// word times: it changes the timing the song plays by, and stays as it was
// left.

import { fireEvent, render, screen, waitFor, within, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

window.matchMedia = ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia

vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isNarrow: () => true,
  isPhoneStage: () => true,
  isMobile: () => true,
}))

// The silent <audio> that unlocks playback on iOS is a browser concern, and
// jsdom cannot play it.
vi.mock('@/lib/audio-unlock', () => ({
  installAudioUnlock: () => () => undefined,
  unlockAudio: () => undefined,
}))

import { StemMixer } from '@/components/StemMixer'
import { loadLyricsFromDb, saveLyricsToDb, } from '@/db/services/lyrics-db-service'
import { genProgressKey } from '@/features/stem-mixer/lrc-gen-progress'
import type { LyricsVersion } from '@/lib/lyrics-versions'
import { resetNotifications } from '@/stores/notifications-store'

beforeEach(() => {
  resetNotifications()
  localStorage.clear()
  Element.prototype.scrollTo = vi.fn()
  Element.prototype.scrollIntoView = vi.fn()
  ;(
    AudioContext.prototype as unknown as Record<string, unknown>
  ).decodeAudioData = async () =>
    ({
      duration: 30,
      length: 512,
      numberOfChannels: 2,
      sampleRate: 44100,
      getChannelData: () => new Float32Array(512),
    }) as unknown as AudioBuffer
  vi.stubGlobal('fetch', async () => ({
    ok: true,
    status: 200,
    body: null,
    headers: new Headers(),
    arrayBuffer: async () => new ArrayBuffer(64),
  }))
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

/** The mixer at phone width, its song loaded. */
async function mountPhone(sessionId = 'phone-more'): Promise<HTMLElement> {
  render(() => (
    <StemMixer
      stems={{ vocal: 'blob:vocal', instrumental: 'blob:instrumental' }}
      sessionId={sessionId}
      songTitle="Consent"
    />
  ))
  const stage = await screen.findByTestId('karaoke-mobile-stage')
  await waitFor(() => {
    expect(stage.textContent).toContain('0:30')
  })
  return stage
}

const sheet = () => within(screen.getByTestId('karaoke-more-sheet'))
const openMore = (stage: HTMLElement): void => {
  fireEvent.click(within(stage).getByRole('button', { name: 'More' }))
}
const closeMore = (): void => {
  fireEvent.keyDown(screen.getByRole('dialog', { name: 'More' }), {
    key: 'Escape',
  })
}

describe('the phone stage, More', () => {
  it('refuses B on A with the reason in the sheet, and waits for a loop before it can loop', async () => {
    const stage = await mountPhone()
    openMore(stage)

    fireEvent.click(sheet().getByRole('button', { name: 'Set A' }))
    fireEvent.click(sheet().getByRole('button', { name: 'Set B' }))
    const refused = {
      status: sheet().getByTestId('karaoke-more-loop-status').textContent,
      a: sheet().getByTestId('karaoke-more-point-a').textContent,
      b: sheet().getByTestId('karaoke-more-point-b').textContent,
      switchOff: sheet()
        .getByRole('switch', { name: 'Loop A to B' })
        .hasAttribute('disabled'),
    }

    expect(refused).toEqual({
      status: 'The loop end (B) has to be at least 0.1 s after its start (A).',
      a: '0:00.0',
      b: 'Not set',
      switchOff: true,
    })
  })

  it('sets B where the song is, loops, and draws the loop on the bar', async () => {
    const stage = await mountPhone()
    openMore(stage)
    fireEvent.click(sheet().getByRole('button', { name: 'Set A' }))
    closeMore()

    // Ten seconds on, by the bar's own keys.
    fireEvent.keyDown(
      within(stage).getByRole('slider', { name: 'Playback position' }),
      { key: 'PageUp' },
    )
    openMore(stage)
    fireEvent.click(sheet().getByRole('button', { name: 'Set B' }))
    const loopSwitch = sheet().getByRole('switch', { name: 'Loop A to B' })

    expect({
      b: sheet().getByTestId('karaoke-more-point-b').textContent,
      looping: loopSwitch.getAttribute('aria-checked'),
      switchOff: loopSwitch.hasAttribute('disabled'),
      bar: [
        within(stage).getByTestId('scrubber-loop-a').style.left,
        within(stage).getByTestId('scrubber-loop-b').style.left,
      ],
    }).toEqual({
      b: '0:10.0',
      looping: 'true',
      switchOff: false,
      bar: ['0%', `${(10 / 30) * 100}%`],
    })
  })

  it('plays at the speed chosen', async () => {
    const stage = await mountPhone()
    openMore(stage)

    fireEvent.click(sheet().getByRole('radio', { name: '0.75x' }))
    closeMore()
    openMore(stage)

    expect(
      sheet()
        .getAllByRole('radio')
        .filter((radio) => radio.getAttribute('aria-checked') === 'true')
        .map((radio) => radio.textContent?.trim()),
    ).toEqual(['0.75x'])
  })
})

describe('the switch for word times, in More', () => {
  const NAME = 'Words follow the vocals'
  const OLD = '[00:04.00] De bo\n[00:12.00] Mi tra'
  const NEW = [
    '[00:03.00] De [00:03.50] bo',
    '[00:09.00] Mi [00:09.50] tra',
  ].join('\n')
  const original: LyricsVersion = { kind: 'imported', text: OLD, createdAt: 1 }

  const studio: LyricsVersion = { kind: 'word-times', text: NEW, createdAt: 2 }

  /** A song whose lyrics have `versions`, the last of them on. */
  async function songWith(
    versions: LyricsVersion[],
    { sessionId = `phone-words-${versions.length}`, ...more } = {} as {
      sessionId?: string
      blocks?: unknown[]
      blockInstances?: Record<string, number[][]>
    },
  ): Promise<HTMLElement> {
    const on = versions[versions.length - 1]
    await saveLyricsToDb(sessionId, {
      ...more,
      text: on.text,
      format: 'lrc',
      filename: 'song.lrc',
      versions,
      activeVersionKind: on.kind,
    })
    const stage = await mountPhone(sessionId)
    await waitFor(() => secondLine(stage))
    return stage
  }

  /** The second line on the stage: one piece until it is sung, then words. */
  const secondLine = (stage: HTMLElement): HTMLElement => {
    const line = [...stage.querySelectorAll('p')].find(
      (p) => p.textContent?.replace(/\s+/g, ' ').trim() === 'Mi tra',
    )
    if (line === undefined) throw new Error('the second line is not there')
    return line
  }

  /** Taps the second line: the song goes to where the timing has it. */
  async function tapTakesItTo(stage: HTMLElement, sec: number): Promise<void> {
    fireEvent.click(secondLine(stage))
    const bar = within(stage).getByRole('slider', { name: 'Playback position' })
    await waitFor(() => {
      expect(Number(bar.getAttribute('aria-valuenow'))).toBe(sec)
    })
  }

  it('goes back to the timing the song had, and stays as it was left', async () => {
    const stage = await songWith([original, studio])
    await tapTakesItTo(stage, 9)

    openMore(stage)
    const words = sheet().getByRole('switch', { name: NAME })
    expect(words.getAttribute('aria-checked')).toBe('true')
    fireEvent.click(words)
    expect(words.getAttribute('aria-checked')).toBe('false')
    closeMore()

    await tapTakesItTo(stage, 12)
    await waitFor(async () => {
      expect(await loadLyricsFromDb('phone-words-2')).toMatchObject({
        text: OLD,
        activeVersionKind: 'imported',
      })
    })

    openMore(stage)
    fireEvent.click(sheet().getByRole('switch', { name: NAME }))
    closeMore()
    await tapTakesItTo(stage, 9)
  })

  it('is not there for a song without them', async () => {
    const stage = await songWith([original])
    openMore(stage)
    expect(sheet().queryByRole('switch', { name: NAME })).toBeNull()
  })

  it('is not there for lyrics with repeats marked on them', async () => {
    const stage = await songWith([original, studio], {
      sessionId: 'phone-words-repeats',
      blocks: [{ id: 'a', label: 'A', lineIndices: [1], repeatCount: 2 }],
      blockInstances: { a: [[1]] },
    })
    openMore(stage)
    expect(sheet().queryByRole('switch', { name: NAME })).toBeNull()
  })

  it('is not there while a tap-along waits to be finished', async () => {
    const sessionId = 'phone-words-tapping'
    localStorage.setItem(genProgressKey(sessionId), '{"lineTimes":[1]}')
    const stage = await songWith([original, studio], { sessionId })
    openMore(stage)
    expect(sheet().queryByRole('switch', { name: NAME })).toBeNull()
  })
})
