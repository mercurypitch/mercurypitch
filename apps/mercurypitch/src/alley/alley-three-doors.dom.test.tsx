// ============================================================
// The alley in a build without the Piano and Guitar rooms
// ============================================================
//
// PIANO_GUITAR (store-contents.mjs) turned off. The picture still paints
// their openings, so they are scenery, as the drum kit is: no door, no card,
// and a tap on one means nothing. Every other tap means what it meant.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as NativeBuild from '@/lib/native-build'
import type { RenderedShell } from '../shell/render-for-test'
import type { DoorSpec, Point, Quad } from './alley-plate'

/** The alley as a build with the two rooms, or without them, has it. */
async function alleyOf(rooms: boolean) {
  vi.resetModules()
  vi.doMock('@/lib/native-build', async (importOriginal) => ({
    ...(await importOriginal<typeof NativeBuild>()),
    IS_NATIVE_BUILD: true,
    KARAOKE_IMPORT: true,
    PIANO_GUITAR: rooms,
  }))
  const [plate, geometry, copy] = await Promise.all([
    import('./alley-plate'),
    import('./alley-geometry'),
    import('./alley-copy'),
  ])
  return { plate, geometry, copy }
}

const SIZES = [
  ['upright', 393, 852],
  ['a bigger phone', 430, 932],
  ['on its side', 852, 393],
  ['a tablet on its side', 1366, 1024],
] as const

const keysOf = (doors: readonly DoorSpec[]): string[] =>
  doors.map((door) => door.key)

const middle = (quad: Quad): Point => [
  quad.reduce((sum, corner) => sum + corner[0], 0) / 4,
  quad.reduce((sum, corner) => sum + corner[1], 0) / 4,
]

let view: RenderedShell | null = null

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  )
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      matches: false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    })),
  )
})

afterEach(() => {
  view?.unmount()
  view = null
  vi.unstubAllGlobals()
  vi.doUnmock('@/lib/native-build')
  document.body.innerHTML = ''
})

describe('the alley without Piano and Guitar', () => {
  it('has three doors in both pictures', async () => {
    const { plate } = await alleyOf(false)

    expect(keysOf(plate.DOORS)).toEqual(['ear', 'karaoke', 'sing'])
    for (const [, w, h] of SIZES) {
      expect(keysOf(plate.alleyScene(w, h).doors)).toEqual([
        'ear',
        'karaoke',
        'sing',
      ])
    }
  })

  it.each(SIZES)(
    'keeps their painted openings as scenery beside the kit, %s',
    async (_, w, h) => {
      const on = (await alleyOf(true)).plate.alleyScene(w, h)
      const off = (await alleyOf(false)).plate.alleyScene(w, h)
      const painted = ['piano', 'guitar'].map(
        (key) => on.doors.find((door) => door.key === key)?.quad,
      )

      expect(on.scenery).toHaveLength(1)
      expect(off.scenery).toEqual([...on.scenery, ...painted])
    },
  )

  it.each(SIZES)('takes no tap on either opening, %s', async (_, w, h) => {
    const { plate, geometry } = await alleyOf(false)
    const scene = plate.alleyScene(w, h)
    const fit = geometry.alleyFit(scene.plate, scene.doors, w, h)
    const doors = geometry.layoutDoors(scene.plate, scene.doors, w, h)
    const scenery = geometry.layoutScenery(fit, scene.scenery)

    expect(scenery).toHaveLength(3)
    for (const opening of scenery) {
      expect(geometry.pickDoor(middle(opening.quad), doors, scenery)).toBeNull()
    }
    for (const door of doors) {
      expect(geometry.pickDoor(middle(door.quad), doors, scenery)?.key).toBe(
        door.key,
      )
    }
  })

  it('leaves the upright picture framed as it was, and the other doors where they stood', async () => {
    const at = async (rooms: boolean) => {
      const { plate, geometry } = await alleyOf(rooms)
      const scene = plate.alleyScene(393, 852)
      return geometry
        .layoutDoors(scene.plate, scene.doors, 393, 852)
        .filter((door) => ['ear', 'karaoke', 'sing'].includes(door.key))
        .map((door) => [door.key, door.quad])
    }

    expect(await at(false)).toEqual(await at(true))
  })

  it('names the three rooms that open, and only those', async () => {
    const { copy, plate } = await alleyOf(false)

    expect(copy.ALLEY_COPY.subline).toBe(
      'Open tonight: Sing, Karaoke and Ear Lab.',
    )
    for (const door of plate.DOORS) {
      expect(copy.ALLEY_COPY.subline).toContain(copy.DOOR_ROOM_LABEL[door.key])
    }
  })

  it('draws the three doors and says nothing of the other two', async () => {
    await alleyOf(false)
    const [{ RoomsAlley }, { renderShell }] = await Promise.all([
      import('./RoomsAlley'),
      import('../shell/render-for-test'),
    ])
    view = renderShell(() => <RoomsAlley />)
    const alley = view.container.querySelector('[data-testid="rooms-alley"]')
    const said = [
      alley?.textContent ?? '',
      ...[...(alley?.querySelectorAll('[aria-label]') ?? [])].map(
        (node) => node.getAttribute('aria-label') ?? '',
      ),
    ].join(' ')

    for (const part of ['.mp-alley__door', '.mp-alley__key']) {
      expect(
        [...(alley?.querySelectorAll<HTMLElement>(part) ?? [])].map(
          (door) => door.dataset.door,
        ),
        part,
      ).toEqual(['ear', 'karaoke', 'sing'])
    }
    expect(said).toContain('Ear Lab')
    expect(said).not.toMatch(/piano|guitar/iu)
  })
})
