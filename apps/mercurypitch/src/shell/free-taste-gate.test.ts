// The free taste at a room card's tap (free-taste-gate.ts): the room while
// runs are left, the Cloud offer in its place once they are used, the room
// for a singer the server knows has the subscription, "You're subscribed"
// for one only the store knows of yet, and the Warm-up always, its taste
// being held on its own path. Each step counted for the room.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PremiumExerciseId } from '@/lib/domain/exercise-contracts'
import { EXERCISE_ECHO_STARS, EXERCISE_LEAP_CLIFFS, EXERCISE_WARM_UP_PATH, } from '@/lib/domain/exercise-contracts'
import { FREE_RUNS } from '@/lib/free-taste'
import type * as FreeTasteStore from '@/stores/free-taste-store'
import { noteTasteRun, resetFreeTasteForTests, tasteAllows, tasteRunsUsed, } from '@/stores/free-taste-store'
import { offerWarmUp, openRoomFromCard, resetFreeTasteGateForTests, } from './free-taste-gate'

const offer = vi.hoisted(() => ({
  facts: { songs: { subscribed: false }, storeHolds: false },
  askBeforeOffering: vi.fn(),
  openCloudOffer: vi.fn(),
  openRoomOffer: vi.fn(),
  trackEvent: vi.fn(),
}))

/** The gate: on, as in the store build, until a case turns Cloud off. */
const build = vi.hoisted(() => ({ gate: true }))

/** The taste store's answer for a room, when a case sets one for it. */
const taste = vi.hoisted(() => ({ allows: null as boolean | null }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  PREMIUM_EXERCISES: true,
  get PREMIUM_GATE() {
    return build.gate
  },
}))

vi.mock('@/stores/free-taste-store', async (importOriginal) => {
  const store = await importOriginal<typeof FreeTasteStore>()
  return {
    ...store,
    tasteAllows: (id: PremiumExerciseId) =>
      taste.allows ?? store.tasteAllows(id),
  }
})

vi.mock('@/features/karaoke-room/cloud-offer-store', () => ({
  askBeforeOffering: offer.askBeforeOffering,
  openCloudOffer: offer.openCloudOffer,
  openRoomOffer: offer.openRoomOffer,
}))

vi.mock('@/features/karaoke-room/karaoke-songs', () => ({
  karaokeSongs: () => ({ subscribed: false }),
  songsOnTheWay: () => false,
}))

vi.mock('@/lib/analytics', () => ({ trackEvent: offer.trackEvent }))

beforeEach(() => {
  localStorage.clear()
  resetFreeTasteForTests()
  resetFreeTasteGateForTests()
  offer.facts = { songs: { subscribed: false }, storeHolds: false }
  offer.askBeforeOffering.mockImplementation(async () => offer.facts)
})

afterEach(() => {
  vi.clearAllMocks()
  build.gate = true
  taste.allows = null
  resetFreeTasteForTests()
})

function tracked(): string[] {
  return offer.trackEvent.mock.calls.map(([name]) => name as string)
}

describe('a room card tapped', () => {
  it('opens the room while its free runs last', () => {
    const open = vi.fn()
    openRoomFromCard(EXERCISE_LEAP_CLIFFS, open)
    expect(open).toHaveBeenCalledWith(EXERCISE_LEAP_CLIFFS)
    expect(tracked()).toEqual(['room_tap_leap', 'room_open_leap'])
    expect(offer.askBeforeOffering).not.toHaveBeenCalled()
  })

  it('opens the offer in its place once they are used', async () => {
    noteTasteRun(EXERCISE_ECHO_STARS)
    const open = vi.fn()
    openRoomFromCard(EXERCISE_ECHO_STARS, open)
    await vi.waitFor(() => expect(offer.openRoomOffer).toHaveBeenCalled())
    expect(offer.openRoomOffer).toHaveBeenCalledWith(EXERCISE_ECHO_STARS)
    expect(open).not.toHaveBeenCalled()
    expect(tracked()).toEqual(['room_tap_echo'])
  })

  it('opens the room for a singer the server knows has the subscription', async () => {
    noteTasteRun(EXERCISE_ECHO_STARS)
    offer.facts = { songs: { subscribed: true }, storeHolds: false }
    const open = vi.fn()
    openRoomFromCard(EXERCISE_ECHO_STARS, open)
    await vi.waitFor(() => expect(open).toHaveBeenCalled())
    expect(offer.openRoomOffer).not.toHaveBeenCalled()
    expect(tracked()).toEqual(['room_tap_echo', 'room_open_echo'])
  })

  it('says "You\'re subscribed" when only the store knows of it yet', async () => {
    noteTasteRun(EXERCISE_ECHO_STARS)
    offer.facts = { songs: { subscribed: false }, storeHolds: true }
    openRoomFromCard(EXERCISE_ECHO_STARS, vi.fn())
    await vi.waitFor(() =>
      expect(offer.openCloudOffer).toHaveBeenCalledWith('room', 'subscribed'),
    )
    expect(offer.openRoomOffer).not.toHaveBeenCalled()
  })

  it('opens the offer when the asks fail', async () => {
    noteTasteRun(EXERCISE_ECHO_STARS)
    offer.askBeforeOffering.mockImplementation(async () => {
      throw new Error('offline')
    })
    openRoomFromCard(EXERCISE_ECHO_STARS, vi.fn())
    await vi.waitFor(() =>
      expect(offer.openRoomOffer).toHaveBeenCalledWith(EXERCISE_ECHO_STARS),
    )
  })

  it('always opens the Warm-up: its path holds its own taste', () => {
    noteTasteRun(EXERCISE_WARM_UP_PATH)
    const open = vi.fn()
    openRoomFromCard(EXERCISE_WARM_UP_PATH, open)
    expect(open).toHaveBeenCalledWith(EXERCISE_WARM_UP_PATH)
  })

  it('opens each of the nine rooms with Cloud off on the constant alone, whatever the taste says, and offers nothing', () => {
    // A native build without Cloud has no gate (PREMIUM_GATE follows
    // KARAOKE_IMPORT off): every card opens its room, and nothing asks the
    // server or the store. The card decides that on the constant, before
    // it asks the taste: that is what lets the build fold the offer and
    // its asks away (assert-bundle.mjs CLOUD OFF holds the bundle to it).
    // The taste store answers yes by itself with the gate off, so here it
    // is made to say no: a card that leaned on it would open the offer.
    build.gate = false
    taste.allows = false
    const rooms = Object.keys(FREE_RUNS) as PremiumExerciseId[]
    expect(rooms).toHaveLength(9)
    for (const id of rooms) {
      const open = vi.fn()
      openRoomFromCard(id, open)
      expect(open, id).toHaveBeenCalledWith(id)
    }
    expect(offer.askBeforeOffering).not.toHaveBeenCalled()
    expect(offer.openRoomOffer).not.toHaveBeenCalled()
    expect(offer.openCloudOffer).not.toHaveBeenCalled()
  })

  it('counts no run and holds no room back with Cloud off, as the taste store answers it', () => {
    // The store's own answer with the gate off (free-taste-store.ts):
    // runs are not counted, so every room is allowed however often it ran.
    build.gate = false
    const rooms = Object.keys(FREE_RUNS) as PremiumExerciseId[]
    for (const id of rooms) {
      for (let i = 0; i < FREE_RUNS[id]; i += 1) noteTasteRun(id)
      expect(tasteRunsUsed(id), id).toBe(0)
      expect(tasteAllows(id), id).toBe(true)
    }
  })

  it("offers nothing from the Warm-up's padlocked button with Cloud off", async () => {
    build.gate = false
    offerWarmUp()
    await Promise.resolve()
    expect(offer.askBeforeOffering).not.toHaveBeenCalled()
    expect(offer.openRoomOffer).not.toHaveBeenCalled()
  })

  it('opens the offer for the Warm-up from its padlocked button', async () => {
    noteTasteRun(EXERCISE_WARM_UP_PATH)
    offerWarmUp()
    await vi.waitFor(() =>
      expect(offer.openRoomOffer).toHaveBeenCalledWith(EXERCISE_WARM_UP_PATH),
    )
  })
})
