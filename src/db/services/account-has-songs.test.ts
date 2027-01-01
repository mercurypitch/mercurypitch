// Whether an account has a song: a doubt must not read as "none yet".

import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  token: true,
  userId: 'user-1',
  findAll: vi.fn(),
}))
vi.mock('@/db', () => ({
  getDb: async () => ({ getRepository: () => ({ findAll: mocks.findAll }) }),
}))
vi.mock('@/db/services/auth-service', () => ({
  hasValidToken: () => mocks.token,
}))
vi.mock('@/db/services/user-service', () => ({
  getUserId: () => mocks.userId,
}))
vi.mock('@/lib/defaults', () => ({ API_BASE_URL: 'https://api.test' }))

import { accountHasSongs } from './song-manifest-service'

beforeEach(() => {
  mocks.token = true
  mocks.userId = 'user-1'
  mocks.findAll.mockReset()
})

describe('accountHasSongs', () => {
  it("reads the account's own list, and no more than one of it", async () => {
    mocks.findAll.mockResolvedValueOnce([{ id: 'm1' }])
    await expect(accountHasSongs()).resolves.toBe(true)
    expect(mocks.findAll).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: 'user-1' }, limit: 1 }),
    )
    mocks.findAll.mockResolvedValueOnce([])
    await expect(accountHasSongs()).resolves.toBe(false)
  })

  it('says it does not know when nobody answers, or nobody is signed in', async () => {
    mocks.findAll.mockRejectedValueOnce(new Error('offline'))
    await expect(accountHasSongs()).resolves.toBeNull()
    mocks.token = false
    await expect(accountHasSongs()).resolves.toBeNull()
    mocks.token = true
    mocks.userId = ''
    await expect(accountHasSongs()).resolves.toBeNull()
  })
})
