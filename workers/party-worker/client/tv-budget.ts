// ============================================================
// Adaptive TV Song Cache Budget — probes device RAM/heap/UA
// so low-RAM smart TVs stay safe (64 MiB) while desktop/tablet
// TVs hold larger playlists (up to 224 MiB) without eviction churn.
// ============================================================

const MIB = 1024 * 1024

export const MIN_TV_CACHE_BYTES = 64 * MIB
export const DEFAULT_TV_CACHE_BYTES = 96 * MIB
export const MAX_TV_CACHE_BYTES = 256 * MIB

export interface TvMemoryProbe {
  deviceMemoryGb?: number
  jsHeapSizeLimit?: number
  userAgent?: string
}

const CONSERVATIVE_TV_UA = /Tizen|Web0S|WebOS|SMART-TV|NetCast|Viera|BRAVIA/i

function defaultProbe(): TvMemoryProbe {
  const nav =
    typeof navigator === 'undefined'
      ? undefined
      : (navigator as Navigator & { deviceMemory?: number })
  const perf =
    typeof performance === 'undefined'
      ? undefined
      : (performance as Performance & {
          memory?: { jsHeapSizeLimit?: number }
        })
  return {
    deviceMemoryGb:
      nav !== undefined && typeof nav.deviceMemory === 'number'
        ? nav.deviceMemory
        : undefined,
    jsHeapSizeLimit:
      perf?.memory !== undefined &&
      typeof perf.memory.jsHeapSizeLimit === 'number'
        ? perf.memory.jsHeapSizeLimit
        : undefined,
    userAgent: nav?.userAgent,
  }
}

export function computeTvCacheBudget(probe?: TvMemoryProbe): number {
  const info = probe ?? defaultProbe()
  const ua = info.userAgent ?? ''
  if (CONSERVATIVE_TV_UA.test(ua)) {
    return MIN_TV_CACHE_BYTES
  }
  const heap = info.jsHeapSizeLimit
  const mem = info.deviceMemoryGb

  let budget = DEFAULT_TV_CACHE_BYTES
  if (
    (mem !== undefined && mem <= 2) ||
    (heap !== undefined && heap <= 512 * MIB)
  ) {
    budget = MIN_TV_CACHE_BYTES
  } else if (
    (mem !== undefined && mem >= 8) ||
    (heap !== undefined && heap >= 3500 * MIB)
  ) {
    budget = 224 * MIB
  } else if (
    (mem !== undefined && mem >= 4) ||
    (heap !== undefined && heap >= 1500 * MIB)
  ) {
    budget = 128 * MIB
  }
  return Math.max(MIN_TV_CACHE_BYTES, Math.min(MAX_TV_CACHE_BYTES, budget))
}

/** Optional async storage quota probe for `?debug=1` diagnostics. */
export function probeTvStorageNote(onNote: (line: string) => void): void {
  const storage =
    typeof navigator === 'undefined' ? undefined : navigator.storage
  if (storage === undefined || typeof storage.estimate !== 'function') return
  storage
    .estimate()
    .then((est) => {
      if (typeof est.quota !== 'number' || est.quota <= 0) return
      const freeMb = Math.round(Math.max(0, est.quota - (est.usage ?? 0)) / MIB)
      onNote(`tv storage available: ~${freeMb} MB`)
    })
    .catch(() => undefined)
}
