// ============================================================
// Why a song did not cross, between two devices that speak differently
// ============================================================
//
// One device finds the reason and the other draws it, maybe in another
// language and maybe from an older or a newer app. So this holds what a
// frame may rely on: the codes, which keep their names; the English that
// goes beside each; what a device makes of a code it does not know, of
// values that are not what the code brings, and of a sentence alone. The
// frames themselves are held in sync-two-devices.test.ts.

import { describe, expect, it, vi } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { pseudoLocalize } from '@/lib/i18n/pseudo'
import { withLocale } from '@/lib/i18n/testing'
import { encodeStemToAac, StemEncodeAbortedError, StemEncodeUnsupportedError, } from '@/lib/portable/portable-audio'
import { PortablePartCorruptError } from '@/lib/portable/portable-bundle'
import { SYNC_REASON_ENGLISH } from '@/lib/sync/sync-reason.messages'
import { SYNC_REASONS } from '@/lib/sync/sync-reasons.fixture'
import { failureFrom, failureOnWire, saidOfTheOther, syncFailure, syncFailureLine, SyncReasonError, syncTitle, } from '@/lib/sync/sync-words'
import { holdsPlain } from '@/tests/helpers/plain-letters'

// An encoder that runs to its end and hands back nothing.
vi.mock('mediabunny', () => ({
  canEncodeAudio: () => Promise.resolve(true),
  AudioBufferSource: class {
    add = (): Promise<void> => Promise.resolve()
  },
  BufferTarget: class {
    buffer = null
  },
  Mp4OutputFormat: class {
    fileExtension = '.mp4'
  },
  Output: class {
    target: unknown
    constructor(options: { target: unknown }) {
      this.target = options.target
    }
    addAudioTrack = (): void => undefined
    start = (): Promise<void> => Promise.resolve()
    finalize = (): Promise<void> => Promise.resolve()
  },
}))

const MB = 1024 * 1024

const TV = { label: 'TV', kind: 'tv' }
const ROOM = { free: 1.5 * MB, needs: 9.2 * MB }

/** What is left of a frame's fields on the other side of the wire. */
const crossed = (failure: ReturnType<typeof syncFailure>): object =>
  JSON.parse(JSON.stringify(failureOnWire(failure))) as object

/** What stands in for a line without its value, and is nobody's code. */
const STAND_INS = [
  'noRoomThereRoughlyUnnamed',
  'noRoomThereUnnamed',
  'noRoomForPartUnsized',
  'partNotSavedUnsaid',
]

describe('the codes two devices share', () => {
  it('are these, and keep their names', () => {
    const codes = new Set(SYNC_REASONS.map((reason) => reason.code))
    expect([...codes, ...STAND_INS].sort()).toEqual(
      Object.keys(SYNC_REASON_ENGLISH).sort(),
    )
  })

  it.each(SYNC_REASONS.map((reason) => [reason.code, reason] as const))(
    '%s crosses with its values, and each side says it whole',
    (_code, reason) => {
      const failure = syncFailure(reason)
      const arrived = failureFrom(crossed(failure), 'transferUnfinished')

      expect(arrived).toEqual(failure)
      expect(arrived.message).toMatch(/^[^{}]+\.$/u)
      expect(arrived.message).not.toContain('undefined')
      expect(syncFailureLine(arrived)).toBe(failure.message)
      const elsewhere = withLocale('en-XA', () => syncFailureLine(arrived))
      expect(holdsPlain(elsewhere, ['Disk error', 'MB', 'B']), elsewhere).toBe(
        false,
      )
    },
  )

  it('say a different thing each, in another language too', () => {
    const lines = withLocale('en-XA', () =>
      SYNC_REASONS.map((reason) => syncFailureLine(syncFailure(reason))),
    )
    expect(new Set(lines).size).toBe(SYNC_REASONS.length)
  })
})

describe('a device in another language', () => {
  /** What it draws of a frame, and what a device in English draws. */
  const drawn = (frame: object): { english: string; other: string } => {
    const failure = failureFrom(frame, 'notAccepted')
    return {
      english: syncFailureLine(failure),
      other: withLocale('en-XA', () => syncFailureLine(failure)),
    }
  }
  const general = pseudoLocalize('The other device would not accept the song.')

  it('writes the sizes, the part and the other device in its own words', () => {
    const { other } = drawn({
      message: 'TV has about 1.5 MB free and this song needs 9.2 MB.',
      why: { code: 'noRoomThere', device: TV, ...ROOM },
    })
    expect(other).toBe(
      pseudoLocalize(
        '{device} has about {free} free and this song needs {needs}.',
      )
        .replace('{device}', pseudoLocalize('TV'))
        .replace('{free}', '1٫5\u00a0MB')
        .replace('{needs}', '9٫2\u00a0MB'),
    )
  })

  it('sends its sentence in English, the sizes as well', () => {
    const why = { code: 'noRoomThere', device: TV, ...ROOM } as const
    const message = 'TV has about 1.5 MB free and this song needs 9.2 MB.'
    const failure = syncFailure(why)
    const [sent, turned] = withLocale('en-XA', () => [
      failureOnWire(syncFailure(why)),
      // One found before the app's language changed, which keeps its code.
      failureOnWire(failure),
    ])
    expect(sent).toEqual({ message, why })
    expect(turned).toEqual({ message, why })
  })

  it.each([
    ['a sentence alone, from an older app', undefined],
    ['a code from a newer app', { code: 'tooManySongs', most: 200 }],
    ['a line of ours that is nobody’s code', { code: 'noRoomThereUnnamed' }],
    ['a name every object has', { code: 'toString' }],
    ['another one', { code: '__proto__' }],
    ['a code that is no text', { code: 7 }],
    ['no code', {}],
    ['nothing', null],
    ['a bare word', 'left'],
    ['a size that is missing', { code: 'noRoomHere', free: 1, quota: 2 }],
    [
      'a size that is text',
      { code: 'noRoomHere', free: '1.5 MB', quota: 2, needs: 3 },
    ],
    ['a size below nothing', { code: 'noRoomThere', free: -1, needs: 3 }],
    [
      'a device that is only a name',
      { code: 'noRoomThereRoughly', device: 'TV', ...ROOM },
    ],
    [
      'a device with no name',
      { code: 'noRoomThere', device: { kind: 'tv' }, ...ROOM },
    ],
    ['a part of a later song', { code: 'noRoomForPart', part: 'stem:drums' }],
    [
      'a part that has no room to run out of',
      { code: 'partNotSaved', part: 'prep' },
    ],
    ['a part every object has', { code: 'partNotIntact', part: 'valueOf' }],
    [
      'a detail that is no text',
      { code: 'partNotSaved', part: 'stem:vocal', detail: { name: 'x' } },
    ],
  ])('says a general line of its own for %s', (_name, why) => {
    const message = 'It broke over here.'
    expect(drawn({ message, why })).toEqual({
      english: message,
      other: general,
    })
  })

  it('says the general line for a frame that says nothing at all', () => {
    expect(drawn({})).toEqual({
      english: 'The other device would not accept the song.',
      other: general,
    })
    expect(drawn({ message: 404 })).toEqual(drawn({}))
  })

  it('follows a change of language, and says nothing where nothing failed', () => {
    const failure = syncFailure('left')
    setAppLocale('en-XA')
    expect(syncFailureLine(failure)).toBe(
      pseudoLocalize('The other device left.'),
    )
    expect(syncFailureLine({})).toBe('')
    setAppLocale('en')
    expect(syncFailureLine(failure)).toBe('The other device left.')
    expect(syncFailureLine({})).toBe('')
  })
})

describe('what the other device found out, said here', () => {
  it.each([
    [
      'its room, by its name',
      { code: 'noRoomHere', free: 50, quota: 16 * MB, needs: 100 },
      TV,
      'TV has about 50 B free and this song needs 100 B.',
    ],
    [
      'its room, where it gave no name',
      { code: 'noRoomHere', free: 50, quota: 16 * MB, needs: 100 },
      undefined,
      'That device has about 50 B free and this song needs 100 B.',
    ],
    [
      'that it filled up, without the numbers that said it would fit',
      { code: 'noRoomForPart', part: 'stem:vocal', quota: 9 * MB, used: MB },
      TV,
      'The other device ran out of room for this song. Free some space over there and try again.',
    ],
  ] as const)('%s', (_name, reason, device, english) => {
    const said = saidOfTheOther(syncFailure(reason), device)
    expect(syncFailureLine(said)).toBe(english)
    const elsewhere = withLocale('en-XA', () => syncFailureLine(said))
    expect(holdsPlain(elsewhere, ['B']), elsewhere).toBe(false)
  })

  it('never calls the other one "this device"', () => {
    // These two are the sending device's own, and no other tells it them.
    const own = ['notOnDevice', 'songGone']
    const wrong = SYNC_REASONS.filter(({ code }) => !own.includes(code))
      .map((reason) => saidOfTheOther(syncFailure(reason), TV).message)
      .filter((line) => /this device/iu.test(line))
    expect(wrong).toEqual([])
  })

  it('leaves alone what is true of both, and what came without a code', () => {
    const broken = syncFailure({ code: 'partNotIntact', part: 'prep' })
    expect(saidOfTheOther(broken, TV)).toBe(broken)
    const sentence = failureFrom({ message: 'Disk error' }, 'importUnfinished')
    expect(saidOfTheOther(sentence, TV)).toBe(sentence)
  })
})

describe('an error on its way to the other device', () => {
  it.each([
    [new StemEncodeUnsupportedError(), 'cannotEncode'],
    [new StemEncodeAbortedError(), 'packingStopped'],
    [new PortablePartCorruptError('stem:vocal'), 'partNotIntact'],
    [new PortablePartCorruptError('stem:instrumental'), 'partNotIntact'],
    [new PortablePartCorruptError('prep'), 'partNotIntact'],
    [new SyncReasonError('noAudio'), 'noAudio'],
  ])('%s goes with its code, in the same words', (error, code) => {
    const failure = failureFrom(error, 'notPacked')
    expect([failure.message, failure.why.code]).toEqual([error.message, code])
    expect(failureOnWire(failure)).toEqual(failure)
  })

  it('goes with its code, in the same words, where the encoder gave nothing', async () => {
    vi.stubGlobal(
      'OfflineAudioContext',
      class {
        decodeAudioData = (): Promise<object> =>
          Promise.resolve({ length: 0, sampleRate: 48000, numberOfChannels: 1 })
      },
    )
    const error = await encodeStemToAac(new ArrayBuffer(64)).then(
      () => undefined,
      (thrown: Error) => thrown,
    )
    vi.unstubAllGlobals()

    expect([error?.message, failureFrom(error, 'notPacked')]).toEqual([
      SYNC_REASON_ENGLISH.nothingEncoded,
      syncFailure('nothingEncoded'),
    ])
  })

  it('goes as it is where it is the browser’s own', () => {
    const failure = failureFrom(new Error('Quota exceeded.'), 'notPacked')
    expect(failureOnWire(failure)).toEqual({ message: 'Quota exceeded.' })
    // Here it is said in general words all the same.
    expect(withLocale('en-XA', () => syncFailureLine(failure))).toBe(
      pseudoLocalize('The song could not be packed.'),
    )
  })

  it('says the general line where it has no words', () => {
    expect(failureFrom('no words', 'notPacked')).toEqual(
      syncFailure('notPacked'),
    )
    expect(failureFrom(undefined, 'notPacked')).toEqual(
      syncFailure('notPacked'),
    )
  })
})

describe('the title of a song without one', () => {
  it('is read back into the reader’s language, and any other stays', () => {
    // The second came from a device of its own with no name, and is saved so.
    const songs = ['Untitled song', 'Unknown', 'Ghosts.mp3']
    const shown = (): string[] => songs.map((title) => syncTitle({ title }))
    expect(shown()).toEqual(songs)
    expect(withLocale('en-XA', shown)).toEqual([
      pseudoLocalize('Untitled song'),
      pseudoLocalize('Unknown'),
      'Ghosts.mp3',
    ])
  })
})
