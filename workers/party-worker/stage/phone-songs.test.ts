import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PhoneSongsModule, SendingEvents } from '../client/phone-songs-api'
import { AND_VOICE, FULL, GO_ON, GOT_IT, HOLD } from '../client/song-link'
import { BACKING, PREP, songFile, VOCAL } from './testing/made-up-song'

const library = vi.hoisted(() => ({ read: vi.fn() }))
vi.mock('./phone-library', async (original) => ({
  ...(await original<Record<string, unknown>>()),
  readLibrarySong: library.read,
}))

/** The phone's end of a link that is open at once. */
class FakeLink {
  static last: FakeLink
  iceGatheringState = 'complete'
  connectionState = 'connected'
  localDescription = { sdp: 'offer' }
  closed = false
  readonly channel = {
    readyState: 'open',
    bufferedAmount: 0,
    sent: [] as (string | number)[],
    onopen: (): void => undefined,
    onmessage: (_event: { data: unknown }): void => undefined,
    onclose: (): void => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    send(data: string | ArrayBuffer | Uint8Array) {
      this.sent.push(typeof data === 'string' ? data : data.byteLength)
    },
  }
  constructor() {
    FakeLink.last = this
  }
  addEventListener(): void {}
  removeEventListener(): void {}
  createDataChannel = () => this.channel
  createOffer = async () => ({})
  setLocalDescription = async () => undefined
  close(): void {
    this.closed = true
    this.channel.readyState = 'closed'
  }
}

let songs: PhoneSongsModule
const heard = {
  onSignal: vi.fn(),
  onProgress: vi.fn(),
  onDone: vi.fn(),
  onFailed: vi.fn(),
  onFull: vi.fn(),
  onVoice: vi.fn(),
} satisfies SendingEvents

async function sending(parts = [VOCAL, BACKING, PREP]) {
  const opened = await songs.open(new File([songFile(parts)], 'one.mpsong'))
  if (!opened.ok) throw new Error(opened.problem)
  return sendingOf(opened.song.id)
}

async function sendingOf(id: string) {
  songs.send(id, heard, null)
  const link = FakeLink.last
  link.channel.onopen()
  const header = JSON.parse(String(link.channel.sent[0])) as object
  await vi.waitFor(() => expect(link.channel.sent.length).toBeGreaterThan(1))
  const say = (data: string) => link.channel.onmessage({ data })
  return { link, header, say, sent: link.channel.sent }
}

beforeEach(async () => {
  vi.clearAllMocks()
  vi.stubGlobal('window', globalThis)
  vi.stubGlobal('RTCPeerConnection', FakeLink)
  await import('./phone-songs')
  songs = window.PartyPhoneSongs!
})
afterEach(() => {
  vi.unstubAllGlobals()
})

describe('a song a phone sends', () => {
  it('goes without the original singer to a TV page that doesn’t know of one', async () => {
    const { link, header, say, sent } = await sending()
    expect(header).toMatchObject({ audioBytes: 500, voice: true })
    const count = sent.length
    say(GOT_IT)
    expect(heard.onDone).toHaveBeenCalledTimes(1)
    expect(link.closed).toBe(true)
    expect(sent).toHaveLength(count)
    expect(heard.onVoice).not.toHaveBeenCalled()
  })

  it('is done before the original singer follows, who waits for other songs', async () => {
    const { link, say, sent } = await sending()
    const count = sent.length
    say(AND_VOICE)
    say(HOLD)
    expect(heard.onDone).toHaveBeenCalledTimes(1)
    // First this, so that the phone never seems to have nothing to send.
    expect(heard.onVoice).toHaveBeenCalledBefore(heard.onDone)
    await vi.waitFor(() => expect(sent).toHaveLength(count + 1))
    expect(JSON.parse(String(sent[count]))).toEqual({
      voiceBytes: 300,
      mime: 'audio/mp4',
    })
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(sent).toHaveLength(count + 1)
    say(GO_ON)
    await vi.waitFor(() => expect(sent[count + 1]).toBe(300))
    expect(link.closed).toBe(false)
    expect(heard.onVoice.mock.calls).toEqual([[true]])
    say(GOT_IT)
    expect(link.closed).toBe(true)
    expect(heard.onVoice.mock.calls).toEqual([[true], [false]])
    expect(heard.onDone).toHaveBeenCalledTimes(1)
  })

  it('is no trouble when the link breaks while the original singer is on the way', async () => {
    const { link, say } = await sending()
    say(AND_VOICE)
    say(HOLD)
    link.channel.onclose()
    expect(link.closed).toBe(true)
    expect(heard.onFailed).not.toHaveBeenCalled()
    expect(heard.onVoice.mock.calls).toEqual([[true], [false]])
  })

  it('is forgotten with its party, and so is one still being read', async () => {
    await sending()
    expect(songs.songIds()).toHaveLength(1)
    songs.forget()
    expect(songs.songIds()).toEqual([])

    let read = (_file: unknown): void => undefined
    library.read.mockReturnValueOnce(
      new Promise((resolve) => {
        read = resolve
      }),
    )
    const late = songs.take('late', () => undefined)
    songs.forget()
    read({
      id: 'late',
      title: 'Late',
      stage: {},
      audio: new ArrayBuffer(8),
      mime: 'audio/mp4',
      voice: null,
    })
    expect((await late).ok).toBe(false)
    expect(songs.songIds()).toEqual([])
  })

  it('packs no further for a TV that has hung up', async () => {
    const voice = vi.fn(
      (_signal: { aborted: boolean }) => new Promise<never>(() => undefined),
    )
    library.read.mockResolvedValueOnce({
      id: 'skipped',
      title: 'Skipped',
      stage: {},
      audio: new ArrayBuffer(8),
      mime: 'audio/mp4',
      voice,
    })
    await songs.take('skipped', () => undefined)
    const { link, say } = await sendingOf('skipped')
    say(AND_VOICE)
    await vi.waitFor(() => expect(voice).toHaveBeenCalledTimes(1))
    const [signal] = voice.mock.calls[0]
    expect(signal.aborted).toBe(false)
    link.channel.onclose()
    expect(signal.aborted).toBe(true)
    expect(heard.onFailed).not.toHaveBeenCalled()
  })

  it('names no original singer where the file has none', async () => {
    const { header, say } = await sending([BACKING, PREP])
    expect(header).not.toHaveProperty('voice')
    say(FULL)
    expect(heard.onFull).toHaveBeenCalledTimes(1)
  })
})
