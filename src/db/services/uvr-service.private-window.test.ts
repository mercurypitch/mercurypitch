// ============================================================
// A song is kept where the browser stores no files (Safari's private window)
// ============================================================

import { beforeEach, expect, it, vi } from 'vitest'
import type { UvrStemBlob } from '@/db/entities'
import { InMemoryAdapter } from '@/tests/utils/in-memory-db'
import { getStemBlobStrict, saveStemBlobDurable } from './uvr-service'

const adapter = new InMemoryAdapter()
vi.mock('@/db', () => ({ getDb: async () => adapter }))

/** A browser that answers every Blob with `refusal`, or takes it. */
function browserSays(refusal: DOMException | null): void {
  const repo = adapter.getRepository<UvrStemBlob>('uvrStemBlobs')
  const create = repo.create.bind(repo)
  vi.spyOn(repo, 'create').mockImplementation(async (row) => {
    if (row.data instanceof Blob && refusal !== null) throw refusal
    return create(row)
  })
}

beforeEach(async () => {
  await adapter.destroy()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

const voice = new Blob(['the voice'], { type: 'audio/mpeg' })
const save = () => saveStemBlobDurable('song-1', 'vocal', voice, 'voice.mp3')
const stored = async () =>
  (await adapter.getRepository<UvrStemBlob>('uvrStemBlobs').findAll())[0]

it('keeps the bytes, and reads them back as the same song', async () => {
  browserSays(
    new DOMException('Error preparing Blob/File data', 'UnknownError'),
  )
  expect((await save()).ok).toBe(true)
  expect((await stored())?.data).not.toBeInstanceOf(Blob)

  const song = await getStemBlobStrict('song-1', 'vocal')
  expect(song?.type).toBe('audio/mpeg')
  expect(song?.size).toBe(voice.size)
})

it('stores the file itself wherever the browser takes one', async () => {
  browserSays(null)
  expect((await save()).ok).toBe(true)
  expect((await stored())?.data).toBeInstanceOf(Blob)
})

it('does not try the bytes on a full disk', async () => {
  browserSays(new DOMException('full', 'QuotaExceededError'))
  expect(await save()).toMatchObject({ ok: false, quotaExceeded: true })
  expect(await stored()).toBeUndefined()
})
