// ============================================================
// useHashRouter — binds the URL hash to app state, both directions
// ============================================================
//
// The app has no file-system router. Adding a route is two edits: the shape
// and parser in @/lib/hash-router.ts, then a handler pair here. This hook owns
// the sync loop -- hash changes drive state, and state changes rewrite the
// hash so back/forward and deep links both work. A TAB change pushes a
// history entry (it is a navigation); sub-state within a tab replaces.
//
// Deep links carry sub-state too (settings section, karaoke view, jam room),
// which is why the deps object is wider than "which tab".

import type { Accessor, Setter } from 'solid-js'
import { batch, createEffect, createSignal, onCleanup, onMount } from 'solid-js'
import type { UvrView } from '@/components/UvrPanel'
import { setSharedRunRequest, sharedRunRequest, } from '@/features/community/shared-run-link'
import type { ActiveTab } from '@/features/tabs/constants'
import { TAB_COMMUNITY, TAB_COMPOSE, TAB_EXERCISES, TAB_JAM, TAB_KARAOKE, TAB_SETTINGS, TAB_SINGING, } from '@/features/tabs/constants'
import type { HashRoute } from '@/lib/hash-router'
import { buildHash, parseHash, pushHash, replaceHash } from '@/lib/hash-router'
import { isLocalSaveNavigationLocked } from '@/lib/local-save-navigation-lock'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { openSingingSheet } from '@/stores/singing-sheet-store'
import { setSyncCodeToJoin } from '@/stores/sync-store'
import type { AdminSection, SettingsSection } from '@/stores/ui-store'
import { setCreditCostGuideRequested, setDeviceLinkCode, } from '@/stores/ui-store'

export interface UseHashRouterDeps {
  // Route handlers (hash → state)
  // Plain-value setter: the store wraps the raw signal setter with the
  // tab-transition cleanup hook, so it is no longer a Solid Setter.
  setActiveTab: (tab: ActiveTab) => void
  /**
   * Lets the mounted tab veto a hash-driven departure before route-specific
   * state is mutated. The callback may resolve asynchronously through an
   * in-app confirmation dialog.
   */
  requestActiveTabChange?: (
    tab: ActiveTab,
    onResolved: (accepted: boolean) => void,
  ) => void
  setInitialUvrView: Setter<UvrView | null>
  setInitialUvrSessionId: Setter<string | null>
  setActiveUvrSessionId: Setter<string | null>
  openLearningWalkthrough: () => void
  openWalkthroughChapter: (id: string) => void
  startWalkthrough: (sectionIds?: string[]) => void
  setShowGuideSelection: Setter<boolean>
  setJamRoomToJoin: Setter<string | null>
  dismissWelcome: () => void
  handleShareMelody: (payload: string) => void
  handleShareExercise: (payload: string) => void
  handleShareRoutine: (payload: string) => void
  handleShareFallback: (shareType: string, shareId: string) => void
  handleShareShort: (shortId: string) => void
  /** Return from Stripe checkout — toast + balance refresh happen here;
   *  the route itself lands on Settings -> Credits. */
  handleBillingReturn: (
    outcome: 'success' | 'cancel',
    kind: 'credits' | 'donation',
  ) => void
  /** Open Settings with a specific sub-tab (deep links + billing return). */
  openSettingsSection: (section: SettingsSection) => void
  /** Handle #/login[?return=...] arrival (opens AuthModal when signed out). */
  openLoginRoute?: (returnTo: string | null) => void
  /** Current Settings sub-tab — synced into #/settings/<slug>. */
  settingsSection: Accessor<SettingsSection>
  /** Open the owner-only Content Studio at a specific authoring section. */
  openAdminContent: (section: AdminSection) => boolean
  /** Close the Content Studio when browser navigation leaves /admin. */
  closeAdminContent: () => boolean
  /** Whether the studio is open (keeps tab→hash sync off its route). */
  showAdminContentStudio: Accessor<boolean>
  /** Current studio section, used to restore a cancelled history navigation. */
  adminContentSection: Accessor<AdminSection>
  /** Open the password-reset page (token from the emailed link, or null
   *  for the bare request-a-link form). */
  openResetPassword: (token: string | null) => void
  /** Whether that page is open (keeps the tab→hash sync off it). */
  showResetPassword: Accessor<boolean>
  /** Close reset UI whenever browser navigation leaves its route. */
  closeResetPassword: () => void
  /** Replay the First Light Map (#/map). */
  openOnboardingMap: () => void
  /** Open the plan layer (#/plan). */
  openPlan: () => void
  /** Close it whenever browser navigation leaves its route. */
  closePlan: () => void
  /** Whether the layer is open (keeps the tab-to-hash sync off its route). */
  planOpen: Accessor<boolean>
  /** Open or close the route-backed Voice Mirror constellation surface. */
  setVoiceConstellationOpen: (open: boolean) => void
  /** Keep state-to-hash sync from erasing the constellation deep link. */
  voiceConstellationOpen: Accessor<boolean>
  /** Open or close the route-backed What's New release page. */
  setWhatsNewOpen: (open: boolean) => void
  /** Keep state-to-hash sync from erasing the What's New deep link. */
  whatsNewOpen: Accessor<boolean>

  // State signals (state → hash)
  activeTab: Accessor<ActiveTab>
  activeUvrView: Accessor<UvrView>
  activeUvrSessionId: Accessor<string | null>
  showSelection: Accessor<boolean>
  walkthroughModalOpen: Accessor<boolean>
  showGuideSelection: Accessor<boolean>
  selectedWalkthrough: Accessor<string | null>
}

/**
 * The plan layer follows its route: up at #/plan, closed on every other. It is
 * inert under the native build, like the map: the layer is folded out of it,
 * and opening it there would leave a surface up with nothing on screen. The
 * welcome goes first, or a first-ever visitor on this address gets First Light
 * and the layer together. A function of its own, so the route table in
 * applyRoute does not grow a branch for it.
 *
 * Order at boot: the first dispatch runs in this router's `onMount`, and it
 * closes a layer that was opened earlier during the mount, as it does on every
 * address but this one. So anything that opens the layer other than this route
 * (a takeover, a Home card) opens it after that dispatch, not before it.
 * plan-layer-host.ts says the same on the other side.
 */
function followPlanRoute(route: HashRoute, deps: UseHashRouterDeps): void {
  if (route.type !== 'plan') deps.closePlan()
  else if (!IS_NATIVE_BUILD) {
    deps.dismissWelcome()
    deps.openPlan()
  }
}

function followLoginRoute(route: HashRoute, deps: UseHashRouterDeps): void {
  if (route.type !== 'login') return
  deps.dismissWelcome()
  deps.openSettingsSection('account')
  if (IS_NATIVE_BUILD) {
    replaceHash({ type: 'tab', tab: deps.activeTab() })
    return
  }
  deps.setActiveUvrSessionId(null)
  deps.openLoginRoute?.(route.returnTo)
  replaceHash({ type: 'settings-section', section: 'account' })
}

/** A numbering id for the position stamps of one page load. */
const newEpoch = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export function useHashRouter(deps: UseHashRouterDeps): void {
  let hashSyncing = false
  let lastAcceptedHash = ''
  /**
   * Every history entry the router accepts carries its position in
   * history.state, so a vetoed Back or Forward can be undone by travelling
   * back to the accepted entry. Rewriting the entry the browser had moved
   * to -- the previous page's -- turned it into a duplicate of the current
   * screen: the next Back landed on the same page, and the real previous
   * one was a step further away for every veto.
   */
  let acceptedIndex: number | null = null
  /**
   * The numbering the stamps belong to. Stamps survive a reload in
   * history.state, and a few surfaces rewrite entries with a null state;
   * a position read against another load's numbering would send go()
   * the wrong way, so only stamps of this numbering count, and the
   * numbering starts afresh from any entry the router cannot place.
   */
  let epoch = newEpoch()
  /** Set once the first route of this load has been accepted. */
  let acceptedOnce = false
  /**
   * The URL the last popstate landed on, until the hashchange after it.
   * It is meant to tell an entry the user came back to from one a link
   * has just created -- history.length cannot, since a push after Back
   * truncates the forward entries and the length stays put. But a browser
   * fires popstate for a link or a typed address as well as for Back and
   * Forward, with the URL already updated, and the hashchange after it in
   * a task of its own; only pushState and replaceState fire neither. So
   * in a browser every hashchange reads as a return here, and an entry a
   * link created goes unplaced: a veto there rewrites it.
   */
  let traversedTo: string | null = null
  /**
   * A move the browser has made to an address the router has not
   * accepted, until its hashchange hands it over. Anything that runs in
   * the gap after the popstate -- a lazy import landing, as the plan
   * store's does at boot -- can rerun the state-to-hash syncs, and a sync
   * would write the screen still showing over the address just moved to.
   * The hashchange then reads that write, and the move is lost: a #/map
   * link left First Light on its first beat. So the syncs hold off while
   * this is set. A popstate with no hashchange behind it (two entries
   * with the same hash) must not hold them off for good, so the hold
   * also ends at a timer set from a timer the popstate set: the
   * hashchange is queued as the popstate's dispatch ends, so it is
   * already in the queue when that second timer is set.
   */
  let unreadMove: object | null = null
  /** A traversal the router asked for is under way; the hashchange it
   *  fires is the accepted route coming back, not a navigation. */
  let restoring = false
  // The state→hash sync effects must not run until the initial route has been
  // restored from the URL on mount — otherwise the default tab (singing) would
  // overwrite the preserved hash (e.g. #/piano) before it's read, sending every
  // reload back to Singing.
  const [initialized, setInitialized] = createSignal(false)

  const routeDestinationTab = (route: HashRoute): ActiveTab | null => {
    if (route.type === 'tab') return route.tab
    if (route.type === 'singing-sheet') return TAB_SINGING
    if (
      route.type === 'shared-result' ||
      (route.type === 'share-fallback' && route.shareType === 'session')
    )
      return TAB_COMMUNITY
    if (route.type === 'share-load') {
      return route.shareType === 'melody' ? TAB_COMPOSE : TAB_EXERCISES
    }
    if (
      route.type === 'uvr-upload' ||
      route.type === 'uvr-sing' ||
      route.type === 'uvr-session' ||
      route.type === 'uvr-session-mixer' ||
      route.type === 'sync-room'
    ) {
      return TAB_KARAOKE
    }
    if (route.type === 'jam-room') return TAB_JAM
    // Natively Settings is a screen the shell pushes over the current tab,
    // so a section link has no tab to go to (see applyRoute).
    if (
      ((route.type === 'settings-section' || route.type === 'login') &&
        !IS_NATIVE_BUILD) ||
      route.type === 'billing-return'
    ) {
      return TAB_SETTINGS
    }
    return null
  }

  const applyRoute = (route: HashRoute) => {
    hashSyncing = true
    if (
      route.type !== 'admin' &&
      deps.showAdminContentStudio() &&
      !deps.closeAdminContent()
    ) {
      replaceHash({
        type: 'admin',
        section: deps.adminContentSection(),
      })
      hashSyncing = false
      return
    }
    if (route.type === 'admin' && !deps.openAdminContent(route.section)) {
      replaceHash({
        type: 'admin',
        section: deps.adminContentSection(),
      })
      hashSyncing = false
      return
    }
    // Route-owned surfaces update only after guarded Admin navigation accepts
    // the destination. A veto restores /admin with replaceState (no
    // hashchange), so opening anything before this point would stack it over
    // unsaved owner work forever.
    deps.setVoiceConstellationOpen(route.type === 'voice-constellation')
    deps.setWhatsNewOpen(route.type === 'whats-new')
    const resultRequest =
      route.type === 'shared-result'
        ? { kind: 'payload' as const, payload: route.payload }
        : route.type === 'share-fallback' && route.shareType === 'session'
          ? { kind: 'public' as const, id: route.shareId }
          : null
    setSharedRunRequest(resultRequest)
    if (route.type !== 'reset-password') deps.closeResetPassword()
    followPlanRoute(route, deps)
    followLoginRoute(route, deps)
    if (resultRequest) {
      deps.dismissWelcome()
      deps.setActiveTab(TAB_COMMUNITY)
    } else if (route.type === 'tab') {
      deps.setActiveTab(route.tab)
      deps.setActiveUvrSessionId(null)
    } else if (route.type === 'singing-sheet') {
      deps.setActiveTab(TAB_SINGING)
      deps.setActiveUvrSessionId(null)
      openSingingSheet(route.key, route.scale)
      // One-shot, like the cost guide below: the entry keeps the bare tab,
      // so a reload or a Back to it is a plain visit to Singing, in the
      // view and the key the singer has by then.
      replaceHash({ type: 'tab', tab: TAB_SINGING })
    } else if (route.type === 'uvr-upload') {
      deps.setActiveTab(TAB_KARAOKE)
      deps.setInitialUvrView('upload')
      deps.setActiveUvrSessionId(null)
    } else if (route.type === 'uvr-sing') {
      deps.setActiveTab(TAB_KARAOKE)
      deps.setInitialUvrView('shazam-listen')
      deps.setActiveUvrSessionId(null)
    } else if (route.type === 'uvr-session') {
      // One batch: UvrPanel's deep-link effect keys on the session id, and an
      // unbatched write sequence runs it against whichever view value is still
      // standing — the mixer request would be read as the previous view.
      batch(() => {
        deps.setActiveTab(TAB_KARAOKE)
        deps.setInitialUvrSessionId(route.sessionId)
        deps.setInitialUvrView('results')
        deps.setActiveUvrSessionId(route.sessionId)
      })
    } else if (route.type === 'uvr-session-mixer') {
      batch(() => {
        deps.setActiveTab(TAB_KARAOKE)
        deps.setInitialUvrSessionId(route.sessionId)
        deps.setInitialUvrView('mixer')
        deps.setActiveUvrSessionId(route.sessionId)
      })
    } else if (route.type === 'share-load') {
      if (route.shareType === 'melody') deps.handleShareMelody(route.payload)
      else if (route.shareType === 'exercise')
        deps.handleShareExercise(route.payload)
      else if (route.shareType === 'routine')
        deps.handleShareRoutine(route.payload)
    } else if (route.type === 'share-short') {
      deps.handleShareShort(route.shortId)
    } else if (route.type === 'share-fallback') {
      deps.handleShareFallback(route.shareType, route.shareId)
    } else if (route.type === 'learn') {
      deps.openLearningWalkthrough()
    } else if (route.type === 'learn-chapter') {
      deps.openWalkthroughChapter(route.chapterId)
    } else if (route.type === 'guide') {
      deps.setShowGuideSelection(true)
    } else if (route.type === 'onboarding-map') {
      // Inert under the native build: First Light is folded out of it, and
      // opening its map there left flowOpen() true with nothing on screen.
      if (!IS_NATIVE_BUILD) {
        deps.dismissWelcome()
        deps.openOnboardingMap()
      }
    } else if (route.type === 'voice-constellation') {
      // The state write above is the route action. The underlying tab remains
      // mounted so closing the portalled surface returns to the exact context.
    } else if (route.type === 'whats-new') {
      // Same shape as the constellation: the state write above IS the route
      // action, and the tab underneath stays where the reader left it.
    } else if (route.type === 'jam-room') {
      deps.dismissWelcome()
      deps.setActiveTab(TAB_JAM)
      deps.setJamRoomToJoin(route.roomId)
    } else if (route.type === 'sync-room') {
      // Scanned off the receiving device's screen. The songs live in the
      // Karaoke tab, so that is where the sender has to land.
      deps.dismissWelcome()
      deps.setActiveTab(TAB_KARAOKE)
      setSyncCodeToJoin(route.code)
    } else if (route.type === 'device-link') {
      // Scanned off a TV asking to be signed in. This only raises the
      // question; the dialog still has to be confirmed, and it will say
      // so if nobody is signed in on this phone.
      deps.dismissWelcome()
      setDeviceLinkCode(route.code)
    } else if (route.type === 'guide-start') {
      const sectionIds =
        route.sectionId === 'all' ? undefined : [route.sectionId]
      deps.startWalkthrough(sectionIds)
    } else if (route.type === 'settings-section') {
      deps.dismissWelcome()
      deps.openSettingsSection(route.section)
      if (IS_NATIVE_BUILD) {
        // The shell pushed Settings over the tab the link was on, and that
        // tab is still showing. Its address goes back in: left on
        // #/settings/..., the same link could not open Settings a second
        // time, because an address that does not change fires nothing.
        replaceHash({ type: 'tab', tab: deps.activeTab() })
      } else {
        deps.setActiveUvrSessionId(null)
        if (route.open === 'costs') {
          // Karaoke Night's "what a song costs": the guide opens itself and
          // scrolls into view once pricing has loaded.
          setCreditCostGuideRequested(true)
          // One-shot, like the billing return below: the entry keeps the
          // bare section, so a reload or a Back to it is a plain visit.
          replaceHash({ type: 'settings-section', section: route.section })
        }
      }
    } else if (route.type === 'admin') {
      deps.dismissWelcome()
    } else if (route.type === 'reset-password') {
      // Emailed link landing — the welcome overlay must not cover the form.
      deps.dismissWelcome()
      deps.openResetPassword(route.token)
    } else if (route.type === 'billing-return') {
      deps.dismissWelcome()
      deps.openSettingsSection('credits')
      deps.setActiveUvrSessionId(null)
      deps.handleBillingReturn(route.outcome, route.kind ?? 'credits')
      // Clean the one-shot return hash so a reload can't re-fire the toast
      // (the tab-sync effect is muted by hashSyncing here). replaceState
      // fires no hashchange, so this can't loop.
      replaceHash({ type: 'settings-section', section: 'credits' })
    }
    hashSyncing = false
  }

  const stampedIndex = (): number | null => {
    const state = window.history.state as {
      routeIndex?: unknown
      routeEpoch?: unknown
    } | null
    if (state?.routeEpoch !== epoch) return null
    return typeof state.routeIndex === 'number' ? state.routeIndex : null
  }

  const stampEntry = (position: number): number => {
    const state: unknown = window.history.state
    const carried = typeof state === 'object' && state !== null ? state : {}
    window.history.replaceState(
      { ...carried, routeIndex: position, routeEpoch: epoch },
      '',
      window.location.href,
    )
    return position
  }

  /** Where the current entry sits, stamping it when it is new. Null for
   *  an entry the router cannot place (one from before the stamps, or
   *  one whose stamp was lost); a veto there falls back to rewriting. */
  /** Number afresh from the current entry: see `epoch`. */
  const restartNumbering = (): number => {
    epoch = newEpoch()
    return stampEntry(0)
  }

  const positionOfCurrentEntry = (): number | null => {
    const stamped = stampedIndex()
    if (stamped !== null) return stamped
    if (!acceptedOnce) return restartNumbering()
    // Revisited, and carrying no stamp of this numbering: cannot be placed.
    return null
  }

  /**
   * Place the entry a navigation has just created (a link, a hash
   * assignment), before the guard sees it, so a veto can travel back from
   * it instead of rewriting it. Right after the accepted entry -- or the
   * start of a new numbering when that one could not be placed.
   */
  const placeArrivedEntry = (): void => {
    if (stampedIndex() !== null) return
    if (acceptedIndex === null) restartNumbering()
    else stampEntry(acceptedIndex + 1)
  }

  const acceptRoute = (route: HashRoute): void => {
    applyRoute(route)
    lastAcceptedHash = window.location.hash
    acceptedIndex = positionOfCurrentEntry()
    acceptedOnce = true
  }

  const restoreAcceptedHash = (): void => {
    const vetoed = stampedIndex()
    if (acceptedIndex !== null && vetoed !== null && vetoed !== acceptedIndex) {
      restoring = true
      window.history.go(acceptedIndex - vetoed)
      return
    }
    if (lastAcceptedHash !== '') {
      window.history.replaceState(window.history.state, '', lastAcceptedHash)
    } else {
      replaceHash({ type: 'tab', tab: deps.activeTab() })
    }
    // The rewrite made this entry the accepted one; the router stands
    // wherever it is placed, if it is placed at all.
    acceptedIndex = stampedIndex()
  }

  const dispatchRoute = (route: HashRoute) => {
    const routeDestination = routeDestinationTab(route)
    const destination = routeDestination ?? deps.activeTab()
    if (
      route.type !== 'unknown' &&
      deps.requestActiveTabChange !== undefined &&
      (isLocalSaveNavigationLocked() ||
        (routeDestination !== null && routeDestination !== deps.activeTab()))
    ) {
      // Hold state-to-hash syncing while an in-app leave confirmation is open.
      // Nothing route-specific is mutated until the mounted surface accepts.
      hashSyncing = true
      deps.requestActiveTabChange(destination, (accepted) => {
        if (!accepted) {
          restoreAcceptedHash()
          hashSyncing = false
          return
        }
        acceptRoute(route)
      })
      return
    }
    acceptRoute(route)
  }

  const onHashChange = () => {
    restoring = false
    unreadMove = null
    const traversed = traversedTo === window.location.href
    traversedTo = null
    // Standing on the accepted entry again -- the traversal the router
    // asked for after a veto, or the user coming back from a forward entry
    // the router never accepted. Its route is the one already applied, so
    // there is nothing to dispatch; and a panel may have rewritten this
    // entry's hash behind the router, so the hash is no guide. Recognised
    // by the stamp alone: browsers fire hashchange in a task of its own
    // after popstate, so no flag set around the traversal can be trusted
    // to still be up when the hashchange arrives.
    if (acceptedIndex !== null && stampedIndex() === acceptedIndex) return
    if (!traversed) placeArrivedEntry()
    dispatchRoute(parseHash(window.location.hash))
  }

  /** Hold the syncs off until this move's hashchange: see `unreadMove`. */
  const holdForMove = (): void => {
    if (window.location.hash === lastAcceptedHash) return
    const move = {}
    unreadMove = move
    setTimeout(() => {
      setTimeout(() => {
        if (unreadMove === move) unreadMove = null
      })
    })
  }

  const onPopState = () => {
    traversedTo = window.location.href
    holdForMove()
    if (!restoring) return
    // The traversal has landed. The hashchange, when the hashes differ,
    // follows in its own task; the sync effects may run again from here,
    // unless the move itself is unread (holdForMove).
    queueMicrotask(() => {
      restoring = false
    })
  }

  onMount(() => {
    lastAcceptedHash = window.location.hash
    dispatchRoute(parseHash(window.location.hash))
    setInitialized(true)
    window.addEventListener('hashchange', onHashChange)
    window.addEventListener('popstate', onPopState)
  })

  onCleanup(() => {
    window.removeEventListener('hashchange', onHashChange)
    window.removeEventListener('popstate', onPopState)
    setSharedRunRequest(null)
  })

  /**
   * The tab the URL was last synced to.
   *
   * Every sync used replaceHash, which OVERWRITES the current history
   * entry — so ten tab changes left one entry and Back walked straight
   * off the site instead of returning to the previous tab. Changing tab
   * is a navigation and gets its own entry; changing sub-state within a
   * tab (a UVR view, a settings section) keeps replacing, so Back does
   * not have to be pressed five times to leave one screen.
   */
  let lastSyncedTab: string | null = null

  const syncHash = (route: HashRoute, tab: string): void => {
    const expectedHash = `#${buildHash(route)}`
    if (window.location.hash !== expectedHash) {
      if (lastSyncedTab !== null && lastSyncedTab !== tab) {
        const current = acceptedIndex
        pushHash(route)
        // A new entry, right after the one the router was on -- or a fresh
        // numbering, when that one could not be placed.
        acceptedIndex =
          current === null ? restartNumbering() : stampEntry(current + 1)
      } else {
        replaceHash(route)
        acceptedIndex = stampedIndex() ?? acceptedIndex
      }
    }
    lastAcceptedHash = window.location.hash
    lastSyncedTab = tab
  }

  // Sync activeTab + UvrPanel state → URL hash
  createEffect(() => {
    // Read every tracked signal BEFORE any early return: Solid re-collects
    // dependencies per run, so bailing out first (e.g. while hashSyncing is
    // set during a dispatch) would drop the activeTab subscription and leave
    // the effect dormant — the URL then goes stale on the next tab change
    // (seen with the App Mode guard redirecting away from a deep link).
    const tab = deps.activeTab()
    const view = deps.activeUvrView()
    const sessionId = deps.activeUvrSessionId()
    const settingsSection = deps.settingsSection()
    const resultRequest = sharedRunRequest()
    const surfaceOpen =
      deps.showSelection() ||
      deps.walkthroughModalOpen() ||
      deps.showGuideSelection() ||
      deps.showAdminContentStudio() ||
      deps.showResetPassword() ||
      deps.voiceConstellationOpen() ||
      deps.whatsNewOpen() ||
      deps.planOpen()
    if (!initialized() || hashSyncing || restoring || unreadMove !== null)
      return
    if (resultRequest) {
      if (tab === TAB_COMMUNITY) {
        lastSyncedTab = tab
        return
      }
      setSharedRunRequest(null)
    }
    if (surfaceOpen) return
    if (tab === TAB_SETTINGS) {
      // Settings carries its sub-tab in the URL (#/settings/<slug>) so each
      // section is deep-linkable.
      const route: HashRoute = {
        type: 'settings-section',
        section: settingsSection,
      }
      syncHash(route, tab)
      return
    }
    if (tab !== TAB_KARAOKE) {
      syncHash({ type: 'tab', tab }, tab)
      return
    }
    let route: HashRoute
    if (view === 'results' && sessionId !== null) {
      route = { type: 'uvr-session', sessionId }
    } else if (view === 'mixer' && sessionId !== null) {
      route = { type: 'uvr-session-mixer', sessionId }
    } else if (view === 'shazam-listen') {
      // Deep-linkable so "shazam sing" can be spoken from anywhere, and so
      // the listener survives a reload instead of dropping back to Upload.
      route = { type: 'uvr-sing' }
    } else {
      route = { type: 'uvr-upload' }
    }
    syncHash(route, tab)
  })

  // Sync walkthrough/guide state → URL hash
  createEffect(() => {
    // Same read-before-bail rule as above.
    const modalOpen = deps.walkthroughModalOpen()
    const walkthroughId = deps.selectedWalkthrough()
    const selectionOpen = deps.showSelection()
    const guideOpen = deps.showGuideSelection()
    const constellationOpen = deps.voiceConstellationOpen()
    if (
      !initialized() ||
      hashSyncing ||
      restoring ||
      unreadMove !== null ||
      constellationOpen
    ) {
      return
    }
    if (modalOpen && walkthroughId !== null) {
      const expectedHash = `#/learn/${walkthroughId}`
      if (window.location.hash !== expectedHash) {
        replaceHash({ type: 'learn-chapter', chapterId: walkthroughId })
      }
    } else if (selectionOpen) {
      const expectedHash = '#/learn'
      if (window.location.hash !== expectedHash) {
        replaceHash({ type: 'learn' })
      }
    } else if (guideOpen) {
      const expectedHash = '#/guide'
      if (window.location.hash !== expectedHash) {
        replaceHash({ type: 'guide' })
      }
    }
  })
}
