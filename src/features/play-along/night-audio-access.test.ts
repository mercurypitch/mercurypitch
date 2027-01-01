// A song whose call-off got lost is paid for: no room asks for credits again.
import { expect, it, vi } from 'vitest'
import { loadNightAudioFacts } from './night-audio-access'

const left = vi.hoisted(() => ({ job: null as string | null, mute: false }))
vi.mock('@/lib/uvr-paid-song', () => ({
  songLeftByCancel: async ([song]: { sessionId: string }[]) => {
    if (left.mute) throw new Error('no answer')
    return Promise.resolve(
      left.job === null ? null : { sessionId: song!.sessionId, job: left.job },
    )
  },
}))
vi.mock('@/lib/file-hash', () => ({
  computeFileHash: async () => Promise.resolve('a hash'),
}))
vi.mock('@/lib/audio-duration', () => ({
  audioDurationSecs: async () => Promise.resolve(200),
}))
vi.mock('@/db/services/uvr-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  findSessionByFileHash: async () =>
    Promise.resolve({
      sessionId: 'song',
      status: 'cancelled',
      processingMode: 'server',
      apiSessionId: 'job',
    }),
}))

it.each([
  ['our server still has it', 'job', true, false],
  ['it was really called off', null, false, false],
  ['our server gives no answer', 'job', false, true],
])('knows of a cancelled song when %s', async (_why, job, paid, mute) => {
  Object.assign(left, { job, mute })
  const facts = await loadNightAudioFacts(
    { source: new File(['made up'], 'song.mp3'), target: 'guitar' } as never,
    new AbortController().signal,
  )
  expect(facts.paid).toBe(paid)
})
