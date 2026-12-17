import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { TAB_EAR_LAB, TAB_GUITAR, TAB_KARAOKE, TAB_PIANO, TAB_SINGING, } from '@/features/tabs/constants'
import { alleyFit } from './alley-geometry'
import { ALLEY_PLATE, alleyScene, DOORS, DOORS_LANDSCAPE, doorSpec, plateSourceFor, } from './alley-plate'

const drawn = (
  w: number,
  h: number,
  frame?: { top: number; bottom: number; left?: number },
): number => alleyFit(ALLEY_PLATE, DOORS, w, h, frame).scale

describe('which plate file a screen gets', () => {
  it('keeps the 1x where it is not upscaled, and takes the 2x where it would be', () => {
    // 852 / 1536 x 3 = 1.664: just under the 1x file's 1.667.
    expect(plateSourceFor(drawn(393, 852), 3)).toBe(ALLEY_PLATE.src)
    // 932 / 1536 x 3 = 1.82.
    expect(plateSourceFor(drawn(430, 932), 3)).toBe(ALLEY_PLATE.hi)
    // A DPR 2 phone never needs it; a DPR 2 tablet does.
    expect(plateSourceFor(drawn(390, 844), 2)).toBe(ALLEY_PLATE.src)
    expect(plateSourceFor(drawn(1024, 1366), 2)).toBe(ALLEY_PLATE.hi)
  })

  it('reads the scale the plate is drawn at on its side, not the cover scale', () => {
    // 852 x 393 at DPR 3 beside its headline block: the band draws the plate
    // at about 0.36 CSS px per unit, 1.09 device px. The cover scale (0.83,
    // 2.5 device px) asked for the 2x.
    const scale = drawn(852, 393, { top: 8, bottom: 321, left: 300 })
    expect(scale * 3).toBeLessThan(1.2)
    expect(plateSourceFor(scale, 3)).toBe(ALLEY_PLATE.src)
  })
})

describe('the room an open door ends on', () => {
  // The open's last frame is the room's own picture drawn where the room's
  // [data-room-background] draws it (alley-entry.ts), and the door can only
  // know how from its spec. A room whose stylesheet drifted from it would
  // hand over with a jump, so the two are read side by side.
  const rule = (file: string, selector: string): string => {
    const css = readFileSync(
      new URL(`../../../../src/features/${file}`, import.meta.url),
      'utf8',
    ).replace(/\/\*[\s\S]*?\*\//gu, '')
    const found = new RegExp(
      `\\n${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`,
      'u',
    ).exec(css)
    if (found === null) throw new Error(`${file}: no ${selector} rule`)
    return found[1]
  }
  const scaleOf = (block: string): number => {
    const found = /transform:\s*scale\(([\d.]+)\)/u.exec(block)
    return found === null ? 1 : Number(found[1])
  }

  it.each([
    ['sing', 'sing-room/sing-room.module.css', '.cover'],
    ['ear', 'ear-lab/EarRoomShell.module.css', '.roomPlate'],
    ['karaoke', 'karaoke-room/karaoke-room.module.css', '.cover'],
  ] as const)(
    '%s: its room draws the picture as the door expects',
    (key, file, selector) => {
      const block = rule(file, selector)
      const spec = doorSpec(key).roomBackground
      expect(spec?.surface).toBe(key)
      expect(block).toMatch(/background-image:\s*var\(--mp-stage-image\)/u)
      expect(block).toMatch(/background-size:\s*cover/u)
      expect(block).toMatch(/background-position:\s*var\(--mp-stage-position/u)
      expect(spec?.scale).toBe(scaleOf(block))
    },
  )

  it('opens the Karaoke door onto the Karaoke tab (plan S8 §2)', () => {
    expect(doorSpec('karaoke').tab).toBe(TAB_KARAOKE)
    expect(doorSpec('karaoke').roomBackground).toEqual({
      surface: 'karaoke',
      scale: 1,
    })
  })

  it('keeps a room picture to the three rooms that draw one', () => {
    // Piano and Guitar open their tabs, which draw no room picture: there is
    // nothing for a door to grow into, so they go straight there, as More does.
    expect(
      DOORS.filter((door) => door.roomBackground !== null).map(
        (door) => door.key,
      ),
    ).toEqual(['ear', 'karaoke', 'sing'])
  })
})

describe('the doors a singer can open', () => {
  it('gives every door a tab of its own: no door is a placeholder', () => {
    expect(DOORS.map((door) => [door.key, door.tab])).toEqual([
      ['ear', TAB_EAR_LAB],
      ['piano', TAB_PIANO],
      ['karaoke', TAB_KARAOKE],
      ['sing', TAB_SINGING],
      ['guitar', TAB_GUITAR],
    ])
  })

  it('has no Drums door, upright or on its side', () => {
    const keys: string[] = DOORS.map((door) => door.key)
    expect(keys).not.toContain('drums')
    expect(DOORS_LANDSCAPE.map((door) => door.key)).toEqual(keys)
  })
})

describe('the painted drum kit', () => {
  // The kit is still in both pictures, between the Piano and Karaoke doors.
  // It is scenery: the plate names its opening only so a tap there can be
  // told from a tap on a door (alley-geometry.ts `pickDoor`).
  it.each([
    ['upright', 393, 852],
    ['on its side', 852, 393],
  ] as const)('is scenery between Piano and Karaoke, %s', (_, w, h) => {
    const scene = alleyScene(w, h)
    expect(scene.scenery).toHaveLength(1)
    const xs = scene.scenery[0].map((point) => point[0])
    const right = (key: string): number =>
      Math.max(
        ...(scene.doors.find((d) => d.key === key)?.quad ?? []).map(
          (p) => p[0],
        ),
      )
    const left = (key: string): number =>
      Math.min(
        ...(scene.doors.find((d) => d.key === key)?.quad ?? []).map(
          (p) => p[0],
        ),
      )
    expect(Math.min(...xs)).toBeGreaterThan(right('piano'))
    expect(Math.max(...xs)).toBeLessThan(left('karaoke'))
  })
})
