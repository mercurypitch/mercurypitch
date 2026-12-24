// ── Portable audio ───────────────────────────────────────────────────
// Turns a stored WAV stem into something small enough to send or to keep
// on a phone.
//
// Separation output lands as PCM WAV, which is 100-400 MB for a song --
// fine sitting in IndexedDB on a desktop, impossible to hand to a peer and
// wasteful to hold twenty of on a phone. AAC is roughly a megabyte a
// minute per stem whatever the source was, which is the difference between
// a library that fits and one that does not.
//
// Compression costs nothing musically here, which is worth being explicit
// about because it looks like a tradeoff: pitch detection runs on each
// singer's live microphone, never on the stem. The stem is a playback
// reference, and where the vocal line is already extracted to notes the
// audio does not enter scoring at all.
//
// Lives here rather than in lib/jam because a jam room was simply the
// first thing that needed it. Sending one song to a peer and syncing a
// library to your own phone want the same encoder.
//
// See docs/plans/device-sync.md and docs/plans/jam-song-p2p-transfer.md.

// Type-only, so it is erased at build and brings no runtime dependency with
// it -- the whole point of the loader below.
import type * as Mediabunny from 'mediabunny'
import { wavSampleRate } from '@/lib/wav-meta'

// mediabunny is ~169 KB, and only exporting a song ever reaches it. A static
// import put it on the first-paint graph for every visitor: `jam-store`
// imports `StemEncodeAbortedError` from this module, and a value import drags
// the whole module's dependencies along with it, so a landing page that never
// encodes anything still paid for the encoder. Loaded on demand instead --
// the same way the sibling `@mediabunny/aac-encoder` below has always been.
let mediabunnyModule: Promise<typeof Mediabunny> | null = null

function loadMediabunny(): Promise<typeof Mediabunny> {
  mediabunnyModule ??= import('mediabunny')
  return mediabunnyModule
}

/**
 * How good a portable copy is, and what it costs.
 *
 * Both are past transparent for a backing track; the difference between
 * them is about 3.5 MB a song, which matters when there are twenty of
 * them and not at all when there is one.
 */
export const PORTABLE_TIERS = {
  'portable-128': 128_000,
  'portable-192': 192_000,
} as const

export type PortableTier = keyof typeof PORTABLE_TIERS

/**
 * What a copy is made at unless somebody says otherwise.
 *
 * 192 for a library: it is kept, sung along to, and played on a TV where
 * the speakers are better than a phone's. A jam room asks for 128
 * explicitly -- there the stem is a reference heard once, and arriving
 * sooner beats arriving better.
 */
export const DEFAULT_PORTABLE_TIER: PortableTier = 'portable-192'

/** The bitrate everything is sized around, kept for callers that ask. */
export const STEM_BITRATE = PORTABLE_TIERS['portable-128']

/** AAC is happiest at these; anything else gets resampled on decode. */
const AAC_RATES = [48000, 44100, 32000, 24000, 22050, 16000]
const DEFAULT_RATE = 48000

/**
 * Whether AAC can be encoded here, loading the wasm fallback if it cannot
 * be done natively.
 *
 * WebCodecs AAC encoding is missing in Firefox on every platform, and in
 * every browser on desktop Linux -- an OS-level codec licensing matter, not
 * something a library argues with. `@mediabunny/aac-encoder` exists for
 * exactly that gap, and is imported dynamically so its weight only lands on
 * the machines that need it.
 *
 * Memoised because the answer cannot change within a session and the
 * fallback must never be registered twice.
 */
let encoderReady: Promise<boolean> | null = null

export function resetStemEncoderProbe(): void {
  encoderReady = null
}

export async function ensureAacEncoder(): Promise<boolean> {
  encoderReady ??= (async () => {
    try {
      const { canEncodeAudio } = await loadMediabunny()
      if (await canEncodeAudio('aac', { sampleRate: DEFAULT_RATE })) return true
      const { registerAacEncoder } = await import('@mediabunny/aac-encoder')
      registerAacEncoder()
      return await canEncodeAudio('aac', { sampleRate: DEFAULT_RATE })
    } catch {
      // A browser too old for either path. The song stays local and says
      // so, which is the behaviour today anyway.
      return false
    }
  })()
  return encoderReady
}

/** The rate to decode at: the source's own, when AAC can carry it. */
export function encodeRateFor(sourceRate: number | undefined): number {
  return sourceRate !== undefined && AAC_RATES.includes(sourceRate)
    ? sourceRate
    : DEFAULT_RATE
}

export interface EncodeProgress {
  /** 0-1, by decoded audio duration. */
  ratio: number
}

/**
 * How much of the bar decoding is allowed to claim.
 *
 * `decodeAudioData` has no progress of its own and a separation stem is
 * hundreds of megabytes of PCM, so this stretch is genuinely slow and
 * genuinely unmeasurable. It gets an estimate rather than a bar that sits
 * at nothing -- see `creepTo`.
 */
const DECODE_SHARE = 0.2

/** Audio per encode call: small enough to move the bar, big enough to be cheap. */
const ENCODE_SLICE_SEC = 5

/**
 * An estimate that eases toward a ceiling it never reaches.
 *
 * Honest in the way that matters: it never claims to have finished, and it
 * keeps moving, so a long decode reads as working rather than as hung. The
 * real number takes over the moment there is one.
 */
function creepTo(cap: number, report: (ratio: number) => void): () => void {
  let at = 0
  const id = setInterval(() => {
    at += (cap - at) * 0.08
    report(at)
  }, 150)
  return () => clearInterval(id)
}

/** One slice of a decoded buffer, as its own AudioBuffer. */
function sliceBuffer(
  source: AudioBuffer,
  from: number,
  to: number,
): AudioBuffer {
  const slice = new AudioBuffer({
    length: to - from,
    numberOfChannels: source.numberOfChannels,
    sampleRate: source.sampleRate,
  })
  for (let ch = 0; ch < source.numberOfChannels; ch++) {
    slice.copyToChannel(source.getChannelData(ch).subarray(from, to), ch)
  }
  return slice
}

// The errors of a song that will not pack carry a `why`, the code a device
// sends to another one that speaks another language (lib/sync/sync-words.ts).
// Their English is written out here as well, so that the jam room and the
// other places that share a song need nothing of the sync's to throw them.

export class StemEncodeUnsupportedError extends Error {
  readonly why = { code: 'cannotEncode' } as const
  constructor() {
    super('This browser cannot encode audio, so the song cannot be shared.')
    this.name = 'StemEncodeUnsupportedError'
  }
}

/**
 * The host pressed Stop.
 *
 * Its own error rather than a returned null, so every caller between here
 * and the button is forced to decide what a cancellation means -- and none
 * of them can mistake it for a failure worth reporting.
 */
export class StemEncodeAbortedError extends Error {
  readonly why = { code: 'packingStopped' } as const
  constructor() {
    super('Packing was stopped.')
    this.name = 'StemEncodeAbortedError'
  }
}

/** A flag the caller can flip; the same shape the transfer already takes. */
export interface EncodeAbort {
  aborted: boolean
}

/**
 * Encode one WAV stem to AAC-in-MP4.
 *
 * Decoded through an OfflineAudioContext at the source's own sample rate,
 * so a 44.1k stem is not silently resampled to 48k on the way past. Then
 * fed to mediabunny in slices, each await respecting encoder backpressure
 * -- which keeps a phone from holding the whole compressed output in
 * flight, and is what gives the caller a progress number to show.
 *
 * The slice loop is also where Stop takes effect. `decodeAudioData` is one
 * uninterruptible call, so a cancellation arriving during the decode waits
 * for it -- but everything after is checked per slice, which for a
 * four-minute stem is a bail within a fraction of a second instead of at
 * the end of the whole job.
 */
export interface EncodeStemOptions {
  /** Quality to encode at. Defaults to DEFAULT_PORTABLE_TIER. */
  tier?: PortableTier
  onProgress?: (p: EncodeProgress) => void
  signal?: EncodeAbort
}

export interface EncodeDecodedOptions extends EncodeStemOptions {
  /** The part to pack, as the frame it starts at and the one it ends before,
   * for sound with an effect's delay at the start. All of it by default. */
  frames?: readonly [number, number]
}

export async function encodeStemToAac(
  wav: ArrayBuffer,
  opts: EncodeStemOptions = {},
): Promise<Uint8Array> {
  const { tier = DEFAULT_PORTABLE_TIER, onProgress, signal } = opts
  if (!(await ensureAacEncoder())) throw new StemEncodeUnsupportedError()
  // Read through a call rather than touching the field directly. The flag
  // is flipped from outside while this function is awaiting, which is
  // exactly the thing narrowing assumes cannot happen -- check it inline
  // and the second read is "unreachable" and the third is a type error.
  const stopped = (): boolean => signal?.aborted === true
  if (stopped()) throw new StemEncodeAbortedError()

  const rate = encodeRateFor(wavSampleRate(wav.slice(0, 4096)))
  // Decoding says nothing about its own progress, so the bar is estimated
  // until there is a real number to show.
  const stopCreep = creepTo(DECODE_SHARE, (r) => onProgress?.({ ratio: r }))
  let decoded: AudioBuffer
  try {
    // A 1-frame context is only a decoder host; nothing is rendered through
    // it, so its length does not matter.
    decoded = await new OfflineAudioContext(1, 1, rate).decodeAudioData(
      // decodeAudioData detaches its input, and the caller may still want
      // the original bytes (the WAV is the master copy).
      wav.slice(0),
    )
  } finally {
    stopCreep()
  }
  onProgress?.({ ratio: DECODE_SHARE })
  return encodeDecoded(decoded, {
    tier,
    signal,
    onProgress: ({ ratio }) =>
      onProgress?.({ ratio: DECODE_SHARE + (1 - DECODE_SHARE) * ratio }),
  })
}

/** The second half of `encodeStemToAac`, for sound that is decoded already. */
export async function encodeDecoded(
  decoded: AudioBuffer,
  opts: EncodeDecodedOptions = {},
): Promise<Uint8Array> {
  const {
    tier = DEFAULT_PORTABLE_TIER,
    onProgress,
    signal,
    frames: [first, end] = [0, decoded.length],
  } = opts
  if (!(await ensureAacEncoder())) throw new StemEncodeUnsupportedError()
  const stopped = (): boolean => signal?.aborted === true
  // The first place a Stop pressed during the decode can be honoured --
  // before an encoder is even started, so nothing needs tearing down.
  if (stopped()) throw new StemEncodeAbortedError()

  const { AudioBufferSource, BufferTarget, Mp4OutputFormat, Output } =
    await loadMediabunny()
  const output = new Output({
    format: new Mp4OutputFormat(),
    target: new BufferTarget(),
  })
  const source = new AudioBufferSource({
    codec: 'aac',
    bitrate: PORTABLE_TIERS[tier],
  })
  output.addAudioTrack(source)
  await output.start()

  // Fed in slices rather than in one go. Handing over the whole buffer was
  // one await that took as long as the encode: the bar showed 0, then 100,
  // for each stem in turn, which is a progress bar that reports only that
  // something happened. Successive buffers are concatenated by mediabunny
  // -- each one starts where the last ended -- so the output is identical.
  const step = Math.max(1, Math.floor(ENCODE_SLICE_SEC * decoded.sampleRate))
  for (let from = first; from < end; from += step) {
    if (stopped()) {
      // Hand the encoder back rather than leaving it running behind a
      // thrown error: an abandoned Output holds a hardware encoder open,
      // and the next attempt to pack this song has to share the device
      // with a job nobody is waiting for.
      await output.cancel()
      throw new StemEncodeAbortedError()
    }
    const to = Math.min(end, from + step)
    await source.add(sliceBuffer(decoded, from, to))
    onProgress?.({ ratio: (to - first) / (end - first) })
  }
  onProgress?.({ ratio: 1 })
  await output.finalize()

  const buffer = output.target.buffer
  if (buffer === null) {
    throw Object.assign(new Error('Encoding produced no output.'), {
      why: { code: 'nothingEncoded' } as const,
    })
  }
  return new Uint8Array(buffer)
}
