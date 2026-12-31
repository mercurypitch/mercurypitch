// ============================================================
// Shared links: open what one carries, and copy one for a melody
// ============================================================
//
// A link somebody sent holds a melody, an exercise or a routine, in the
// address itself or behind a short id. The router reads which kind it is
// (useHashRouter.ts) and calls the handler here. The page's tabs and its
// exercises are App's, so they come in as doors.
//
// The website's alone, and so are its messages: no address opens the app.

import type { UseHashRouterDeps } from '@/features/routing/useHashRouter'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { melodyTotalBeats } from '@/lib/scale-data'
import { copyShareUrl, decodeSharePayload, encodeMelodyForShare, fetchShortPayload, generateMelodyItemsFromCompact, } from '@/lib/share-codec'
import { keyName, scaleType, setKeyName, setScaleType, } from '@/stores/app-store'
import { melodyStore } from '@/stores/melody-store'
import { showNotification } from '@/stores/notifications-store'
import { bpm, setBpm } from '@/stores/transport-store'
import { SHARED_LINKS } from './shared-links.messages'

/** A routine as its link carries it. Its kinds are read on faith: App's. */
export interface SharedRoutine {
  id: string
  name: string
  description: string
  segments: { type: string; durationSec: number; config: object }[]
}

/** What a shared link opens. `then` runs once the page let go of its tab. */
export interface SharedLinkDoors {
  openCompose: (then: () => void) => void
  openExercises: (then: () => void) => void
  /** Opens the exercise and starts its round. */
  startExercise: (id: string) => void
  /** Starts the routine. True where it took the place of one under way. */
  startRoutine: (routine: SharedRoutine) => boolean
}

type SharedLinkHandlers = Pick<
  UseHashRouterDeps,
  | 'handleShareMelody'
  | 'handleShareExercise'
  | 'handleShareRoutine'
  | 'handleShareFallback'
  | 'handleShareShort'
>

const NO_LINKS: SharedLinkHandlers = {
  handleShareMelody: () => undefined,
  handleShareExercise: () => undefined,
  handleShareRoutine: () => undefined,
  handleShareFallback: () => undefined,
  handleShareShort: () => undefined,
}

/** The router's handlers for the links people share. */
export function createSharedLinks(doors: SharedLinkDoors): SharedLinkHandlers {
  if (IS_NATIVE_BUILD) return NO_LINKS

  const handleShareMelody = (payload: string): void => {
    const decoded = decodeSharePayload(payload)
    if (!decoded || decoded.t !== 'melody') return
    const data = decoded.d as unknown as Record<string, unknown>
    // The name a melody without one is kept under: it is saved with it.
    const name = typeof data.n === 'string' ? data.n : 'Shared Melody'
    const bpmVal = typeof data.b === 'number' ? data.b : 120
    const keyVal = typeof data.k === 'string' ? data.k : undefined
    const scaleVal = typeof data.s === 'string' ? data.s : undefined
    const items = Array.isArray(data.i)
      ? generateMelodyItemsFromCompact(
          data.i as Parameters<typeof generateMelodyItemsFromCompact>[0],
        )
      : []
    if (items.length === 0) {
      showNotification(SHARED_LINKS.melodyEmpty, 'warning')
      return
    }
    doors.openCompose(() => {
      // Land the shared notes in a melody actually CALLED that: setMelody
      // would have kept whatever name was open, so the notice and the header
      // disagreed about what had just been loaded.
      melodyStore.loadImportedMelody(items, name, { bpm: bpmVal })
      // Drum-kit share links restore the drum preset (legacy links carry no
      // dk field and default to melody).
      melodyStore.setMelodyKind(data.dk === 1 ? 'drums' : 'melody')
      if (bpmVal > 0) setBpm(bpmVal)
      if (keyVal != null && keyVal !== '') setKeyName(keyVal)
      if (scaleVal != null && scaleVal !== '') setScaleType(scaleVal)
      showNotification(SHARED_LINKS.melodyLoaded({ name }), 'info')
    })
  }

  const handleShareExercise = (payload: string): void => {
    const decoded = decodeSharePayload(payload)
    if (!decoded || decoded.t !== 'exercise') return
    const data = decoded.d as unknown as Record<string, unknown>
    const id = data.e
    if (typeof id !== 'string') {
      showNotification(SHARED_LINKS.exerciseInvalid, 'warning')
      return
    }
    doors.openExercises(() => {
      doors.startExercise(id)
      showNotification(
        SHARED_LINKS.exerciseLoaded({ name: decoded.n ?? id }),
        'info',
      )
    })
  }

  const handleShareRoutine = (payload: string): void => {
    const decoded = decodeSharePayload(payload)
    if (!decoded || decoded.t !== 'routine') return
    const data = decoded.d as unknown as Record<string, unknown>
    const segs = Array.isArray(data.seg) ? data.seg : []
    if (segs.length === 0) {
      showNotification(SHARED_LINKS.routineEmpty, 'warning')
      return
    }
    // As a melody's: kept with the routine.
    const name = typeof data.n === 'string' ? data.n : 'Shared Routine'
    const routine: SharedRoutine = {
      id: typeof data.id === 'string' ? data.id : '',
      name,
      description: typeof data.desc === 'string' ? data.desc : '',
      segments: segs.map((s: unknown) => {
        const seg = s as Record<string, unknown>
        return {
          type: typeof seg.k === 'string' ? seg.k : 'exercise',
          durationSec: typeof seg.d === 'number' ? seg.d : 60,
          config: typeof seg.c === 'object' && seg.c !== null ? seg.c : {},
        }
      }),
    }
    doors.openExercises(() => {
      if (doors.startRoutine(routine)) {
        showNotification(SHARED_LINKS.routineReplaced, 'warning')
      } else {
        showNotification(
          SHARED_LINKS.routineLoaded({ name: decoded.n ?? name }),
          'info',
        )
      }
    })
  }

  const handleShareFallback = (): void => {
    showNotification(SHARED_LINKS.outdated, 'warning')
  }

  const handleShareShort = (shortId: string): void => {
    void (async () => {
      const raw = await fetchShortPayload(shortId)
      if (raw == null || raw === '') {
        showNotification(SHARED_LINKS.expired, 'warning')
        return
      }
      const decoded = decodeSharePayload(raw)
      if (!decoded) {
        showNotification(SHARED_LINKS.broken, 'warning')
        return
      }
      if (decoded.t === 'melody') {
        handleShareMelody(raw)
      } else if (decoded.t === 'exercise') {
        handleShareExercise(raw)
      } else if (decoded.t === 'routine') {
        handleShareRoutine(raw)
      }
    })()
  }

  return {
    handleShareMelody,
    handleShareExercise,
    handleShareRoutine,
    handleShareFallback,
    handleShareShort,
  }
}

/** Compose's share button: the open melody, as a link on the clipboard. */
export function copyMelodyLink(): void {
  if (IS_NATIVE_BUILD) return
  const items = melodyStore.items()
  if (items.length === 0) {
    showNotification(SHARED_LINKS.nothingToShare, 'warning')
    return
  }
  const encoded = encodeMelodyForShare(
    items,
    bpm(),
    keyName(),
    scaleType(),
    melodyTotalBeats(items),
    melodyStore.currentMelody()?.name,
    melodyStore.getCurrentKind(),
  )
  void copyShareUrl(encoded).then((ok) => {
    if (ok) showNotification(SHARED_LINKS.copied, 'info')
    else showNotification(SHARED_LINKS.notCopied, 'error')
  })
}
