// ============================================================
// KaraokeNightApp — the standalone Karaoke Night shell
// ============================================================
//
// A separate entry surface from the in-app Karaoke tab: its own stage, song
// rails and account strip, reachable by share link. Stage opacity and rail
// collapse are read from localStorage at module scope, so a malformed stored
// value must fall back rather than throw before first paint.
//
// Carries its own funnel instrumentation (./funnel) -- this is a top-of-funnel
// landing surface, not just another tab.

import { batch, createEffect, createMemo, createSignal, ErrorBoundary, For, lazy, on, onCleanup, onMount, Show, Suspense, untrack, } from 'solid-js'
import { ChunkErrorBoundary } from '@/components/ChunkErrorBoundary'
import { EntryFaq } from '@/components/EntryFaq'
import { ChevronDown, Info } from '@/components/icons'
import { leaveRangeOnTv } from '@/components/mobile/tv-range-keys'
import { Notifications } from '@/components/Notifications'
import { SyncHost } from '@/components/sync/SyncHost'
import { PremiumBackgroundPicker } from '@/features/backgrounds/PremiumBackgroundPicker'
import { createMercurySingVoiceCommands } from '@/features/mercury-sing/mercury-sing-commands'
import { mercurySingOpen } from '@/features/mercury-sing/mercury-sing-store'
import { NightMusicImport, NightMusicImportButton, } from '@/features/play-along/DeferredNightMusicImport'
import type { NightMusicSessionGuard } from '@/features/play-along/night-music-import'
import { prepareNightMusicAudio } from '@/features/play-along/prepare-night-music'
import { useNightMusicImport } from '@/features/play-along/useNightMusicImport'
import { markStandaloneKaraokeSurface } from '@/features/stem-mixer/karaoke-launch-intent'
import { createLeaveForStudioVoiceCommands, createVoiceHelpCommands, } from '@/features/voice-control/room-navigation-commands'
import { useVoiceControlController } from '@/features/voice-control/useVoiceControlController'
import { useVoiceToggleKey } from '@/features/voice-control/useVoiceToggleKey'
import { registerVoiceCommands } from '@/features/voice-control/voice-command-registry'
import { VoiceCommandsOverlay } from '@/features/voice-control/VoiceCommandsOverlay'
import { VoiceControlHud } from '@/features/voice-control/VoiceControlHud'
import { useBackgroundSurfaceController } from '@/lib/backgrounds/background-surface'
import { eventBus } from '@/lib/event-bus'
import type { KaraokeNightLaunchParams } from '@/lib/karaoke-night-link'
import { normalizeSongSlug, parseKaraokeNightLaunch, studioSessionUrl, takeScannedSyncLink, } from '@/lib/karaoke-night-link'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { splitsHere } from '@/lib/splits-here'
import { isCoarsePointer, isNarrow, isPhoneStage } from '@/lib/use-viewport'
import { karaokeFocus, karaokeZen, setKaraokeFocus, setKaraokeZen, } from '@/stores/ui-store'
import type { DemoSongManifest } from './demo-song'
import { demoIsPlayable, demoSessionId, isDemoSessionId, loadDemoSongs, seedDemoLyrics, } from './demo-song'
import { karaokeEntryIntent } from './entry-intent'
import { exampleLinkSlug, findExampleBySongSlug } from './example-links'
import { sentThisSession, trackKaraoke, trackKaraokeSessionOnce, } from './funnel'
import { returnTourOffer, spendTourOffer, tourBelongsAt, tourOfferDue, } from './karaoke-tour-offer'
import { chosenView, onPhone, rememberView } from './karaoke-view'
import type { VerseBack } from './KaraokeHero'
import { KaraokeHero } from './KaraokeHero'
import type { KaraokeSong } from './KaraokeRailPanels'
import { firstCard, ownSongMark, showFirstCard } from './own-song-mark'
import { OwnSongFloat, OwnSongTime } from './OwnSongMark'
import { pickedSong } from './picked-song'
import { SidePanelIcon } from './SidePanelIcon'
import { askForSignIn } from './sign-up-ask'
import { KARAOKE_STAGE_ALPHA, loadKaraokeStageAlpha, persistKaraokeStageAlpha, } from './stage-transparency'
import type { KaraokeTourAsk } from './start-karaoke-tour'
import { verseToBeat } from './verse-best'

// Everything store/db-backed stays out of the first-paint chunk: the rail
// panels stream in right after mount, the stage host (mixer + playlist
// runner + their styles) only when a song opens.
const KaraokeRailPanels = lazy(async () => {
  const m = await import('./KaraokeRailPanels')
  return { default: m.KaraokeRailPanels }
})

const KaraokeStageHost = lazy(async () => {
  const m = await import('./KaraokeStageHost')
  return { default: m.KaraokeStageHost }
})

// Always-mounted runtime: the playlist runner + the studio's ?playlist=
// deep-link consumer. Lazy like the rail, so first paint stays tiny.
const KaraokeNightRuntime = lazy(async () => {
  const m = await import('./KaraokeNightRuntime')
  return { default: m.KaraokeNightRuntime }
})

// The account chip pulls the auth/billing services + toast host — kept lazy so
// first paint (the ad LCP) stays tiny; it streams into the topbar.
const KaraokeAccount = lazy(async () => {
  const m = await import('./KaraokeAccount')
  return { default: m.KaraokeAccount }
})

// Merc's first-visit offer of the tour, with the coach's chip: loaded only on
// a first visit (karaoke-tour-offer.ts says when).
const KaraokeTourChip = lazy(async () => {
  const m = await import('./KaraokeTourChip')
  return { default: m.KaraokeTourChip }
})

/**
 * Merc's tour, with the coach and its steps, loaded as it is asked for.
 * Settles false when it could not start (a chunk that did not arrive, after
 * a deploy or on a dropped connection): nothing is left unhandled, and the
 * page stays as it was. Karaoke Night has no chunk-load recovery of its own.
 */
function startTour(ask: KaraokeTourAsk): Promise<boolean> {
  return import('./start-karaoke-tour')
    .then((m) => m.startKaraokeTour(ask))
    .then(
      () => true,
      () => false,
    )
}

// The Mercury Sing stage drags in the whole pitch/matcher stack — lazy, it
// costs nothing until someone actually says "mercury sing".
const MercurySingStage = lazy(async () => {
  const m = await import('@/features/mercury-sing/MercurySingStage')
  return { default: m.MercurySingStage }
})

/** A song brought through Add music, counted under names of its own beside
 *  those of the panel's button. */
async function countedAdd(prepare: () => Promise<string>): Promise<string> {
  trackKaraoke('karaoke_add_start')
  try {
    const id = await prepare()
    trackKaraoke('karaoke_add_done')
    return id
  } catch (error) {
    const cancelled =
      error instanceof DOMException && error.name === 'AbortError'
    trackKaraoke(cancelled ? 'karaoke_add_cancel' : 'karaoke_add_error')
    throw error
  }
}

const RAIL_KEY = 'pitchperfect_kn_rail_collapsed'

function loadRailCollapsed(): boolean {
  try {
    return localStorage.getItem(RAIL_KEY) === 'true'
  } catch {
    return false
  }
}

export function KaraokeNightApp() {
  // Which landing this document is: the hero leads with its own heading.
  const entryIntent = karaokeEntryIntent(window.location.pathname)
  // Voice control works here exactly like in the app: the stage host's
  // mixer registers its command set on mount, and this flag lets that set
  // through its tab gate (there are no tabs on this surface).
  markStandaloneKaraokeSurface()
  const voiceControl = useVoiceControlController()
  useVoiceToggleKey(voiceControl.toggle, () => setShowVoiceHelp(true))
  const [showVoiceHelp, setShowVoiceHelp] = createSignal(false)
  const mercurySingCommands = createMercurySingVoiceCommands()
  onCleanup(registerVoiceCommands(() => mercurySingCommands))
  // The tab-navigation set never loads on this page (it belongs to the app
  // shell), and "what can I say" lived inside it — so the overlay existed
  // here with no way to ask for it. Registered on its own now.
  const voiceHelpCommands = createVoiceHelpCommands({
    openVoiceHelp: () => setShowVoiceHelp(true),
  })
  onCleanup(registerVoiceCommands(() => voiceHelpCommands))
  // Nor was there anything to say that LEFT this page. Voice could bring a
  // singer here and then had no way out: "go home" and "go to singing"
  // belong to the shell's tab set, which this document never loads.
  const leaveCommands = createLeaveForStudioVoiceCommands()
  onCleanup(registerVoiceCommands(() => leaveCommands))
  const background = useBackgroundSurfaceController('karaoke')
  // The whole demo list. `manifest()` is the first of them — the one the
  // hero's single call to action offers, since that copy promises "our
  // example song" rather than a choice.
  const [demos, setDemos] = createSignal<DemoSongManifest[]>([])
  const [demosLoaded, setDemosLoaded] = createSignal(false)
  // True while a link's own song is on its way to the stage.
  const [linkComing, setLinkComing] = createSignal(false)
  const manifest = () => demos()[0] ?? null
  const [activeSong, setActiveSong] = createSignal<KaraokeSong | null>(null)
  const [musicGuard, setMusicGuard] =
    createSignal<NightMusicSessionGuard | null>(null)
  const musicImport = useNightMusicImport({
    room: 'karaoke',
    sourceKey: () => activeSong()?.sessionId ?? '',
    currentTitle: () => activeSong()?.title ?? null,
    blockedReason: () => musicGuard()?.blockedReason() ?? null,
    example: () => singExample(),
    onResolveAccess: (section) => {
      // On an iPhone or iPad the picked song stays here through signing in.
      if (section === 'account' && !splitsHere()) askForSignIn()
      else
        window.open(`/#/settings/${section}`, '_blank', 'noopener,noreferrer')
    },
    actions: (file) =>
      file
        ? [
            {
              id: 'prepare-karaoke',
              audio: { source: file, target: 'vocals' },
              label: 'Prepare this song for singing',
              detail: '',
              run: async (task) => {
                const id = await countedAdd(() =>
                  prepareNightMusicAudio(file, task),
                )
                const [sessions, runner, playlist] = await Promise.all([
                  import('@/stores/uvr-store'),
                  import('@/features/stem-mixer/karaoke-playlist-runner'),
                  import('@/stores/karaoke-playlist-store'),
                ])
                await sessions.initSessionStore()
                task.assertCurrent()
                const song = sessions.getUvrSession(id)
                if (!song)
                  throw new Error(
                    'The prepared song could not be found. Retry to reopen the saved result.',
                  )
                task.report('Opening your prepared vocals and backing…')
                const hydrated = await runner.ensureSessionHydrated(song)
                task.assertCurrent()
                if (
                  !hydrated.outputs ||
                  hydrated.outputs.vocal == null ||
                  hydrated.outputs.vocal === '' ||
                  hydrated.outputs.instrumental == null ||
                  hydrated.outputs.instrumental === ''
                )
                  throw new Error(
                    'The vocals or backing are missing on this device. Prepare the song again.',
                  )
                playlist.stopPlaylist()
                singOwn({
                  sessionId: id,
                  title: song.originalFile?.name ?? file.name,
                  stems: {
                    vocal: hydrated.outputs.vocal,
                    instrumental: hydrated.outputs.instrumental,
                  },
                  autoPlay: false,
                })
              },
            },
          ]
        : [],
  })
  const [stageAlpha, setStageAlpha] = createSignal(loadKaraokeStageAlpha())
  const [railCollapsed, setRailCollapsed] = createSignal(loadRailCollapsed())
  const [railTop, setRailTop] = createSignal<HTMLElement>()
  const [railSecond, setRailSecond] = createSignal<HTMLElement>()
  const [creditsOpen, setCreditsOpen] = createSignal(false)
  // Merc's tour (karaoke-tour.ts): an ad's `?tour=first` starts it, and a
  // first visit to an empty stage is offered it by a chip under the top bar
  // instead, which goes once a song is on stage, or picked and waiting for
  // what it takes: the chip would lie over that.
  const [tourOffered, setTourOffered] = createSignal(false)
  // The chip holds an offer handed back by a tour that did not load: it was
  // not spent again as it showed, so Not now spends it.
  const [offerHandedBack, setOfferHandedBack] = createSignal(false)
  createEffect(
    on([activeSong, pickedSong], ([staged, picked]) => {
      if (staged !== null || picked !== null) setTourOffered(false)
    }),
  )
  // A scanned #/sync:CODE, parked here until the rail mounts and takes it.
  // The PAGE has to catch it: the rail never mounts while collapsed, and
  // collapsed is a persisted preference — a handler down there would make
  // the scan silently do nothing for exactly the people who tidied their
  // stage. Take-once semantics so a later collapse/expand cannot re-join.
  const [scannedSyncCode, setScannedSyncCode] = createSignal<string | null>(
    null,
  )

  const updateAlpha = (v: number) => {
    setStageAlpha(persistKaraokeStageAlpha(v))
    // The mixer's lane names are painted onto a canvas, so the variable below
    // does not reach them on its own. While playback runs the frame loop
    // repaints anyway; paused, this is what keeps them in step with the glass.
    eventBus.dispatch('karaoke:stage-glass', { alpha: stageAlpha() })
  }

  const updateRail = (collapsed: boolean) => {
    setRailCollapsed(collapsed)
    try {
      localStorage.setItem(RAIL_KEY, String(collapsed))
    } catch {
      /* localStorage unavailable */
    }
  }

  /** Open the folded panel, and lead to the song in work if there is one. The
   *  card comes with the panel's own code, a moment after the panel. */
  const openRail = (): void => {
    const toCard = ownSongMark() !== null
    updateRail(false)
    if (toCard) setTimeout(showFirstCard, 50)
  }

  /** The example a `?song=` in these params names, as a session id.
   *  Untracked: it answers a question about the URL at one moment, and
   *  runs from history and promise callbacks, never from a tracked scope. */
  const songParamSessionId = (params: URLSearchParams): string | null => {
    const example = findExampleBySongSlug(
      normalizeSongSlug(params.get('song')),
      untrack(demos),
    )
    return example === null ? null : demoSessionId(example.slug)
  }

  /** Rewrite the query in place: no history entry, hash and state kept. */
  const replaceSearch = (edit: (params: URLSearchParams) => void) => {
    try {
      const params = new URLSearchParams(window.location.search)
      edit(params)
      const searchStr = params.toString()
      window.history.replaceState(
        window.history.state,
        '',
        `${window.location.pathname}${searchStr !== '' ? `?${searchStr}` : ''}${window.location.hash}`,
      )
    } catch {
      /* history state unavailable */
    }
  }

  const updateSessionUrl = (sessionId: string | null, push = true) => {
    try {
      const currentParams = new URLSearchParams(window.location.search)
      // A song link stands for its example's session: while that song is on
      // stage the readable `?song=` stays, and anything else replaces it.
      const currentSession =
        currentParams.get('session') ?? songParamSessionId(currentParams)
      const targetSession = sessionId ?? null
      if (currentSession !== targetSession) {
        currentParams.delete('song')
        if (targetSession !== null) {
          currentParams.set('session', targetSession)
        } else {
          currentParams.delete('session')
        }
        const searchStr = currentParams.toString()
        const newUrl = `${window.location.pathname}${searchStr !== '' ? `?${searchStr}` : ''}${window.location.hash}`
        if (push) {
          window.history.pushState({ session: targetSession }, '', newUrl)
        } else {
          window.history.replaceState({ session: targetSession }, '', newUrl)
        }
      }
    } catch {
      /* history state unavailable */
    }
  }

  // True from boot until a `?song=` link has staged its song. Any other
  // staging clears it, so a slow seed never yanks a song the visitor picked
  // while it ran.
  let songLinkPending = false
  // The same for an example whose lyrics are being written: it goes on stage
  // unless something else has been asked for since.
  let lastAsked = 0
  const askedForStage = (): number => {
    songLinkPending = false
    lastAsked += 1
    return lastAsked
  }

  const setSongWithUrl = (song: KaraokeSong | null, push = true) => {
    askedForStage()
    // The address first. A song that leaves takes its view with it (the zen
    // effect below edits the address), and the entry it leaves behind keeps
    // that view for the browser's Back.
    updateSessionUrl(song?.sessionId ?? null, push)
    setActiveSong(song)
  }

  /** An example on a zen stage that is no phone's is there by the page's doing,
   *  or its address's: there is no mixer behind it to go back to. */
  const onZenStage = (): boolean => untrack(karaokeZen) && !onPhone()

  /**
   * Restore whatever `?session=` names.
   *
   * The demo list is a parameter rather than a `demos()` read on purpose:
   * this runs from a promise callback at mount, where reading a signal is
   * untracked and the lint rule is right to say so. Callers that have the
   * list hand it over; anyone else gets a fresh fetch.
   *
   * Every step of it can take its time, and a song asked for meanwhile stays.
   */
  const restoreFromUrl = async (
    sessionId: string | null,
    /** `zen=1`: a song comes back in the view its address has. */
    zen: boolean,
    demoList?: DemoSongManifest[],
    // The one-shot launch half of the deep link (`t=`, `autoplay=`) — only
    // the initial boot passes it; popstate restores stage silently.
    launch?: KaraokeNightLaunchParams,
  ) => {
    if (sessionId === null || sessionId === '') {
      setActiveSong(null)
      return
    }
    const asked = lastAsked
    const putBack = (song: Omit<KaraokeSong, 'sessionId'>): void => {
      if (asked !== lastAsked) return
      batch(() => {
        followAddress(zen)
        setActiveSong({
          ...song,
          sessionId,
          autoPlay: launch?.autoplay === true,
          initialSeekSec: launch?.startAtSec ?? undefined,
          zenFirst: onZenStage(),
        })
      })
    }
    const notThere = (): void => {
      if (asked === lastAsked) updateSessionUrl(null, false)
    }
    if (isDemoSessionId(sessionId)) {
      const list =
        demoList !== undefined && demoList.length > 0
          ? demoList
          : await loadDemoSongs()
      // A shared link can outlive the song it names — an author parks a
      // demo, someone opens yesterday's URL. Drop to the stage-less page
      // rather than restoring a song that is no longer offered.
      const demoSong = list.find((d) => demoSessionId(d.slug) === sessionId)
      if (demoSong === undefined || !demoIsPlayable(demoSong)) {
        notThere()
        return
      }
      await seedDemoLyrics(demoSong)
      putBack({
        title: `${demoSong.title} · ${demoSong.artist}`,
        stems: demoSong.stems,
      })
      return
    }

    try {
      const { initSessionStore, getUvrSession } =
        await import('@/stores/uvr-store')
      const { ensureSessionHydrated } =
        await import('@/features/stem-mixer/karaoke-playlist-runner')
      await initSessionStore()
      const s = getUvrSession(sessionId)
      if (!s) {
        notThere()
        return
      }
      const hydrated = await ensureSessionHydrated(s)
      const outputs = hydrated.outputs
      if (
        (outputs?.vocal ?? '') !== '' ||
        (outputs?.instrumental ?? '') !== ''
      ) {
        putBack({
          title: s.originalFile?.name ?? 'Your song',
          stems: {
            vocal: outputs?.vocal,
            instrumental: outputs?.instrumental,
          },
        })
      } else {
        notThere()
      }
    } catch {
      notThere()
    }
  }

  /**
   * Stage the example a `?song=<slug>` link names (REQ-SKL-012).
   *
   * An unknown or parked slug opens the page as if the link had no song:
   * no toast, and the param leaves the URL so a refresh does not retry it.
   * A known one stages the example's library row once the seed has written
   * it (`exampleSongFromLink`), and counts as an example staging, like a
   * pick of that row from the song sheet.
   */
  const stageSongLink = async (
    slug: string,
    list: DemoSongManifest[],
    launch: KaraokeNightLaunchParams,
  ) => {
    const example = findExampleBySongSlug(slug, list)
    if (example === null) {
      songLinkPending = false
      replaceSearch((params) => params.delete('song'))
      return
    }
    // One spelling per song: `karaoke-night` and `Josephine` become the
    // link slug the song is shared under.
    const canonical = exampleLinkSlug(example)
    replaceSearch((params) => params.set('song', canonical))
    try {
      const { exampleSongFromLink } = await import('./stage-example-link')
      const song = await exampleSongFromLink(example, launch)
      if (!songLinkPending) return
      songLinkPending = false
      trackKaraoke('karaoke_example_staged')
      setActiveSong({ ...song, zenFirst: onZenStage() })
    } catch {
      // A chunk that failed to load leaves the page as it would be with no
      // link; the rail still offers the song.
      songLinkPending = false
    }
  }

  // Zen the page switched on for a song, by itself: an example, one its
  // address brings back in it, or on a touch screen any song. It goes with the
  // stage: on a computer a song of the visitor's own opens in the mixer.
  let zenForSong = false
  // Set for a change of view that is the page's, and no choice of theirs.
  let pageTurnsView = false
  const turnZen = (zen: boolean): void => {
    if (untrack(karaokeZen) === zen) return
    zenForSong = zen
    pageTurnsView = true
    setKaraokeZen(zen)
  }
  // The mixer has been on screen with the song on stage, as StemMixer keeps
  // for itself: from then on it is what the lyrics' Back leads to.
  let mixerShown = false
  createEffect(
    on(activeSong, (song) => {
      mixerShown = false
      if (song === null && zenForSong) turnZen(false)
    }),
  )
  /** For a song that follows this one on stage: its Back leads where this
   *  one's does, to the page or to the mixer. */
  const pageBehindStage = (): boolean =>
    untrack(activeSong)?.zenFirst === true && !mixerShown
  /** The view of the address a song comes back from. One the visitor put on
   *  themselves stays. */
  const followAddress = (zen: boolean): void => {
    if (onPhone()) return
    if (zen || zenForSong) turnZen(zen)
  }

  // Leaving zen takes `zen=1` out of the URL, so the address shared after
  // that is the view on screen. Changed with a song on stage it is also the
  // visitor's choice of view, which their next example song opens in.
  createEffect(
    on(
      karaokeZen,
      (zen, wasZen) => {
        const theirs = !pageTurnsView
        pageTurnsView = false
        if (!zen) {
          zenForSong = false
          mixerShown = true
        }
        if (wasZen === true && !zen)
          replaceSearch((params) => params.delete('zen'))
        if (theirs && untrack(activeSong) !== null && !untrack(isPhoneStage))
          rememberView(zen ? 'zen' : 'mixer')
      },
      { defer: true },
    ),
  )

  /**
   * Puts every screen but a phone's in the view its visitor chose for an
   * example song: zen, until they have picked the mixer. True when that is
   * zen. A phone draws the zen stage whatever this says.
   */
  const openChosenView = (): boolean => {
    if (onPhone() || chosenView() === 'mixer') return false
    turnZen(true)
    return true
  }

  /**
   * A tablet: a touch screen that is no phone's. There a song opens in the
   * lyrics whoever it belongs to and whichever way it comes, until its singer
   * has gone to the mixer (karaoke-view.ts).
   */
  const touchOpensLyrics = (): boolean =>
    untrack(isCoarsePointer) && !onPhone() && chosenView() === 'zen'

  /** No tour over a song that went on stage before Merc was there, and over
   *  the microphone question it opens with. */
  const noSongYet = (): boolean => untrack(activeSong) === null

  /**
   * `tour=first` is an ad's landing: Merc's tour starts (once the consent bar
   * is answered). Otherwise a first visit is offered it, unless the address
   * brings a song. Tours are web only, and the vocal remover's landing, which
   * shares this entry, has none (R23).
   */
  const greetWithTour = (params: URLSearchParams, songComes: boolean): void => {
    if (IS_NATIVE_BUILD || !tourBelongsAt(window.location.pathname)) return
    if (params.get('tour') === 'first')
      void startTour({ afterConsent: true, stillWanted: noSongYet })
    else if (!songComes && tourOfferDue()) setTourOffered(true)
  }

  /**
   * `t`, `autoplay`, `sing` and `tour` are consumed by THIS boot: strip them
   * so a refresh or a share of the resulting page does not replay the launch.
   * A `song` that a `session` overrides, or that is not a slug at all, goes
   * too: it names nothing on this page.
   */
  const dropConsumedParams = (
    params: URLSearchParams,
    songStays: boolean,
  ): void => {
    const consumed = ['t', 'autoplay', 'sing', 'tour']
    if (!songStays) consumed.push('song')
    if (!consumed.some((name) => params.has(name))) return
    replaceSearch((now) => {
      for (const name of consumed) now.delete(name)
    })
  }

  onMount(() => {
    // A QR scanned off a receive screen lands here as #/sync:CODE. Catch
    // and consume it first, and make sure the door it needs is on screen.
    const syncLink = takeScannedSyncLink()
    if (syncLink !== null) {
      setScannedSyncCode(syncLink)
      // Deliberately NOT updateRail: showing the door for this scan is
      // not the person choosing a layout, so nothing is persisted.
      setRailCollapsed(false)
    }

    const searchParams = new URLSearchParams(window.location.search)
    const launch = parseKaraokeNightLaunch(searchParams)
    const initialSession = launch.sessionId
    const hasSession = initialSession !== null && initialSession !== ''
    // `session` wins over `song`: an old link keeps meaning what it meant.
    const songLink = hasSession ? null : launch.song
    songLinkPending = songLink !== null
    const bringsSong = songLink !== null || hasSession
    const zen = launch.zen || (bringsSong && touchOpensLyrics())

    // `zen=1` opens the zen stage on a desktop. A phone gets it anyway, so
    // there it changes nothing. The param stays in the URL while zen is on
    // (a refresh, or a copy of the address, keeps it) and goes when the
    // visitor leaves zen (the `karaokeZen` effect above).
    // With a song in the address it goes with the stage, as when the page
    // opens an example.
    const exampleLink =
      songLink !== null || (hasSession && isDemoSessionId(initialSession))
    if (zen && !onPhone()) {
      if (bringsSong) turnZen(true)
      else setKaraokeZen(true)
    }

    greetWithTour(searchParams, hasSession || songLink !== null || launch.sing)
    dropConsumedParams(searchParams, songLink !== null)

    setLinkComing(hasSession || songLink !== null || launch.sing)
    const linkArrived = (): boolean => setLinkComing(false)

    void loadDemoSongs().then(async (list) => {
      batch(() => {
        setDemos(list)
        setDemosLoaded(true)
      })
      if (hasSession && !exampleLink) return
      try {
        // A song the visitor picked before the list came stays on.
        if (lastAsked !== 0) return
        if (hasSession) {
          await restoreFromUrl(initialSession, zen, list, launch)
        } else if (songLink !== null) {
          await stageSongLink(songLink, list, launch)
        } else if (launch.sing) {
          // From the plan's "Sing your first verse", as a tap on "Sing this
          // song" is.
          const opener = list.at(0)
          if (opener !== undefined) await singDemo(opener)
        }
      } finally {
        linkArrived()
      }
    })

    if (hasSession && !exampleLink) {
      void restoreFromUrl(initialSession, zen, undefined, launch).finally(
        linkArrived,
      )
    }

    const handlePopState = () => {
      askedForStage()
      const params = new URLSearchParams(window.location.search)
      const sessionInUrl = params.get('session') ?? songParamSessionId(params)
      if (sessionInUrl !== (activeSong()?.sessionId ?? null)) {
        const { zen } = parseKaraokeNightLaunch(params)
        void restoreFromUrl(sessionInUrl, zen || touchOpensLyrics(), demos())
      }
    }

    window.addEventListener('popstate', handlePopState)
    onCleanup(() => window.removeEventListener('popstate', handlePopState))
  })

  /** A song from the visitor's own list, or a playlist's. The first on an
   *  empty stage opens in the lyrics on a tablet and in the mixer on a
   *  computer, where zen that waits for the song in the address is not for
   *  this one. One that follows another stays in the view on screen, and on a
   *  tablet its Back leads where that song's does. */
  const singOwn = (song: KaraokeSong): void => {
    batch(() => {
      const before = untrack(activeSong)
      const opensLyrics =
        before === null && touchOpensLyrics() && openChosenView()
      setSongWithUrl(
        {
          ...song,
          zenFirst:
            opensLyrics ||
            (touchOpensLyrics() && onZenStage() && pageBehindStage()),
        },
        true,
      )
      if (opensLyrics) replaceSearch((params) => params.set('zen', '1'))
      else if (before === null && zenForSong) turnZen(false)
    })
  }

  /** Starts the first example song, for a song this device can't separate. */
  const singExample = (): (() => void) | undefined =>
    demoIsPlayable(manifest()) ? () => void singDemo(manifest()!) : undefined
  const singDemo = async (md: DemoSongManifest): Promise<void> => {
    if (!demoIsPlayable(md)) return
    const asked = askedForStage()
    // The stage's lyrics controller reads the db on mount and starts an
    // online search when it finds nothing — so the seed must land first.
    await seedDemoLyrics(md)
    if (asked !== lastAsked) return
    trackKaraoke('karaoke_demo_start')
    batch(() => {
      const zenFirst = openChosenView()
      setSongWithUrl(
        {
          sessionId: demoSessionId(md.slug),
          title: `${md.title} · ${md.artist}`,
          stems: md.stems,
          autoPlay: true,
          askMic: !IS_NATIVE_BUILD,
          zenFirst,
        },
        true,
      )
      // As a link's zen=1: a refresh keeps the view.
      if (zenFirst) replaceSearch((params) => params.set('zen', '1'))
    })
  }

  /**
   * The verse a returning singer comes back to, while its song is still
   * offered. The songs arrive after the page does, and the score is there
   * before them. Songs that never arrive leave nothing to beat it with.
   */
  const verseBack = (): VerseBack | null => {
    // Read again each time the stage empties: a verse may have been sung.
    if (activeSong() !== null) return null
    const verse = verseToBeat()
    if (verse === null) return null
    if (!demosLoaded()) return { percent: verse.percent, song: null }
    const md = demos().find((d) => demoSessionId(d.slug) === verse.sessionId)
    if (md === undefined) return null
    return {
      percent: verse.percent,
      song: {
        title: md.title,
        artist: md.artist,
        playable: demoIsPlayable(md),
      },
    }
  }
  const singVerseAgain = (): void => {
    const verse = verseToBeat()
    const md = demos().find((d) => demoSessionId(d.slug) === verse?.sessionId)
    if (md === undefined) return
    if (cameBack()) trackKaraokeSessionOnce('karaoke_back_sing')
    void singDemo(md)
  }
  // Counted for a score from another visit, not for one of a minute ago that
  // the singer sees on their way back to the page. Nor under a link's song,
  // which takes the stage before anybody has read it.
  const sangBefore = entryIntent !== 'vocal-remover' && verseToBeat() !== null
  const cameBack = (): boolean =>
    sangBefore && !sentThisSession('karaoke_verse_scored')
  createEffect(() => {
    if (!linkComing() && verseBack()?.song != null && cameBack()) {
      trackKaraokeSessionOnce('karaoke_back_view')
    }
  })

  /** Whether this demo is the one currently on the stage. */
  const onStage = (demo: DemoSongManifest): boolean =>
    activeSong()?.sessionId === demoSessionId(demo.slug)

  /**
   * Every credit on offer, deduped by source so two songs from the same
   * artist page get one entry.
   *
   * All of them, always — CC BY is not satisfied by crediting the first of
   * two. What changes is how many are *expanded*: the footer shows one and
   * opens the rest, because two full notices laid side by side turned the
   * footer into a wall of small print.
   */
  const credits = createMemo(() => {
    const seen = new Set<string>()
    return demos().filter((d) => {
      const key = `${d.attribution.text}|${d.attribution.url}`
      if (d.attribution.text.trim() === '' || seen.has(key)) return false
      seen.add(key)
      return true
    })
  })

  /**
   * The one credit that stays visible without asking.
   *
   * Whichever song is on stage, when one is — that is the work actually
   * being performed, so its author is the one who must be named. Otherwise
   * the first, with the rest a tap away.
   */
  const leadCredit = createMemo(() => {
    const staged = credits().find(onStage)
    return staged ?? credits()[0] ?? null
  })

  return (
    <div
      class="kn-app mp-dark-stage"
      style={{
        ...background.resolvedStyle(),
        '--kn-alpha': String(stageAlpha()),
      }}
    >
      <header class="kn-topbar">
        <NightMusicImport controller={musicImport} />
        {/* On a phone the wordmark yields to the logo: the topbar has to
            seat the stage picker, the app link and the account chip on one
            line, and eleven tracked-out capitals were the widest thing in
            it. The aria-label keeps the link named when only the mark
            shows. */}
        <a class="kn-brand" href="/" aria-label="MercuryPitch">
          <img
            class="kn-brand-logo"
            src="/favicon.svg"
            alt=""
            width="22"
            height="22"
          />
          <span class="kn-brand-name">MercuryPitch</span>
        </a>
        <span class="kn-topbar-title">Karaoke Night</span>
        <nav class="kn-topbar-links">
          <NightMusicImportButton
            class="kn-bar-btn kn-bar-btn--main"
            onClick={musicImport.open}
          />
          <Show when={activeSong()}>
            <label class="kn-glass" title="Stage transparency">
              <svg viewBox="0 0 24 24" width="14" height="14">
                <path
                  fill="currentColor"
                  d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2v16a8 8 0 0 1 0-16z"
                />
              </svg>
              <input
                ref={leaveRangeOnTv}
                type="range"
                class="kn-glass-slider"
                min={KARAOKE_STAGE_ALPHA.min}
                max={KARAOKE_STAGE_ALPHA.max}
                step={KARAOKE_STAGE_ALPHA.step}
                value={stageAlpha()}
                aria-label="Stage transparency"
                onInput={(e) => updateAlpha(Number(e.currentTarget.value))}
              />
            </label>
            <button
              class="kn-bar-btn kn-bar-btn--icon kn-focus-toggle"
              title="Focus mode: just the stage and a floating control bar (Esc exits)"
              aria-label="Toggle focus mode"
              aria-pressed={karaokeFocus()}
              onClick={() => setKaraokeFocus((v) => !v)}
            >
              <svg
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M15 3h6v6" />
                <path d="M9 21H3v-6" />
                <path d="M21 3l-7 7" />
                <path d="M3 21l7-7" />
              </svg>
            </button>
          </Show>
          {/* Icon-only on a phone: the aria-label carries the name and the
              topbar keeps its one line (the "Stage" text was the second
              widest thing in it after the wordmark). */}
          <PremiumBackgroundPicker
            controller={background}
            label="Stage"
            triggerClass={`kn-bar-btn ${isNarrow() ? 'kn-bar-btn--icon' : ''}`}
            iconOnly={isNarrow()}
          />
          {/* Named for where it goes, not for what it is: this page is a
              door into MercuryPitch and a first-time visitor has no reason
              to know that "the studio" means the rest of the app. The
              label shortens on a phone rather than disappearing, which is
              what it used to do. */}
          <a
            class="kn-bar-btn kn-studio-link"
            href={studioSessionUrl(
              // The demo/opener isn't a real library session, so a session
              // deep-link would open an empty studio. Send it to the studio
              // home instead.
              isDemoSessionId(activeSong()?.sessionId ?? '')
                ? null
                : activeSong()?.sessionId,
            )}
            aria-label="Open the full MercuryPitch app"
            title="Open the full MercuryPitch app: exercises, analysis and your progress"
            onClick={() => trackKaraoke('karaoke_cta_studio')}
          >
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
            <span class="kn-studio-label" aria-hidden="true">
              MercuryPitch app
            </span>
            <span
              class="kn-studio-label kn-studio-label--short"
              aria-hidden="true"
            >
              App
            </span>
          </a>
          <ChunkErrorBoundary label="Your account">
            <Suspense>
              <KaraokeAccount />
            </Suspense>
          </ChunkErrorBoundary>
        </nav>
      </header>

      <div
        class="kn-body"
        classList={{
          'kn-body--staged': activeSong() !== null,
          'kn-body--rail-min': railCollapsed(),
        }}
      >
        {/* Not over a first song's card, which stands where the chip does. */}
        <Show
          when={tourOffered() && firstCard() === null && ownSongMark() === null}
        >
          {/* A chip that cannot load is no loss: the page offers nothing. */}
          <ErrorBoundary fallback={null}>
            <Suspense>
              <KaraokeTourChip
                handedBack={offerHandedBack()}
                onStart={() => {
                  setTourOffered(false)
                  // A tour that could not start hands the offer back, and
                  // the chip is offered again.
                  void startTour({
                    afterConsent: false,
                    stillWanted: noSongYet,
                  }).then((started) => {
                    if (started) return
                    returnTourOffer()
                    if (untrack(activeSong) !== null) return
                    setOfferHandedBack(true)
                    setTourOffered(true)
                  })
                }}
                onDismiss={() => {
                  if (offerHandedBack()) spendTourOffer()
                  setTourOffered(false)
                }}
              />
            </Suspense>
          </ErrorBoundary>
        </Show>
        <aside class="kn-rail" classList={{ 'kn-rail--min': railCollapsed() }}>
          <Show
            when={!railCollapsed()}
            fallback={
              <div class="kn-rail-icons">
                {/* Phones collapse to a single hamburger (see the media query);
                    the icon strip below is the desktop affordance. */}
                <button
                  class="kn-rail-burger"
                  title="Show panel"
                  aria-label={ownSongMark()?.label ?? 'Show panel'}
                  // The one way to Add a song from here, so Merc's last stop
                  // rings it, and the card once the panel is open.
                  data-tour="karaoke.own-song"
                  onClick={openRail}
                >
                  <OwnSongTime />
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    aria-hidden="true"
                  >
                    <path d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
                <button
                  class="kn-rail-icon"
                  title="Show panel"
                  aria-label="Show panel"
                  onClick={() => updateRail(false)}
                >
                  <SidePanelIcon />
                </button>
                <button
                  class="kn-rail-icon"
                  title="Tonight's opener"
                  onClick={() => updateRail(false)}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16">
                    <path
                      fill="currentColor"
                      d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"
                    />
                  </svg>
                </button>
                <button
                  class="kn-rail-icon"
                  title="Add a song"
                  aria-label={ownSongMark()?.label}
                  data-tour="karaoke.own-song"
                  onClick={openRail}
                >
                  <Show
                    when={ownSongMark() !== null}
                    fallback={
                      <svg viewBox="0 0 24 24" width="16" height="16">
                        <path
                          fill="currentColor"
                          d="M12 3l5 5h-3v6h-4V8H7l5-5zM5 19h14v2H5v-2z"
                        />
                      </svg>
                    }
                  >
                    <OwnSongTime />
                  </Show>
                </button>
                <button
                  class="kn-rail-icon"
                  title="Your library"
                  onClick={() => updateRail(false)}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16">
                    <path
                      fill="currentColor"
                      d="M4 6h16v2H4V6zm0 5h16v2H4v-2zm0 5h16v2H4v-2z"
                    />
                  </svg>
                </button>
              </div>
            }
          >
            <div class="kn-rail-top" ref={setRailTop} />
            <button
              class="kn-rail-hide"
              title="Hide panel"
              aria-label="Hide panel"
              onClick={() => updateRail(true)}
            >
              <SidePanelIcon hides />
            </button>
            {/* The opener keeps a full card — it is the one call to action
                a first-time visitor gets. Everything after it collapses
                into a list in the shape of the library below, because ten
                cards would bury the visitor's own songs. */}
            <Show
              when={demos().length > 0}
              fallback={
                <section class="kn-card kn-card--demo">
                  <p class="kn-card-kicker">Tonight's opener</p>
                  <h2>Opener coming soon</h2>
                </section>
              }
            >
              <section class="kn-card kn-card--demo">
                <p class="kn-card-kicker">Tonight's opener</p>
                <h2>{manifest()!.title}</h2>
                <p class="kn-card-sub">{manifest()!.artist}</p>
                {/* The API list is already filtered to playable rows; the
                    shipped manifest is not, so a half-filled one must not
                    offer a button that does nothing. */}
                <Show
                  when={demoIsPlayable(manifest())}
                  fallback={<p class="kn-soon">Opener coming soon</p>}
                >
                  <button
                    class="kn-btn kn-btn--primary"
                    onClick={() => void singDemo(manifest()!)}
                    disabled={onStage(manifest()!)}
                  >
                    {onStage(manifest()!) ? 'On stage now' : 'Sing this song'}
                  </button>
                </Show>
              </section>

              <div class="kn-rail-top" ref={setRailSecond} />
              <Show when={demos().length > 1}>
                <section class="kn-card kn-card--demo">
                  <p class="kn-card-kicker">
                    Also tonight
                    <span class="kn-count-pill">{demos().length - 1}</span>
                  </p>
                  <ul class="kn-library kn-demo-list">
                    <For each={demos().slice(1)}>
                      {(demo) => (
                        <li>
                          <button
                            class="kn-library-song"
                            classList={{
                              'kn-library-song--active': onStage(demo),
                            }}
                            disabled={onStage(demo) || !demoIsPlayable(demo)}
                            title={
                              onStage(demo)
                                ? 'On stage now'
                                : demoIsPlayable(demo)
                                  ? 'Sing this song'
                                  : 'Not ready to sing yet'
                            }
                            onClick={() => void singDemo(demo)}
                          >
                            <Show when={onStage(demo)}>
                              <span class="kn-eq" aria-hidden="true">
                                <i />
                                <i />
                                <i />
                              </span>
                            </Show>
                            <span class="kn-library-title">
                              <span class="kn-demo-name">{demo.title}</span>
                              <span class="kn-demo-artist">{demo.artist}</span>
                            </span>
                            <Show when={!demoIsPlayable(demo)}>
                              <span class="kn-chip">Soon</span>
                            </Show>
                          </button>
                        </li>
                      )}
                    </For>
                  </ul>
                </section>
              </Show>
            </Show>

            {/* A bare <Suspense> renders NOTHING while it waits, so the rail
                was simply blank on first load — no list, no sign it was
                coming. It only fires once now: the panels keep their counts
                on screen across song changes rather than re-suspending. */}
            <ChunkErrorBoundary label="Your songs">
              <Suspense
                fallback={
                  <section class="kn-card kn-rail-loading">
                    <span class="kn-song-spinner" aria-hidden="true" />
                    <p>Loading your songs…</p>
                  </section>
                }
              >
                <KaraokeRailPanels
                  onSing={singOwn}
                  stageBusy={() => activeSong() !== null}
                  activeSessionId={() => activeSong()?.sessionId ?? null}
                  topSlot={railTop}
                  secondSlot={railSecond}
                  takeScannedSyncCode={() => {
                    const code = scannedSyncCode()
                    setScannedSyncCode(null)
                    return code
                  }}
                  onSingExample={singExample()}
                />
              </Suspense>
            </ChunkErrorBoundary>
          </Show>
        </aside>

        <main class="kn-stage">
          <Show
            when={activeSong()}
            keyed
            fallback={
              <KaraokeHero
                intent={entryIntent}
                demoPlayable={demoIsPlayable(manifest())}
                onSingDemo={() => void singDemo(manifest()!)}
                back={verseBack()}
                onSingAgain={singVerseAgain}
                onAddSong={musicImport.open}
              />
            }
          >
            {(song) => (
              <div class="kn-stage-panel">
                <ChunkErrorBoundary label="The stage">
                  <Suspense
                    fallback={
                      <div class="kn-stage-loading">Raising the curtain…</div>
                    }
                  >
                    <KaraokeStageHost
                      importOpen={musicImport.isOpen}
                      registerMusicGuard={setMusicGuard}
                      song={song}
                      onExit={() => setSongWithUrl(null, true)}
                      // Picked on the stage, so its Back leads where this
                      // song's does.
                      onSong={(s) =>
                        setSongWithUrl(
                          { ...s, zenFirst: pageBehindStage() },
                          true,
                        )
                      }
                    />
                  </Suspense>
                </ChunkErrorBoundary>
              </div>
            )}
          </Show>
        </main>
      </div>
      <OwnSongFloat />
      <EntryFaq />
      <footer class="kn-footer">
        {/* Credits as a disclosure rather than a row of notices.

            The collapsed chip is not a placeholder: it carries a complete
            credit — author, link, licence — for the song on stage, so the
            work being performed is always attributed on screen. The panel
            adds the others, which CC BY lets us surface a click away (it
            accepts a link to the required information; this is that, minus
            the trip). Hover or focus on a desk, tap on a phone. */}
        <Show when={leadCredit() !== null}>
          <div
            class="kn-credits"
            classList={{ 'kn-credits--open': creditsOpen() }}
          >
            <button
              type="button"
              class="kn-credits-toggle"
              aria-expanded={creditsOpen()}
              aria-controls="kn-credits-panel"
              onClick={() => setCreditsOpen(!creditsOpen())}
            >
              <Info size={13} />
              <span class="kn-credits-lead">
                <a
                  href={leadCredit()!.attribution.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                >
                  {leadCredit()!.attribution.text}
                </a>{' '}
                <span class="kn-credits-licence">
                  ({leadCredit()!.attribution.license})
                </span>
              </span>
              <Show when={credits().length > 1}>
                <span class="kn-credits-more">+{credits().length - 1}</span>
              </Show>
              <ChevronDown size={12} />
            </button>
            <div
              class="kn-credits-panel"
              id="kn-credits-panel"
              role="group"
              aria-label="Music credits"
            >
              <For each={credits()}>
                {(d) => (
                  <p class="kn-attribution">
                    <span class="kn-attribution-song">{d.title} · </span>
                    <a
                      href={d.attribution.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {d.attribution.text}
                    </a>{' '}
                    <a
                      href={d.attribution.licenseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      ({d.attribution.license})
                    </a>
                  </p>
                )}
              </For>
            </div>
          </div>
        </Show>
        <nav class="kn-footer-links">
          <a href="/" onClick={() => trackKaraoke('karaoke_cta_studio')}>
            MercuryPitch: the full studio
          </a>
          <a href="/mirror">Voice Mirror</a>
          <a
            href="/#/settings/credits"
            onClick={() => trackKaraoke('karaoke_cta_studio')}
          >
            Account &amp; credits
          </a>
        </nav>
      </footer>

      {/* Toast host — the playlist runner and other flows raise notifications
          (e.g. "song unavailable, skipping…"); without this they'd render
          nowhere on the standalone page. */}
      <Notifications />
      {/* The sync dialog + corner chip mount at page scope, not in the
          rail: a transfer must survive the rail collapsing and the
          dialog closing — REQ-SYNC-030. */}
      <SyncHost />
      <VoiceControlHud
        controller={voiceControl}
        onShowCommands={() => setShowVoiceHelp(true)}
      />
      <Show when={showVoiceHelp()}>
        <VoiceCommandsOverlay close={() => setShowVoiceHelp(false)} />
      </Show>
      <Show when={mercurySingOpen()}>
        <ChunkErrorBoundary label="Mercury Sing">
          <Suspense>
            <MercurySingStage />
          </Suspense>
        </ChunkErrorBoundary>
      </Show>
      <ChunkErrorBoundary label="The playlist runner">
        <Suspense>
          <KaraokeNightRuntime
            onSong={singOwn}
            onStage={() => activeSong()?.sessionId ?? null}
            examples={demos}
          />
        </Suspense>
      </ChunkErrorBoundary>
    </div>
  )
}
