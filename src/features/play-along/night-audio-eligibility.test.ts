// Audio admission tests cover prerequisites, complete quotes, saved reuse and unavailable methods.
import { describe, expect, it } from 'vitest'
import { actAsIphone } from '@/tests/helpers/iphone-navigator'
import type { NightAudioFacts } from './night-audio-eligibility'
import { nightAudioEligibility } from './night-audio-eligibility'

const newSongFacts = (): NightAudioFacts => ({
  signedIn: true,
  balance: 10,
  prices: { roformer: 2, 'demucs-6s': 4 },
  duration: 180,
  bytes: 1024,
  existing: false,
  vocals: false,
  instrumental: false,
  band: false,
})

describe('night audio eligibility', () => {
  it('offers free local vocals without auth, pricing or a duration estimate', () => {
    expect(
      nightAudioEligibility(
        {
          ...newSongFacts(),
          signedIn: false,
          balance: null,
          prices: null,
          duration: null,
        },
        'local',
        'vocals',
      ),
    ).toMatchObject({ available: true, cost: 0 })
  })
  it('asks nobody on an iPhone to sign in for a file our servers refuse', () => {
    const large = {
      ...newSongFacts(),
      signedIn: false,
      bytes: 60 * 1024 * 1024,
    }
    const leave = actAsIphone()
    const refused = nightAudioEligibility(large, 'server', 'vocals')
    leave()
    expect(refused.recovery).toBeUndefined()
    expect(refused.message).toContain('up to 50 MB')
    expect(
      nightAudioEligibility(large, 'server', 'vocals').recovery,
      'on a computer, as before',
    ).toBe('account')
  })
  it('explains that local cannot isolate a full band', () => {
    expect(
      nightAudioEligibility(newSongFacts(), 'local', 'guitar'),
    ).toMatchObject({ available: false, recovery: 'cloud' })
  })
  it.each(['vocals', 'guitar', 'drums'] as const)(
    'requires an account before cloud %s processing',
    (target) => {
      expect(
        nightAudioEligibility(
          { ...newSongFacts(), signedIn: false },
          'server',
          target,
        ),
      ).toMatchObject({ available: false, recovery: 'account' })
    },
  )
  it('quotes both cloud stages before either can run', () => {
    expect(
      nightAudioEligibility(newSongFacts(), 'server', 'guitar'),
    ).toMatchObject({
      available: true,
      cost: 6,
      message:
        'Estimated 6 credits total for both stages · 10 available. Server confirms final cost.',
    })
    expect(
      nightAudioEligibility(
        { ...newSongFacts(), balance: 5 },
        'server',
        'guitar',
      ),
    ).toMatchObject({
      available: false,
      cost: 6,
      recovery: 'credits',
      message: 'This needs 6 credits; you have 5.',
    })
    expect(
      nightAudioEligibility(
        { ...newSongFacts(), balance: 2 },
        'server',
        'vocals',
      ),
    ).toMatchObject({ available: true, cost: 2 })
  })
  it('asks nothing for a song our servers have ready, and only the band stage for a band', () => {
    const paid = { ...newSongFacts(), paid: true, balance: 0 }
    expect(nightAudioEligibility(paid, 'server', 'vocals')).toMatchObject({
      available: true,
      cost: 0,
    })
    expect(
      nightAudioEligibility({ ...paid, balance: 10 }, 'server', 'guitar'),
    ).toMatchObject({ available: true, cost: 4 })
  })
  it('only charges the remaining band stage when the instrumental already exists', () => {
    expect(
      nightAudioEligibility(
        { ...newSongFacts(), existing: true, instrumental: true },
        'server',
        'guitar',
      ),
    ).toMatchObject({
      available: true,
      cost: 4,
      message:
        'Estimated 4 credits · 10 available. Server confirms final cost.',
    })
  })
  it.each([720, 721, 1080, 1081])(
    'includes the long-song multiplier for %s seconds',
    (duration) => {
      const cost = duration <= 720 ? 6 : duration <= 1080 ? 12 : 18
      expect(
        nightAudioEligibility(
          { ...newSongFacts(), duration, balance: 30 },
          'server',
          'drums',
        ).cost,
      ).toBe(cost)
    },
  )
  it.each<Partial<NightAudioFacts>>([
    { balance: null },
    { prices: null },
    { prices: { roformer: 2 } },
    { prices: { roformer: 2, 'demucs-6s': Number.NaN } },
    { duration: null },
    { duration: Number.NaN },
    { duration: Number.POSITIVE_INFINITY },
  ])('does not promise cloud work with unknown facts: %j', (patch) => {
    expect(
      nightAudioEligibility(
        { ...newSongFacts(), ...patch },
        'server',
        'guitar',
      ),
    ).toMatchObject({ available: false, recovery: 'retry' })
  })
  it.each([
    // Six parts, three and two of 16-bit stereo against a phone's 256 MB.
    ['guitar', 253, 254],
    ['drums', 507, 508],
    ['vocals', 760, 761],
  ] as const)(
    'takes nothing for %s parts that this browser could not open again',
    (target, opens, tooLong) => {
      const check = (duration: number, memoryLimit?: number) =>
        nightAudioEligibility(
          { ...newSongFacts(), balance: 30, duration, memoryLimit },
          'server',
          target,
        )
      const phone = 256 * 1024 * 1024

      expect(check(opens, phone).available).toBe(true)
      expect(check(tooLong, phone)).toEqual({
        available: false,
        recovery: undefined,
        message:
          "A private window can't open a song this long. Open this page in a normal window and add it there.",
      })
      // A browser that keeps files opens any length.
      expect(check(tooLong).available).toBe(true)
    },
  )
  it('enforces the cloud upload limit without blocking local processing', () => {
    const facts = { ...newSongFacts(), bytes: 51 * 1024 * 1024 }
    expect(nightAudioEligibility(facts, 'server', 'vocals').available).toBe(
      false,
    )
    expect(nightAudioEligibility(facts, 'local', 'vocals').available).toBe(true)
  })
  it.each(['local', 'server'] as const)(
    'reuses saved parts with %s selected even while signed out',
    (mode) => {
      const facts = {
        ...newSongFacts(),
        existing: true,
        vocals: true,
        instrumental: true,
        band: true,
        signedIn: false,
        balance: null,
        prices: null,
        duration: null,
      }
      expect(nightAudioEligibility(facts, mode, 'guitar')).toMatchObject({
        available: true,
        cost: 0,
      })
      expect(nightAudioEligibility(facts, mode, 'vocals')).toMatchObject({
        available: true,
        cost: 0,
      })
    },
  )
  it('does not treat missing durable stems as a ready song', () => {
    expect(
      nightAudioEligibility(
        { ...newSongFacts(), existing: true },
        'local',
        'vocals',
      ).available,
    ).toBe(false)
  })
})
