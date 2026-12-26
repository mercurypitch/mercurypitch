// Lazy drum humanizer — keep the feel engine and its measured grooves (21 KB)
// behind the Feel switch, which is off until someone turns it on.

import type { createDrumSessionHumanizer } from './drum-session-humanize'

interface HumanizerModule {
  createDrumSessionHumanizer: typeof createDrumSessionHumanizer
}

export interface LazyDrumHumanizer {
  /**
   * Fetches the engine, once. After a failure it can be asked again, though
   * Chrome before 156 then fails without a request until a reload.
   */
  load(): Promise<boolean>
  /** Null until the engine is here: hits then play as they are written. */
  create(
    ...options: Parameters<typeof createDrumSessionHumanizer>
  ): ReturnType<typeof createDrumSessionHumanizer> | null
}

export function createLazyDrumHumanizer(
  load: () => Promise<HumanizerModule> = () =>
    import('./drum-session-humanize'),
): LazyDrumHumanizer {
  let engine: HumanizerModule | null = null
  let pending: Promise<boolean> | null = null

  return {
    load() {
      pending ??= load().then(
        (module) => {
          engine = module
          return true
        },
        () => {
          pending = null
          return false
        },
      )
      return pending
    },
    create(...options) {
      return engine?.createDrumSessionHumanizer(...options) ?? null
    },
  }
}
