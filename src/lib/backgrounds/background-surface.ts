// ============================================================
// Background surface controller — one resolved image for every performance view
// ============================================================
//
// A controller owns the selected private object URL and exposes stable CSS
// variables to every renderer. Global controllers are reference-counted so
// desktop, standalone and portalled views share one decoded URL instead of
// fetching and flashing independently.

import type { Accessor, JSX } from 'solid-js'
import { createComputed, createEffect, createMemo, createRoot, createSignal, onCleanup, onMount, } from 'solid-js'
import { EAR_LAB_WITH_MERC, IS_NATIVE_BUILD } from '../native-build'
import type { BackgroundDefinition, BackgroundId, BackgroundPerkId, BackgroundSurface, BackgroundTreatment, PublicBackgroundSource, } from './background-catalog'
import { defaultBackground, getBackgroundDefinition, listBackgrounds, } from './background-catalog'
import type { PremiumBackgroundCatalogState, PremiumBackgroundCatalogStore, } from './background-catalog-store'
import { premiumBackgroundCatalogState, premiumBackgroundCatalogStore, } from './background-catalog-store'
import type { PremiumBackgroundAsset, PremiumBackgroundVariantName, ProtectedBackgroundRequest, } from './background-runtime'
import { BackgroundRequestError, loadProtectedBackgroundObjectUrl, } from './background-runtime'
import type { BackgroundSelectionStorage } from './background-selection'
import { persistBackgroundId, readPersistedBackgroundId, } from './background-selection'
import { offersSupporterRooms } from './supporter-rooms'

export type RuntimeBackgroundAccess = 'free' | 'unlocked' | 'locked'

export interface RuntimeBackgroundOption {
  id: BackgroundId
  surface: BackgroundSurface
  label: string
  description: string
  edition: BackgroundDefinition['edition']
  focalPoint: BackgroundDefinition['focalPoint']
  treatment: BackgroundTreatment
  access: RuntimeBackgroundAccess
  publicUrl: string | null
  premiumAsset: PremiumBackgroundAsset | null
}

export interface ResolvedBackground {
  id: BackgroundId
  url: string
  focalPoint: BackgroundDefinition['focalPoint']
  treatment: BackgroundTreatment
  source: 'public' | 'protected'
  version: number | null
  variant: PremiumBackgroundVariantName | null
}

export type BackgroundOrientation = 'landscape' | 'portrait'

export type BackgroundCssVariables = JSX.CSSProperties & {
  '--mp-stage-image': string
  '--mp-stage-position-x': string
  '--mp-stage-position-y': string
  '--mp-stage-position': string
}

export interface BackgroundSurfaceController {
  surface: BackgroundSurface
  requestedId: Accessor<BackgroundId>
  resolved: Accessor<ResolvedBackground>
  resolvedStyle: Accessor<BackgroundCssVariables>
  options: Accessor<readonly RuntimeBackgroundOption[]>
  loading: Accessor<boolean>
  error: Accessor<string | null>
  select: (id: BackgroundId) => boolean
  refresh: () => Promise<void>
  invalidateAccess: (id: BackgroundPerkId, status?: number) => void
  retain: (options?: BackgroundSurfaceRetentionOptions) => () => void
  dispose: () => void
}

export interface BackgroundSurfaceRetentionOptions {
  /** Keep public responsive art live without crossing the premium API boundary. */
  premiumCatalog?: boolean
}

export interface BackgroundSurfaceControllerOptions {
  catalogStore?: PremiumBackgroundCatalogStore
  storage?: BackgroundSelectionStorage | null
  pixelRatio?: () => number
  orientation?: () => BackgroundOrientation
  loadProtected?: (
    asset: PremiumBackgroundAsset,
    request?: ProtectedBackgroundRequest,
  ) => Promise<string>
  revokeObjectURL?: (url: string) => void
}

function publicBackgroundUrl(
  source: PublicBackgroundSource,
  pixelRatio: number,
  orientation: BackgroundOrientation,
): string {
  if (orientation === 'portrait' && source.portrait !== undefined) {
    return pixelRatio >= 1.5 && source.portrait2x !== undefined
      ? source.portrait2x
      : source.portrait
  }
  return pixelRatio >= 1.5 && source.landscape2x !== undefined
    ? source.landscape2x
    : source.landscape
}

function browserOrientation(): BackgroundOrientation {
  if (typeof window === 'undefined') return 'landscape'
  return window.innerHeight > window.innerWidth ? 'portrait' : 'landscape'
}

function premiumVariant(
  asset: PremiumBackgroundAsset,
  pixelRatio: number,
  orientation: BackgroundOrientation,
): PremiumBackgroundVariantName {
  const available = new Set(asset.variants.map((variant) => variant.name))
  const preferred: readonly PremiumBackgroundVariantName[] =
    orientation === 'portrait'
      ? ['portrait-2k', 'landscape-2k', 'landscape-4k']
      : pixelRatio >= 1.5
        ? ['landscape-4k', 'landscape-2k', 'portrait-2k']
        : ['landscape-2k', 'landscape-4k', 'portrait-2k']
  return (
    preferred.find((variant) => available.has(variant)) ??
    asset.variants[0].name
  )
}

function isPublicFreeBackground(
  background: BackgroundDefinition,
): background is BackgroundDefinition & {
  assetSource: PublicBackgroundSource
} {
  return (
    background.access.kind === 'free' &&
    background.assetSource.kind === 'public'
  )
}

/**
 * The line under a room's name, for the rooms of the website's lists. The
 * rooms a phone lists take theirs from room-pictures.messages.ts, the Mercury
 * Theatre's "Included stage" with them.
 */
function descriptionFor(background: BackgroundDefinition): string {
  switch (background.edition) {
    case 'core':
      return 'Included stage'
    case 'golden-hour':
      return 'Warm spotlight and gilded atmosphere'
    case 'aurora':
      return 'Northern light color and open air'
    case 'neon-velvet':
      return 'Deep velvet, electric edge lighting'
    case 'midnight-rain':
      return 'After-dark reflections and cinematic rain'
    case 'mercury-archive':
      return 'A Mercury Edition from the private archive'
    case 'rain-glasshouse':
      return 'Rain-lit glass and deep blue reflections'
    case 'alpine-observatory':
      return 'High-altitude twilight and an open horizon'
    case 'cedar-listening-room':
      return 'Dark cedar and close-listening warmth'
    case 'desert-modern-salon':
      return 'Warm stone and spacious desert light'
    case 'moonlit-gallery':
      return 'Silver-blue architecture after midnight'
    case 'coastal-fog-pavilion':
      return 'Soft coastal light through the morning fog'
    case 'floating-orb':
      return 'A slow-turning orb of light over a dark room'
    case 'nordic-amphitheatre':
      return 'Pale stone tiers under an open northern sky'
    case 'skyline-penthouse':
      return 'Glass, city lights, and room to spread out'
    case 'nordic-wood':
      return 'Bright timber and daylight, built for a full band'
    case 'manor-library':
      return 'Shelves to the ceiling and one lamp lit'
    case 'parisian-salon':
      return 'Tall windows, gilt mouldings, afternoon light'
    case 'british-rock':
      return 'Stacked cabs in a low, dark rehearsal room'
    case 'venice-beach':
      return 'Sun, salt air and an open garage door'
    case 'alpine-lodge':
      return 'Timber beams, and mountain light through tall glass'
    case 'blues-barn':
      return 'Weathered boards and a tube amp left glowing'
    case 'high-tech-vault':
      return 'Glass and steel, lit from below'
    case 'industrial-loft':
      return 'Bare brick, black pipework, and a lot of ceiling'
    case 'metal-sanctuary':
      return 'A wall of stacked cabinets under crimson light'
    case 'pedal-lab':
      return 'A bench of pedals and patch cable everywhere'
    case 'spanish-courtyard':
      return 'Whitewashed walls and tiled floor, late afternoon'
    case 'boho-attic':
      return 'Rugs, lamps, and a sloped ceiling under the roof'
    case 'cyber-bunker':
      return 'Concrete, cable runs, and cold panel light'
    case 'indie-loft':
      return 'Red brick and tube amps, with room for four'
    case 'industrial-soundstage':
      return 'A working stage with the rigging left visible'
    case 'japanese-zen':
      return 'Cedar screens, tatami, and a low sunken floor'
    case 'retro-analog':
      return 'Tape machines and a desk with real faders'
    case 'space-observatory':
      return 'A glass dome, and the Milky Way above it'
    case 'broadway-theater':
      return 'A gilded proscenium arch and an empty house'
    case 'jazz-club':
      return 'One brass microphone under an amber spotlight'
    case 'nordic-amphitheater':
      return 'Open stone tiers, and a wide northern sky'
    case 'rooftop-skyline':
      return 'An open-air stage above a midnight city'
    case 'rustic-coffeehouse':
      return 'A corner stage, warm lamps, and low tables'
    case 'speakeasy-vault':
      return 'Brick arches below street level'
    case 'starlight-solarium':
      return 'A glasshouse open to the stars'
    case 'synthwave-80s':
      return 'Grid horizon, chrome, and magenta haze'
    case '1950s-jazz-lounge':
      return 'Low light, a small stage, and stained wood'
    case 'acoustic-chamber':
      return 'Curved walnut diffusers on every wall'
    case 'alpine-villa':
      return 'Concrete, glass, and misted peaks at dawn'
    case 'coastal-sunset':
      return 'Open doors onto the sea, late in the day'
    case 'grand-hall':
      return 'Chandeliers, and a concert grand beneath them'
    case 'moonlit-conservatory':
      return 'A glass conservatory in a single silver beam'
    case 'ear-rooms':
      return "The Regulator Room's world, one room at a time"
    case 'sing-rooms':
      return 'A quiet place to sing, one lamp lit low'
    case 'blue-hour-live-room':
      return 'Deep blue windows and warm practicals around the tracking floor'
    case 'bronze-soundstage':
      return 'Smoked bronze and focused cinematic light'
    case 'rain-glass-studio':
      return 'Rain-patterned glass and amber studio light'
    case 'walnut-live-room':
      return 'Walnut diffusion and classic recording-room warmth'
    case 'sunrise-pavilion':
      return 'Soft morning light across an open recording pavilion'
  }
}

export function listRuntimeBackgrounds(
  surface: BackgroundSurface,
  state: PremiumBackgroundCatalogState = premiumBackgroundCatalogState(),
  pixelRatio: number = typeof window === 'undefined'
    ? 1
    : window.devicePixelRatio,
  orientation: BackgroundOrientation = browserOrientation(),
): readonly RuntimeBackgroundOption[] {
  const free = listBackgrounds(surface)
    .filter(isPublicFreeBackground)
    .map((background) => ({
      id: background.id,
      surface,
      label: background.label,
      description: background.description ?? descriptionFor(background),
      edition: background.edition,
      focalPoint: background.focalPoint,
      treatment: background.treatment ?? 'dark',
      access: 'free' as const,
      publicUrl: publicBackgroundUrl(
        background.assetSource,
        pixelRatio,
        orientation,
      ),
      premiumAsset: null,
    }))

  // The phone lists only the rooms it packages (supporter-rooms.ts): no
  // server room, locked or unlocked, whatever the catalog state says.
  if (!offersSupporterRooms()) return free

  const unlocked = new Set(state.unlockedIds)
  // A room this build ships free is not one to unlock as well: in the app
  // the server's copy of the Broadway Theater is the Karaoke room's own
  // picture (D7 A), listed once, as the free room it is here. The web ships
  // no supporter room free, and folds this away. Unreached while the app
  // offers no supporter rooms; kept for the day it does.
  const serverAssets = IS_NATIVE_BUILD
    ? state.assets.filter(
        (asset) => !free.some((background) => background.id === asset.id),
      )
    : state.assets
  const premium = serverAssets
    .filter((asset) => asset.surface === surface)
    .map((asset): RuntimeBackgroundOption | null => {
      const background = getBackgroundDefinition(asset.id)
      if (background === null || background.surface !== surface) return null
      return {
        id: asset.id,
        surface,
        label: asset.title,
        description:
          asset.description !== ''
            ? asset.description
            : descriptionFor(background),
        edition: background.edition,
        focalPoint: background.focalPoint,
        treatment: background.treatment ?? 'dark',
        access: unlocked.has(asset.id) ? 'unlocked' : 'locked',
        publicUrl: null,
        premiumAsset: asset,
      }
    })
    .filter(
      (background): background is RuntimeBackgroundOption =>
        background !== null,
    )

  return [...free, ...premium]
}

export function runtimeBackgroundById(
  surface: BackgroundSurface,
  id: unknown,
  state: PremiumBackgroundCatalogState = premiumBackgroundCatalogState(),
): RuntimeBackgroundOption | null {
  return (
    listRuntimeBackgrounds(surface, state).find(
      (background) => background.id === id,
    ) ?? null
  )
}

function freeResolved(
  surface: BackgroundSurface,
  pixelRatio: number,
  orientation: BackgroundOrientation,
): ResolvedBackground {
  const background = defaultBackground(surface)
  if (background.assetSource.kind !== 'public') {
    throw new Error(`The ${surface} fallback must be public.`)
  }
  return {
    id: background.id,
    url: publicBackgroundUrl(background.assetSource, pixelRatio, orientation),
    focalPoint: background.focalPoint,
    treatment: background.treatment ?? 'dark',
    source: 'public',
    version: null,
    variant: null,
  }
}

function cssVariables(background: ResolvedBackground): BackgroundCssVariables {
  const x = `${Math.round(background.focalPoint.x * 10000) / 100}%`
  const y = `${Math.round(background.focalPoint.y * 10000) / 100}%`
  return {
    '--mp-stage-image': `url(${JSON.stringify(background.url)})`,
    '--mp-stage-position-x': x,
    '--mp-stage-position-y': y,
    '--mp-stage-position': `${x} ${y}`,
  }
}

function isAuthorizationFailure(status: number): boolean {
  return status === 401 || status === 403 || status === 404 || status === 410
}

export function createBackgroundSurfaceController(
  surface: BackgroundSurface,
  options: BackgroundSurfaceControllerOptions = {},
): BackgroundSurfaceController {
  return createRoot((disposeRoot) => {
    const catalogStore = options.catalogStore ?? premiumBackgroundCatalogStore
    const pixelRatio =
      options.pixelRatio ??
      (() => (typeof window === 'undefined' ? 1 : window.devicePixelRatio))
    const orientation = options.orientation ?? browserOrientation
    const loadProtected =
      options.loadProtected ?? loadProtectedBackgroundObjectUrl
    const revokeObjectURL =
      options.revokeObjectURL ?? ((url: string) => URL.revokeObjectURL(url))
    const stored = readPersistedBackgroundId(surface, options.storage)
    const fallback = freeResolved(surface, pixelRatio(), orientation())
    // Where supporter rooms are not offered, a supporter room an earlier
    // build stored starts as the default, so the picker marks the room it
    // draws. The stored id is left as it is: only `select` writes it.
    const startsAs =
      stored !== null &&
      !offersSupporterRooms() &&
      !listBackgrounds(surface).some(
        (background) =>
          background.id === stored && isPublicFreeBackground(background),
      )
        ? fallback.id
        : stored
    const [requestedId, setRequestedId] = createSignal<BackgroundId>(
      startsAs ?? fallback.id,
    )
    const [resolved, setResolved] = createSignal<ResolvedBackground>(fallback)
    let currentResolved = fallback
    const [loading, setLoading] = createSignal(false)
    const [error, setError] = createSignal<string | null>(null)
    const [active, setActive] = createSignal(false)
    const [viewportRevision, setViewportRevision] = createSignal(0)

    let retainCount = 0
    let premiumCatalogRetainCount = 0
    let releaseCatalog: (() => void) | null = null
    let loadGeneration = 0
    let activeLoad: AbortController | null = null
    let activeLoadTarget: {
      id: BackgroundPerkId
      version: number
      variant: PremiumBackgroundVariantName
    } | null = null

    const optionsList = createMemo(() => {
      viewportRevision()
      return listRuntimeBackgrounds(
        surface,
        catalogStore.state(),
        pixelRatio(),
        orientation(),
      )
    })

    const releaseResolvedUrl = (background: ResolvedBackground) => {
      if (background.source === 'protected') revokeObjectURL(background.url)
    }

    const swapResolved = (next: ResolvedBackground) => {
      const previous = currentResolved
      currentResolved = next
      setResolved(next)
      if (previous.source === 'protected' && previous.url !== next.url) {
        releaseResolvedUrl(previous)
      }
    }

    const useFallback = () => {
      activeLoad?.abort()
      activeLoad = null
      activeLoadTarget = null
      loadGeneration += 1
      setLoading(false)
      const next = freeResolved(surface, pixelRatio(), orientation())
      if (
        currentResolved.id !== next.id ||
        currentResolved.url !== next.url ||
        currentResolved.source !== 'public'
      ) {
        swapResolved(next)
      }
    }

    createComputed(() => {
      const id = requestedId()
      const choice = optionsList().find((option) => option.id === id)
      if (!active()) {
        // Public choices do not need the premium catalogue. Keeping them live
        // while the controller has no retainer lets silent-first routes paint
        // a persisted free room without starting a metadata request.
        if (choice?.access === 'free' && choice.publicUrl !== null) {
          setError(null)
          const current = currentResolved
          if (current.id !== choice.id || current.url !== choice.publicUrl) {
            swapResolved({
              id: choice.id,
              url: choice.publicUrl,
              focalPoint: choice.focalPoint,
              treatment: choice.treatment,
              source: 'public',
              version: null,
              variant: null,
            })
          }
          return
        }
        useFallback()
        return
      }

      if (choice === undefined || choice.access === 'locked') {
        setError(
          choice?.access === 'locked'
            ? `This ${surface === 'karaoke' ? 'stage' : 'room'} is locked.`
            : null,
        )
        useFallback()
        return
      }
      if (choice.access === 'free' && choice.publicUrl !== null) {
        activeLoad?.abort()
        activeLoad = null
        activeLoadTarget = null
        loadGeneration += 1
        setLoading(false)
        setError(null)
        const current = currentResolved
        if (current.id !== choice.id || current.url !== choice.publicUrl) {
          swapResolved({
            id: choice.id,
            url: choice.publicUrl,
            focalPoint: choice.focalPoint,
            treatment: choice.treatment,
            source: 'public',
            version: null,
            variant: null,
          })
        }
        return
      }

      const asset = choice.premiumAsset
      if (asset === null) {
        useFallback()
        return
      }
      const variant = premiumVariant(asset, pixelRatio(), orientation())
      const current = currentResolved
      if (
        current.id === asset.id &&
        current.source === 'protected' &&
        current.version === asset.activeVersion &&
        current.variant === variant
      ) {
        setLoading(false)
        setError(null)
        return
      }
      if (
        activeLoad !== null &&
        activeLoadTarget?.id === asset.id &&
        activeLoadTarget.version === asset.activeVersion &&
        activeLoadTarget.variant === variant
      ) {
        return
      }

      activeLoad?.abort()
      const request = new AbortController()
      activeLoad = request
      activeLoadTarget = {
        id: asset.id,
        version: asset.activeVersion,
        variant,
      }
      const generation = ++loadGeneration
      setLoading(true)
      setError(null)
      void loadProtected(asset, {
        variant,
        version: asset.activeVersion,
        signal: request.signal,
      })
        .then((url) => {
          if (
            request.signal.aborted ||
            generation !== loadGeneration ||
            retainCount === 0
          ) {
            revokeObjectURL(url)
            return
          }
          swapResolved({
            id: asset.id,
            url,
            focalPoint: choice.focalPoint,
            treatment: choice.treatment,
            source: 'protected',
            version: asset.activeVersion,
            variant,
          })
          activeLoad = null
          activeLoadTarget = null
          setLoading(false)
          setError(null)
        })
        .catch((loadError: unknown) => {
          if (request.signal.aborted || generation !== loadGeneration) return
          activeLoad = null
          activeLoadTarget = null
          setLoading(false)
          if (
            loadError instanceof BackgroundRequestError &&
            isAuthorizationFailure(loadError.status)
          ) {
            catalogStore.invalidate(asset.id, loadError.status)
          }
          setError(
            loadError instanceof BackgroundRequestError
              ? loadError.message
              : `That ${surface === 'karaoke' ? 'stage' : 'room'} image could not be opened.`,
          )
          useFallback()
        })
    })

    const select = (id: BackgroundId): boolean => {
      const choice = optionsList().find((option) => option.id === id)
      if (choice === undefined || choice.access === 'locked') return false
      setRequestedId(id)
      persistBackgroundId(surface, id, options.storage)
      return true
    }

    const retain = (retention: BackgroundSurfaceRetentionOptions = {}) => {
      // Where supporter rooms are not offered, nothing here asks the server
      // for the catalog, whatever the room requests.
      const retainsPremiumCatalog =
        retention.premiumCatalog !== false && offersSupporterRooms()
      retainCount += 1
      if (retainCount === 1) {
        setViewportRevision((revision) => revision + 1)
        if (typeof window !== 'undefined') {
          window.addEventListener('resize', handleViewportChange)
        }
        setActive(true)
      }
      if (retainsPremiumCatalog) {
        premiumCatalogRetainCount += 1
        if (premiumCatalogRetainCount === 1) {
          releaseCatalog = catalogStore.retain()
        }
      }
      let released = false
      return () => {
        if (released) return
        released = true
        if (retainsPremiumCatalog) {
          premiumCatalogRetainCount = Math.max(0, premiumCatalogRetainCount - 1)
          if (premiumCatalogRetainCount === 0) {
            releaseCatalog?.()
            releaseCatalog = null
          }
        }
        retainCount = Math.max(0, retainCount - 1)
        if (retainCount !== 0) return
        setActive(false)
        if (typeof window !== 'undefined') {
          window.removeEventListener('resize', handleViewportChange)
        }
      }
    }

    const handleViewportChange = () => {
      setViewportRevision((revision) => revision + 1)
    }

    const resolvedStyle = createMemo(() => cssVariables(resolved()))

    return {
      surface,
      requestedId,
      resolved,
      resolvedStyle,
      options: optionsList,
      loading,
      error,
      select,
      refresh: catalogStore.refresh,
      invalidateAccess: catalogStore.invalidate,
      retain,
      dispose: () => {
        retainCount = 0
        premiumCatalogRetainCount = 0
        releaseCatalog?.()
        releaseCatalog = null
        activeLoad?.abort()
        activeLoad = null
        activeLoadTarget = null
        if (typeof window !== 'undefined') {
          window.removeEventListener('resize', handleViewportChange)
        }
        releaseResolvedUrl(currentResolved)
        disposeRoot()
      },
    }
  })
}

const SURFACE_CONTROLLERS = {
  karaoke: createBackgroundSurfaceController('karaoke'),
  jam: createBackgroundSurfaceController('jam'),
  piano: createBackgroundSurfaceController('piano'),
  guitar: createBackgroundSurfaceController('guitar'),
  // The Ear Lab with Merc keeps no room. His bench is the one Regulator Room
  // and has no picker (#1460), so the shell draws that behind every screen of
  // his, and a room stored before, or by the store app, whose Ear Lab still
  // has its picker, stays stored as it was: neither read nor written here.
  ear: createBackgroundSurfaceController(
    'ear',
    EAR_LAB_WITH_MERC ? { storage: null } : {},
  ),
  drum: createBackgroundSurfaceController('drum'),
  sing: createBackgroundSurfaceController('sing'),
} as const satisfies Record<BackgroundSurface, BackgroundSurfaceController>

export function backgroundSurfaceController(
  surface: BackgroundSurface,
): BackgroundSurfaceController {
  return SURFACE_CONTROLLERS[surface]
}

/**
 * Keep responsive public art live for the Solid surface lifetime. Routes with
 * a silent-first contract may defer the premium catalogue until an explicit
 * gallery action.
 */
export function useBackgroundSurfaceController(
  surface: BackgroundSurface,
  retainPremiumCatalogWhen: Accessor<boolean> = () => true,
): BackgroundSurfaceController {
  const controller = backgroundSurfaceController(surface)
  onMount(() => {
    const releasePublicSurface = controller.retain({ premiumCatalog: false })
    onCleanup(releasePublicSurface)
    createEffect(() => {
      if (!retainPremiumCatalogWhen()) return
      const release = controller.retain()
      onCleanup(release)
    })
  })
  return controller
}
