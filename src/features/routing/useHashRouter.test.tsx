// ============================================================
// useHashRouter tests — every route the hook owns, and its guards
// ============================================================
//
// Past TESTING.md's 600 lines because one hook owns every route and both
// directions of the sync, and every case mounts it through the one fixture
// below: split by route family, the fixture and its mocks would be copied
// into each part.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { UvrView } from '@/components/UvrPanel'
import { sharedRunRequest } from '@/features/community/shared-run-link'
import { useHashRouter } from '@/features/routing/useHashRouter'
import type { ActiveTab } from '@/features/tabs/constants'
import { TAB_COMMUNITY, TAB_COMPOSE, TAB_HOME, TAB_KARAOKE, TAB_PROGRESS, TAB_SETTINGS, TAB_SINGING, TAB_VOICE_HISTORY, } from '@/features/tabs/constants'
import { acquireLocalSaveNavigationLock } from '@/lib/local-save-navigation-lock'
import type * as NativeBuild from '@/lib/native-build'
import { CommunityPage } from '@/pages/CommunityPage'
import { keyName, setKeyName, setScaleType } from '@/stores/app-store'
import { resetAddressedSheetKey } from '@/stores/singing-sheet-store'
import type { AdminSection } from '@/stores/ui-store'
import { adminContentSection, creditCostGuideRequested, registerAdminContentCloseGuard, requestAdminContentSection, requestCloseAdminContentStudio, setAdminContentSection, setCreditCostGuideRequested, setShowAdminContentStudio, setSingingSheetView, showAdminContentStudio, singingSheetView, } from '@/stores/ui-store'

// The build flag, per case: the route table is shared, and one route must be
// inert under the native build.
const build = vi.hoisted(() => ({ native: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))
vi.mock('@/components/CommunityShare', () => ({
  CommunityShare: () => <p>Community board</p>,
}))

function mountRouter(options: {
  closeAdminContent: () => boolean
  openAdminContent?: (section: AdminSection) => boolean
  adminContentSection?: AdminSection
  showAdminContentStudio?: boolean
  showSelection?: boolean
  selectedWalkthrough?: string | null
  activeTab?: ActiveTab
  reactiveActiveTab?: boolean
  renderCommunityPage?: boolean
  activeUvrView?: UvrView
  activeUvrSessionId?: string | null
  requestActiveTabChange?: (
    tab: ActiveTab,
    onResolved: (accepted: boolean) => void,
  ) => void
  /**
   * A signal both address syncs read and whose change leaves their answers
   * as they were: a store landing late, as the plan host's does at boot.
   */
  landing?: () => unknown
}) {
  const [activeTab, updateActiveTab] = createSignal(
    options.activeTab ?? 'singing',
  )
  const setActiveTab = vi.fn((tab: ActiveTab) => {
    if (options.reactiveActiveTab === true) updateActiveTab(tab)
  })
  const requestActiveTabChange = vi.fn(
    options.requestActiveTabChange ??
      ((_tab: ActiveTab, onResolved: (accepted: boolean) => void) =>
        onResolved(true)),
  )
  const openAdminContent = vi.fn(options.openAdminContent ?? (() => true))
  const closeAdminContent = vi.fn(options.closeAdminContent)
  const closeResetPassword = vi.fn()
  const setVoiceConstellationOpen = vi.fn<(open: boolean) => void>()
  const handleShareMelody = vi.fn()
  const setInitialUvrView = vi.fn()
  const openOnboardingMap = vi.fn()
  const openPlan = vi.fn()
  const closePlan = vi.fn()
  const dismissWelcome = vi.fn()
  const openSettingsSection = vi.fn(() => {
    if (options.reactiveActiveTab === true && !build.native) {
      updateActiveTab(TAB_SETTINGS)
    }
  })
  const openLoginRoute = vi.fn()
  const setActiveUvrSessionId = vi.fn()

  const Fixture = () => {
    const [voiceConstellationOpen, setVoiceOpen] = createSignal(false)
    const [whatsNewOpen, setWhatsNewOpen] = createSignal(false)
    const [planOpen, setPlanOpen] = createSignal(false)
    useHashRouter({
      setActiveTab,
      requestActiveTabChange,
      setInitialUvrView,
      setInitialUvrSessionId: vi.fn(),
      setActiveUvrSessionId,
      openLearningWalkthrough: vi.fn(),
      openWalkthroughChapter: vi.fn(),
      startWalkthrough: vi.fn(),
      setShowGuideSelection: vi.fn(),
      setJamRoomToJoin: vi.fn(),
      dismissWelcome,
      handleShareMelody,
      handleShareExercise: vi.fn(),
      handleShareRoutine: vi.fn(),
      handleShareFallback: vi.fn(),
      handleShareShort: vi.fn(),
      handleBillingReturn: vi.fn(),
      openSettingsSection,
      openLoginRoute,
      settingsSection: () => 'account',
      openAdminContent,
      closeAdminContent,
      showAdminContentStudio: () => options.showAdminContentStudio ?? true,
      openResetPassword: vi.fn(),
      showResetPassword: () => false,
      closeResetPassword,
      openOnboardingMap,
      openPlan: () => {
        setPlanOpen(true)
        openPlan()
      },
      closePlan: () => {
        setPlanOpen(false)
        closePlan()
      },
      planOpen: () => {
        options.landing?.()
        return planOpen()
      },
      setVoiceConstellationOpen: (open) => {
        setVoiceOpen(open)
        setVoiceConstellationOpen(open)
      },
      voiceConstellationOpen,
      setWhatsNewOpen,
      whatsNewOpen,
      adminContentSection: () => options.adminContentSection ?? 'exercises',
      activeTab,
      activeUvrView: () => options.activeUvrView ?? 'upload',
      activeUvrSessionId: () => options.activeUvrSessionId ?? null,
      showSelection: () => options.showSelection ?? false,
      walkthroughModalOpen: () => false,
      showGuideSelection: () => false,
      selectedWalkthrough: () => {
        options.landing?.()
        return options.selectedWalkthrough ?? null
      },
    })
    return options.renderCommunityPage === true ? <CommunityPage /> : null
  }

  render(() => <Fixture />)
  return {
    closeAdminContent,
    openAdminContent,
    setActiveTab,
    requestActiveTabChange,
    setVoiceConstellationOpen,
    closeResetPassword,
    handleShareMelody,
    setInitialUvrView,
    openOnboardingMap,
    openPlan,
    closePlan,
    dismissWelcome,
    openSettingsSection,
    openLoginRoute,
    setActiveUvrSessionId,
  }
}

describe('shared practice-result links', () => {
  it('returns from the actual result button through a browser hash navigation', async () => {
    history.replaceState(null, '', '#/result/invalid-payload')
    mountRouter({
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      reactiveActiveTab: true,
      renderCommunityPage: true,
      activeTab: TAB_COMMUNITY,
    })
    await screen.findByText(/This shared result is unavailable/)
    fireEvent.click(screen.getByRole('button', { name: 'Back to Community' }))
    await screen.findByText('Community board')
    expect(window.location.hash).toBe('#/community')
    expect(sharedRunRequest()).toBeNull()
    expect(
      screen.queryByRole('region', { name: 'Shared practice result' }),
    ).toBeNull()
  })

  it('opens a legacy public result in Community and preserves its address', async () => {
    history.replaceState(null, '', '#/share?type=session&id=public-run')
    const router = mountRouter({
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      reactiveActiveTab: true,
      activeTab: TAB_PROGRESS,
    })
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_COMMUNITY),
    )
    expect(router.requestActiveTabChange).toHaveBeenCalledWith(
      TAB_COMMUNITY,
      expect.any(Function),
    )
    expect(window.location.hash).toBe('#/share?type=session&id=public-run')
    expect(sharedRunRequest()).toEqual({ kind: 'public', id: 'public-run' })
    router.setActiveTab(TAB_PROGRESS)
    await waitFor(() => expect(window.location.hash).toBe('#/progress'))
    expect(sharedRunRequest()).toBeNull()
  })

  it('preserves a payload result route and clears it when navigating back to the board', async () => {
    history.replaceState(null, '', '#/result/invalid-payload')
    mountRouter({
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      reactiveActiveTab: true,
      activeTab: TAB_PROGRESS,
    })
    await waitFor(() =>
      expect(sharedRunRequest()).toEqual({
        kind: 'payload',
        payload: 'invalid-payload',
      }),
    )
    expect(window.location.hash).toBe('#/result/invalid-payload')
    history.pushState(null, '', '#/community')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    await waitFor(() => expect(sharedRunRequest()).toBeNull())
    expect(window.location.hash).toBe('#/community')
  })

  it('does not open a result when the current surface rejects navigation', () => {
    history.replaceState(null, '', '#/share?type=session&id=public-run')
    const router = mountRouter({
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      reactiveActiveTab: true,
      activeTab: TAB_PROGRESS,
      requestActiveTabChange: (_tab, done) => done(false),
    })
    expect(router.requestActiveTabChange).toHaveBeenCalledWith(
      TAB_COMMUNITY,
      expect.any(Function),
    )
    expect(router.setActiveTab).not.toHaveBeenCalled()
    expect(sharedRunRequest()).toBeNull()
  })
})

describe('the Settings section route', () => {
  afterEach(() => {
    build.native = false
    setCreditCostGuideRequested(false)
  })

  it('opens the Settings tab on the web, leaving the address on it', async () => {
    history.replaceState(null, '', '#/settings/account')

    const router = mountRouter({
      closeAdminContent: () => true,
      activeTab: TAB_PROGRESS,
    })

    await waitFor(() =>
      expect(router.openSettingsSection).toHaveBeenCalledWith('account'),
    )
    expect(router.requestActiveTabChange).toHaveBeenCalledWith(
      TAB_SETTINGS,
      expect.any(Function),
    )
    expect(window.location.hash).toBe('#/settings/account')
  })

  it('hands the section to the native shell and puts the tab it was on back in the address', async () => {
    // Natively Settings is a screen pushed over the tab, not a tab. Left on
    // #/settings/account, the same link could never open it a second time:
    // an address that does not change fires no hashchange.
    build.native = true
    history.replaceState(null, '', '#/settings/account')

    const router = mountRouter({
      closeAdminContent: () => true,
      activeTab: TAB_PROGRESS,
    })

    await waitFor(() =>
      expect(router.openSettingsSection).toHaveBeenCalledWith('account'),
    )
    expect(window.location.hash).toBe('#/progress')
    expect(router.requestActiveTabChange).not.toHaveBeenCalled()
    expect(router.setActiveUvrSessionId).not.toHaveBeenCalled()
  })

  // Karaoke Night's "what a song costs" lands here by a full page load.
  it('asks for the credit-cost guide, then drops the ask from the address', async () => {
    history.replaceState(null, '', '#/settings/credits?open=costs')

    const router = mountRouter({
      closeAdminContent: () => true,
      activeTab: TAB_PROGRESS,
    })

    await waitFor(() =>
      expect(router.openSettingsSection).toHaveBeenCalledWith('credits'),
    )
    expect(creditCostGuideRequested()).toBe(true)
    // One-shot: a reload, or Back to this entry, is a plain visit.
    expect(window.location.hash).toBe('#/settings/credits')
  })

  it('leaves the guide folded on a plain visit to Credits', async () => {
    history.replaceState(null, '', '#/settings/credits')

    const router = mountRouter({
      closeAdminContent: () => true,
      activeTab: TAB_PROGRESS,
    })

    await waitFor(() =>
      expect(router.openSettingsSection).toHaveBeenCalledWith('credits'),
    )
    expect(creditCostGuideRequested()).toBe(false)
  })

  it('asks for no guide under the native build, which has none', async () => {
    build.native = true
    history.replaceState(null, '', '#/settings/credits?open=costs')

    const router = mountRouter({
      closeAdminContent: () => true,
      activeTab: TAB_PROGRESS,
    })

    await waitFor(() =>
      expect(router.openSettingsSection).toHaveBeenCalledWith('credits'),
    )
    expect(creditCostGuideRequested()).toBe(false)
    expect(window.location.hash).toBe('#/progress')
  })
})

describe("the Singing tab's sheet route", () => {
  afterEach(() => {
    resetAddressedSheetKey()
    setSingingSheetView(false)
    setKeyName('C')
    setScaleType('major')
  })

  it('opens the Singing tab on its sheet, then leaves the bare tab in the address', async () => {
    history.replaceState(null, '', '#/singing/sheet?key=Bb')

    const router = mountRouter({
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      activeTab: TAB_PROGRESS,
      reactiveActiveTab: true,
    })

    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_SINGING),
    )
    expect(singingSheetView()).toBe(true)
    // One-shot: a reload, or Back to this entry, is a plain visit.
    expect(window.location.hash).toBe('#/singing')
    expect(keyName()).toBe('Bb')
  })

  it('asks the surface that is open before it leaves it', () => {
    history.replaceState(null, '', '#/progress')
    const router = mountRouter({
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      activeTab: TAB_PROGRESS,
      requestActiveTabChange: (_tab, onResolved) => onResolved(false),
    })

    window.location.hash = '#/singing/sheet?key=G'
    fireEvent(window, new HashChangeEvent('hashchange'))

    expect(router.requestActiveTabChange).toHaveBeenCalledWith(
      TAB_SINGING,
      expect.any(Function),
    )
    expect(router.setActiveTab).not.toHaveBeenCalledWith(TAB_SINGING)
    expect(singingSheetView()).toBe(false)
  })
})

describe('the First Light map route', () => {
  afterEach(() => {
    build.native = false
  })

  it('opens the map on the web', async () => {
    history.replaceState(null, '', '#/map')
    const router = mountRouter({ closeAdminContent: () => true })
    await waitFor(() => expect(router.openOnboardingMap).toHaveBeenCalled())
  })

  it('is inert under the native build: no map, no flow left open', async () => {
    // First Light is folded out of the native build: opening its map there
    // left flowOpen() true for the session with nothing on screen.
    build.native = true
    history.replaceState(null, '', '#/map')
    const router = mountRouter({ closeAdminContent: () => true })
    // The web case sees its call inside this; give the route the same time.
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(router.openOnboardingMap).not.toHaveBeenCalled()
    expect(router.dismissWelcome).not.toHaveBeenCalled()
  })
})

describe('a move the router has not read yet', () => {
  /** Two timer tasks: the most a move with no hashchange holds the syncs. */
  const twoTimerTasks = () =>
    new Promise((resolve) => setTimeout(() => setTimeout(resolve)))

  /** A browser's move to a new address: popstate, the address already moved. */
  function moveTo(hash: string): void {
    history.pushState(null, '', hash)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  it('is not written over by the tab sync before its hashchange comes', async () => {
    // The hashchange follows the popstate in a task of its own. The plan
    // store landing in between reran the tab sync, which wrote Home back over
    // #/map; the hashchange read Home, and the Map never opened.
    // Arrange
    history.replaceState(null, '', '#/home')
    const [landing, land] = createSignal<object | null>(null)
    const router = mountRouter({
      activeTab: TAB_HOME,
      reactiveActiveTab: true,
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      landing,
    })
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_HOME),
    )

    // Act: the move, the store landing, then the hashchange.
    moveTo('#/map')
    land({})
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    // Assert
    await waitFor(() =>
      expect(router.openOnboardingMap).toHaveBeenCalledTimes(1),
    )
    expect(window.location.hash).toBe('#/map')
  })

  it('is not written over by the guide sync before its hashchange comes', async () => {
    // Arrange: the walkthrough list is open, so the guide sync keeps the
    // address on #/learn.
    history.replaceState(null, '', '#/learn')
    const [landing, land] = createSignal<object | null>(null)
    const router = mountRouter({
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      showSelection: true,
      landing,
    })
    await waitFor(() =>
      expect(router.setVoiceConstellationOpen).toHaveBeenCalledWith(false),
    )

    // Act
    moveTo('#/map')
    land({})
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    // Assert
    await waitFor(() =>
      expect(router.openOnboardingMap).toHaveBeenCalledTimes(1),
    )
    expect(window.location.hash).toBe('#/map')
  })

  it('holds the syncs only until the hashchange comes', async () => {
    // Arrange
    history.replaceState(null, '', '#/home')
    const router = mountRouter({
      activeTab: TAB_HOME,
      reactiveActiveTab: true,
      closeAdminContent: () => true,
      showAdminContentStudio: false,
    })
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_HOME),
    )
    moveTo('#/progress')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    expect(router.setActiveTab).toHaveBeenCalledWith(TAB_PROGRESS)

    // Act: a tab change in the same task, long before the hold's timers.
    router.setActiveTab(TAB_COMPOSE)

    // Assert
    expect(window.location.hash).toBe('#/compose')
  })

  it('holds nothing for a move to the address the router is on', async () => {
    // A link to the address already shown fires popstate and no hashchange.
    // There is nothing to protect, and a hold there would cost the next sync.
    // Arrange
    history.replaceState(null, '', '#/home')
    const router = mountRouter({
      activeTab: TAB_HOME,
      reactiveActiveTab: true,
      closeAdminContent: () => true,
      showAdminContentStudio: false,
    })
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_HOME),
    )
    window.dispatchEvent(new PopStateEvent('popstate'))

    // Act
    router.setActiveTab(TAB_PROGRESS)

    // Assert
    expect(window.location.hash).toBe('#/progress')
  })

  it('stops holding them when no hashchange follows', async () => {
    // A popstate between two entries with the same hash has no hashchange
    // behind it. A panel has rewritten that hash behind the router (the jam
    // panel does), so it is not one the router accepted.
    // Arrange
    history.replaceState(null, '', '#/home')
    const router = mountRouter({
      activeTab: TAB_HOME,
      reactiveActiveTab: true,
      closeAdminContent: () => true,
      showAdminContentStudio: false,
    })
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_HOME),
    )
    history.replaceState(history.state, '', '#/jam:room-1')
    window.dispatchEvent(new PopStateEvent('popstate'))
    await twoTimerTasks()

    // Act
    router.setActiveTab(TAB_PROGRESS)

    // Assert
    expect(window.location.hash).toBe('#/progress')
  })
})

describe('the plan route', () => {
  afterEach(() => {
    build.native = false
  })

  it('routes #/plan to the plan layer, with the welcome put away first', async () => {
    // A first-ever visitor on #/plan would otherwise get First Light and the
    // layer together, as the onboarding map's route found.
    history.replaceState(null, '', '#/plan')
    const router = mountRouter({
      closeAdminContent: () => true,
      showAdminContentStudio: false,
    })

    await waitFor(() => expect(router.openPlan).toHaveBeenCalledTimes(1))

    expect(router.dismissWelcome).toHaveBeenCalledTimes(1)
    expect(router.dismissWelcome.mock.invocationCallOrder[0]).toBeLessThan(
      router.openPlan.mock.invocationCallOrder[0],
    )
    expect(router.closePlan).not.toHaveBeenCalled()
  })

  it('keeps #/plan in the address while the layer is up', async () => {
    // The tab-to-hash sync runs once the route is in, and would rewrite the
    // address to the tab's own unless the open layer holds it still.
    history.replaceState(null, '', '#/plan')
    const router = mountRouter({
      closeAdminContent: () => true,
      showAdminContentStudio: false,
    })
    await waitFor(() => expect(router.openPlan).toHaveBeenCalled())

    await new Promise((resolve) => setTimeout(resolve, 20))

    expect(window.location.hash).toBe('#/plan')
  })

  it('is inert under the native build: no layer, no welcome put away', async () => {
    // The layer is folded out of the native build, so a route that opened it
    // there would leave a surface open with nothing on screen.
    build.native = true
    history.replaceState(null, '', '#/plan')
    const router = mountRouter({
      closeAdminContent: () => true,
      showAdminContentStudio: false,
    })

    // The web case sees its call inside this; give the route the same time.
    await new Promise((resolve) => setTimeout(resolve, 20))

    expect(router.openPlan).not.toHaveBeenCalled()
    expect(router.dismissWelcome).not.toHaveBeenCalled()
  })

  it('closes the layer when browser navigation leaves its route', async () => {
    history.replaceState(null, '', '#/plan')
    const router = mountRouter({
      closeAdminContent: () => true,
      showAdminContentStudio: false,
    })
    await waitFor(() => expect(router.openPlan).toHaveBeenCalled())

    // A link: a new entry, then the hashchange the router sees.
    history.pushState(null, '', '#/progress')
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    await waitFor(() => expect(router.closePlan).toHaveBeenCalledTimes(1))
  })

  it('closes the layer on any other route, and opens none for it', async () => {
    history.replaceState(null, '', '#/progress')
    const router = mountRouter({
      closeAdminContent: () => true,
      showAdminContentStudio: false,
    })

    await waitFor(() => expect(router.closePlan).toHaveBeenCalled())

    expect(router.openPlan).not.toHaveBeenCalled()
  })
})

describe('tab hash navigation guard', () => {
  it('restores the current tab hash when browser navigation is cancelled', async () => {
    history.replaceState(null, '', '#/voice-history')
    const router = mountRouter({
      activeTab: TAB_VOICE_HISTORY,
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      requestActiveTabChange: (_tab, onResolved) => onResolved(false),
    })
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_VOICE_HISTORY),
    )
    router.setActiveTab.mockClear()
    router.requestActiveTabChange.mockClear()

    // A link: a new entry, then the hashchange the router sees.
    history.pushState(null, '', '#/home')
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    await waitFor(() => expect(window.location.hash).toBe('#/voice-history'))
    expect(router.requestActiveTabChange).toHaveBeenCalledWith(
      TAB_HOME,
      expect.any(Function),
    )
    expect(router.setActiveTab).not.toHaveBeenCalled()
  })

  it('travels back to the accepted entry instead of rewriting the one Back reached', async () => {
    // Rewriting the entry the browser had moved to made it a duplicate of
    // the current screen: every vetoed Back put the real previous page one
    // step further away.
    history.replaceState(null, '', '#/voice-history')
    let accept = true
    const router = mountRouter({
      activeTab: TAB_VOICE_HISTORY,
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      requestActiveTabChange: (_tab, onResolved) => onResolved(accept),
    })
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_VOICE_HISTORY),
    )
    // Two accepted navigations, each its own entry.
    history.pushState(null, '', '#/home')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_HOME),
    )
    history.pushState(null, '', '#/compose')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_COMPOSE),
    )
    router.setActiveTab.mockClear()
    const reached: string[] = []
    window.addEventListener('hashchange', () =>
      reached.push(window.location.hash),
    )

    // Back to Home with unsaved work: vetoed, and undone by travelling
    // forward again -- Home's entry is left as it was.
    accept = false
    history.back()
    await waitFor(() => expect(reached).toEqual(['#/home', '#/compose']))
    expect(window.location.hash).toBe('#/compose')
    expect(router.setActiveTab).not.toHaveBeenCalled()

    // With the veto lifted, one Back lands on Home, not on a copy of Compose.
    accept = true
    history.back()
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_HOME),
    )
    expect(window.location.hash).toBe('#/home')
    expect(reached).toEqual(['#/home', '#/compose', '#/home'])
  })

  it('recognises the return traversal by its stamp, not its hash or a flag', async () => {
    // A panel may rewrite the accepted entry's hash behind the router (the
    // jam panel does); dispatching that hash again on the way back would be
    // a navigation nobody made. And browsers fire hashchange in a task of
    // its own after popstate, so a flag set around the traversal is not
    // enough: standing on the accepted entry is what says "nothing new".
    history.replaceState(null, '', '#/voice-history')
    let accept = true
    const router = mountRouter({
      activeTab: TAB_VOICE_HISTORY,
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      requestActiveTabChange: (_tab, onResolved) => onResolved(accept),
    })
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_VOICE_HISTORY),
    )
    history.pushState(null, '', '#/home')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_HOME),
    )
    history.pushState(null, '', '#/compose')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_COMPOSE),
    )
    // The panel's rewrite: same entry, another hash.
    history.replaceState(history.state, '', '#/jam:room-1')
    router.requestActiveTabChange.mockClear()

    // Back to Home, vetoed: the router travels forward again and must not
    // take the rewritten hash it lands on for a navigation.
    accept = false
    history.back()
    // The hash to land on stands there before the way back has begun, so
    // the guard's question comes first: only then is the hash an answer.
    await waitFor(() =>
      expect(router.requestActiveTabChange).toHaveBeenCalledTimes(1),
    )
    await waitFor(() => expect(window.location.hash).toBe('#/jam:room-1'))
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(router.requestActiveTabChange).toHaveBeenCalledTimes(1)
    expect(router.requestActiveTabChange).toHaveBeenCalledWith(
      TAB_HOME,
      expect.any(Function),
    )

    // A browser's late hashchange, in its own task after the traversal:
    // still the accepted entry, still nothing to dispatch.
    router.requestActiveTabChange.mockClear()
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(router.requestActiveTabChange).not.toHaveBeenCalled()
  })

  it('travels back from a vetoed link push instead of rewriting it', async () => {
    history.replaceState(null, '', '#/voice-history')
    const router = mountRouter({
      activeTab: TAB_VOICE_HISTORY,
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      requestActiveTabChange: (_tab, onResolved) => onResolved(false),
    })
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_VOICE_HISTORY),
    )
    const reached: string[] = []
    window.addEventListener('hashchange', () =>
      reached.push(window.location.hash),
    )
    // A link: a new entry, then the hashchange the router sees.
    history.pushState(null, '', '#/home')
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    // Back to the accepted entry by traversal, so the vetoed entry is not
    // rewritten into a copy of it.
    await waitFor(() => expect(reached).toContain('#/voice-history'))
    expect(window.location.hash).toBe('#/voice-history')
    expect(router.setActiveTab).toHaveBeenCalledTimes(1)
  })

  it('places a link push that truncated forward entries, so a veto still travels back', async () => {
    // After a Back there is a forward entry; a push then replaces it and
    // history.length does not grow, so counting entries cannot tell the new
    // entry from an old one revisited. popstate can: a traversal fires it,
    // a push does not.
    history.replaceState(null, '', '#/voice-history')
    let accept = true
    const router = mountRouter({
      activeTab: TAB_VOICE_HISTORY,
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      requestActiveTabChange: (_tab, onResolved) => onResolved(accept),
    })
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_VOICE_HISTORY),
    )
    history.pushState(null, '', '#/home')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_HOME),
    )
    // Back to voice history, accepted: Home is now a forward entry.
    history.back()
    await waitFor(() => expect(window.location.hash).toBe('#/voice-history'))
    await new Promise((resolve) => setTimeout(resolve, 20))
    const reached: string[] = []
    window.addEventListener('hashchange', () =>
      reached.push(window.location.hash),
    )

    // A link to Karaoke replaces the forward entry; the leave guard vetoes.
    accept = false
    history.pushState(null, '', '#/karaoke/upload')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    await waitFor(() => expect(reached).toContain('#/voice-history'))
    expect(window.location.hash).toBe('#/voice-history')
    expect(router.requestActiveTabChange).toHaveBeenLastCalledWith(
      TAB_KARAOKE,
      expect.any(Function),
    )
  })

  it('ignores position stamps left by another page load', async () => {
    // The entry behind carries a stamp from before the reload. Read against
    // this load's numbering it would send go() past the end of the list.
    history.replaceState(
      { routeIndex: 3, routeEpoch: 'earlier-load' },
      '',
      '#/compose',
    )
    history.pushState(null, '', '#/voice-history')
    // Listening from before the router, so the Back is seen as it arrives
    // and not after the router's synchronous rewrite.
    const reached: string[] = []
    window.addEventListener('hashchange', () =>
      reached.push(window.location.hash),
    )
    const router = mountRouter({
      activeTab: TAB_VOICE_HISTORY,
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      requestActiveTabChange: (_tab, onResolved) => onResolved(false),
    })
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_VOICE_HISTORY),
    )

    const entries = history.length
    history.back()
    await waitFor(() => expect(reached).toEqual(['#/compose']))
    // The old rewrite, not a traversal: the hash is back at once and stays.
    expect(window.location.hash).toBe('#/voice-history')
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(reached).toEqual(['#/compose'])
    expect(history.length).toBe(entries)
  })

  it('vetoes a shared melody before importing it and restores voice history', async () => {
    const payload =
      'eyJ2IjoxLCJ0IjoibWVsb2R5IiwiZCI6eyJuIjoiVGVzdCIsImIiOjEyMCwiaSI6W119fQ'
    history.replaceState(null, '', '#/voice-history')
    const router = mountRouter({
      activeTab: TAB_VOICE_HISTORY,
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      requestActiveTabChange: (_tab, onResolved) => onResolved(false),
    })
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_VOICE_HISTORY),
    )
    router.setActiveTab.mockClear()
    router.requestActiveTabChange.mockClear()

    // A link: a new entry, then the hashchange the router sees.
    history.pushState(null, '', `#/share/${payload}`)
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    await waitFor(() => expect(window.location.hash).toBe('#/voice-history'))
    expect(router.requestActiveTabChange).toHaveBeenCalledWith(
      TAB_COMPOSE,
      expect.any(Function),
    )
    expect(router.handleShareMelody).not.toHaveBeenCalled()
    expect(router.setActiveTab).not.toHaveBeenCalled()
  })

  it('restores the exact Karaoke mixer hash when same-tab navigation is cancelled', async () => {
    history.replaceState(null, '', '#/karaoke/session/song-1/mixer')
    const router = mountRouter({
      activeTab: TAB_KARAOKE,
      activeUvrView: 'mixer',
      activeUvrSessionId: 'song-1',
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      requestActiveTabChange: (_tab, onResolved) => onResolved(false),
    })
    await waitFor(() =>
      expect(router.setActiveTab).toHaveBeenCalledWith(TAB_KARAOKE),
    )
    router.setActiveTab.mockClear()
    router.setInitialUvrView.mockClear()
    router.requestActiveTabChange.mockClear()

    const releaseNavigationLock =
      acquireLocalSaveNavigationLock('karaoke test save')
    // A link: a new entry, then the hashchange the router sees.
    history.pushState(null, '', '#/karaoke/upload')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    releaseNavigationLock()

    await waitFor(() =>
      expect(window.location.hash).toBe('#/karaoke/session/song-1/mixer'),
    )
    expect(router.requestActiveTabChange).toHaveBeenCalledWith(
      TAB_KARAOKE,
      expect.any(Function),
    )
    expect(router.setInitialUvrView).not.toHaveBeenCalled()
    expect(router.setActiveTab).not.toHaveBeenCalled()
  })
})

afterEach(() => {
  cleanup()
  history.replaceState(null, '', '#/singing')
  setShowAdminContentStudio(false)
  setAdminContentSection('exercises')
})

describe('Content Studio hash navigation guard', () => {
  it('restores the admin hash when browser navigation away is cancelled', async () => {
    history.replaceState(null, '', '#/admin/exercises')
    const router = mountRouter({ closeAdminContent: () => false })
    await waitFor(() =>
      expect(router.openAdminContent).toHaveBeenCalledWith('exercises'),
    )
    router.setActiveTab.mockClear()
    router.closeAdminContent.mockClear()

    // A link: a new entry, then the hashchange the router sees.
    history.pushState(null, '', '#/singing')
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    await waitFor(() => expect(window.location.hash).toBe('#/admin/exercises'))
    expect(router.closeAdminContent).toHaveBeenCalledTimes(1)
    expect(router.setActiveTab).not.toHaveBeenCalled()
  })

  it('restores the current section when an admin section change is cancelled', async () => {
    history.replaceState(null, '', '#/admin/exercises')
    const router = mountRouter({
      closeAdminContent: () => true,
      openAdminContent: (section) => section === 'exercises',
    })
    await waitFor(() =>
      expect(router.openAdminContent).toHaveBeenCalledWith('exercises'),
    )
    router.openAdminContent.mockClear()

    // A link: a new entry, then the hashchange the router sees.
    history.pushState(null, '', '#/admin/ascent')
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    await waitFor(() => expect(window.location.hash).toBe('#/admin/exercises'))
    expect(router.openAdminContent).toHaveBeenCalledWith('ascent')
  })
})

describe('Content Studio navigation requests', () => {
  it('keeps the open section intact when the registered guard cancels', () => {
    setAdminContentSection('exercises')
    setShowAdminContentStudio(true)
    const unregister = registerAdminContentCloseGuard(() => false)

    try {
      expect(requestAdminContentSection('ascent')).toBe(false)
      expect(requestCloseAdminContentStudio()).toBe(false)
      expect(adminContentSection()).toBe('exercises')
      expect(showAdminContentStudio()).toBe(true)
    } finally {
      unregister()
    }
    expect(requestAdminContentSection('ascent')).toBe(true)
    expect(adminContentSection()).toBe('ascent')
    expect(requestCloseAdminContentStudio()).toBe(true)
    expect(showAdminContentStudio()).toBe(false)
  })
})

describe('Voice constellation hash navigation', () => {
  it('opens on its deep link and closes when browser navigation leaves it', async () => {
    history.replaceState(null, '', '#/voice-constellation')
    const router = mountRouter({
      closeAdminContent: () => true,
      showAdminContentStudio: false,
    })

    await waitFor(() =>
      expect(router.setVoiceConstellationOpen).toHaveBeenCalledWith(true),
    )
    router.setVoiceConstellationOpen.mockClear()

    // A link: a new entry, then the hashchange the router sees.
    history.pushState(null, '', '#/singing')
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    await waitFor(() =>
      expect(router.setVoiceConstellationOpen).toHaveBeenCalledWith(false),
    )
  })

  it('keeps guide state sync from replacing the constellation hash', async () => {
    history.replaceState(null, '', '#/voice-constellation')
    const router = mountRouter({
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      showSelection: true,
      selectedWalkthrough: 'practice-toolbar',
    })

    await waitFor(() =>
      expect(router.setVoiceConstellationOpen).toHaveBeenCalledWith(true),
    )
    await waitFor(() =>
      expect(window.location.hash).toBe('#/voice-constellation'),
    )
  })

  it('does not open when unsaved Content Studio work vetoes the route', async () => {
    history.replaceState(null, '', '#/admin/exercises')
    const router = mountRouter({ closeAdminContent: () => false })
    await waitFor(() =>
      expect(router.openAdminContent).toHaveBeenCalledWith('exercises'),
    )
    router.setVoiceConstellationOpen.mockClear()

    // A link: a new entry, then the hashchange the router sees.
    history.pushState(null, '', '#/voice-constellation')
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    await waitFor(() => expect(window.location.hash).toBe('#/admin/exercises'))
    expect(router.setVoiceConstellationOpen).not.toHaveBeenCalledWith(true)
  })

  it('closes password reset before opening the constellation route', async () => {
    history.replaceState(null, '', '#/reset-password?token=abc')
    const router = mountRouter({
      closeAdminContent: () => true,
      showAdminContentStudio: false,
    })
    await waitFor(() =>
      expect(router.setVoiceConstellationOpen).toHaveBeenCalledWith(false),
    )
    expect(router.closeResetPassword).not.toHaveBeenCalled()
    router.setVoiceConstellationOpen.mockClear()

    // A link: a new entry, then the hashchange the router sees.
    history.pushState(null, '', '#/voice-constellation')
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    await waitFor(() =>
      expect(router.setVoiceConstellationOpen).toHaveBeenCalledWith(true),
    )
    expect(router.closeResetPassword).toHaveBeenCalledTimes(1)
  })
})

describe('useHashRouter — login route', () => {
  afterEach(() => {
    cleanup()
    build.native = false
  })

  it('dismisses welcome, opens account settings, triggers openLoginRoute, and normalizes the hash', async () => {
    history.replaceState(null, '', '#/login?return=%2FP%2FABCD2345')
    const router = mountRouter({
      closeAdminContent: () => true,
      showAdminContentStudio: false,
      reactiveActiveTab: true,
    })
    await waitFor(() =>
      expect(router.openLoginRoute).toHaveBeenCalledWith('/P/ABCD2345'),
    )
    expect(router.dismissWelcome).toHaveBeenCalled()
    expect(router.openSettingsSection).toHaveBeenCalledWith('account')
    expect(window.location.hash).toBe('#/settings/account')
  })
})
