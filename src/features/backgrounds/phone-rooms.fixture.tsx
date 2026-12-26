// ============================================================
// The phone's room pictures, in the picker, for its copy tests
// ============================================================
//
// The Sing room, the Ear Lab, Karaoke, Piano and Guitar each show their
// included pictures in the one picker, embedded in a sheet or a panel of
// their own. It is mounted here the way they mount it, over the real catalog
// of a native build: the test sets `IS_NATIVE_BUILD`. The tests of its
// English and of its words in the pseudo-language both read it from here.

import { fireEvent, render } from '@solidjs/testing-library'
import { createRoot } from 'solid-js'
import type { PremiumBackgroundCatalogStore } from '@/lib/backgrounds/background-catalog-store'
import { createBackgroundSurfaceController } from '@/lib/backgrounds/background-surface'
import { saidIn } from '@/tests/helpers/said-in'
import { PremiumBackgroundPicker } from './PremiumBackgroundPicker'

/** The rooms of a phone that have pictures to choose from. */
export const PHONE_SURFACES = [
  'karaoke',
  'ear',
  'sing',
  'piano',
  'guitar',
] as const
export type PhoneSurface = (typeof PHONE_SURFACES)[number]

/** A catalog from a server nobody asked. */
const NO_SERVER: PremiumBackgroundCatalogStore = {
  state: () => ({
    assets: [],
    unlockedIds: [],
    authenticated: false,
    activeSupporter: false,
    accessExpiresAt: null,
    loading: false,
    ready: true,
    lastCheckedAt: 1,
    error: null,
    revision: 1,
  }),
  retain: () => () => undefined,
  refresh: async () => Promise.resolve(),
  invalidate: () => undefined,
  assetById: () => null,
  dispose: () => undefined,
}

export interface OpenPicker {
  element: HTMLElement
  said: () => string[]
  /** Press the picture at `index`. */
  choose: (index: number) => void
}

/** The picker of a room, open, with what a press on a picture does. */
export function openPictures(
  surface: PhoneSurface,
  onSelect?: () => Promise<boolean>,
): OpenPicker {
  const controller = createRoot(() =>
    createBackgroundSurfaceController(surface, {
      catalogStore: NO_SERVER,
      storage: null,
    }),
  )
  const element = render(() => (
    <PremiumBackgroundPicker
      controller={controller}
      embedded
      onSelect={onSelect}
    />
  )).container
  return {
    element,
    // A picture with an empty `alt` says nothing.
    said: () => saidIn(element).filter((line) => line !== 'picture: '),
    choose: (index) => {
      const cards = element.querySelectorAll('button[aria-pressed]')
      fireEvent.click(cards[index]!)
    },
  }
}
