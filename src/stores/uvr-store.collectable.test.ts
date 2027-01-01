// ============================================================
// Which songs are paid for and can still be collected from our server
// ============================================================

import { expect, it, vi } from 'vitest'
import { InMemoryAdapter } from '@/tests/utils/in-memory-db'
import { clearUvrSessionApiId, collectableJob, getUvrSession, setErrorUvrSession, setInterruptedUvrSession, setUvrSessionApiId, startUvrSession, } from './uvr-store'

const adapter = new InMemoryAdapter()
vi.mock('@/db', () => ({ getDb: async () => adapter }))

function song(mode: 'server' | 'local'): string {
  const id = startUvrSession('song.mp3', 5, 'audio/mpeg', 'separate', mode)
  setUvrSessionApiId(id, `rp_gpu_${id}`)
  return id
}
const job = (id: string) => collectableJob(getUvrSession(id))

it('is one that failed or was interrupted, and still has its job', () => {
  const id = song('server')
  setErrorUvrSession(id, 'Storage is full. Free up space and try again.')
  expect(job(id)).toBe(`rp_gpu_${id}`)
  setInterruptedUvrSession(id)
  expect(job(id)).toBe(`rp_gpu_${id}`)
})

it('is none that still runs, has lost its job, or was split here', () => {
  const running = song('server')
  const gone = song('server')
  const here = song('local')
  for (const id of [gone, here]) setErrorUvrSession(id, 'It failed.')
  clearUvrSessionApiId(gone)
  for (const id of [running, gone, here]) expect(job(id)).toBeNull()
  expect(collectableJob(undefined)).toBeNull()
})
