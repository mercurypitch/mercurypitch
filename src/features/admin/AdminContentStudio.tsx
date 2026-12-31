import type { Component, JSX } from 'solid-js'
import { createSignal, For, Match, onCleanup, onMount, Show, Suspense, Switch, } from 'solid-js'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { X } from '@/components/icons'
import { AdminWeeklyPage } from '@/features/challenges/AdminWeeklyPage'
import { getAdminKey, listAllWeekly, setAdminKey, } from '@/features/challenges/weekly-service'
import { refreshGuidedContent } from '@/features/zen/guided-content-store'
import type { AdminAccessIdentity } from '@/lib/admin-api'
import { ADMIN_ACCESS_SENTINEL, isAccessSessionKey, probeAdminAccessSession, } from '@/lib/admin-api'
import { leaveFor } from '@/lib/page-leave'
import { isE2ETestMode } from '@/lib/test-utils'
import { useConfirm } from '@/lib/use-confirm'
import { useFocusTrap } from '@/lib/use-focus-trap'
import type { AdminContentLeaveIntent, AdminSection } from '@/stores/ui-store'
import { registerAdminContentCloseGuard } from '@/stores/ui-store'
import { AdminAchievementsPage } from './AdminAchievementsPage'
import { AdminAscentPage } from './AdminAscentPage'
import styles from './AdminContentStudio.module.css'
import { AdminDemoSongPage } from './AdminDemoSongPage'
import { AdminExercisesPage } from './AdminExercisesPage'
import { AdminFeaturesPage } from './AdminFeaturesPage'
import { AdminGamesPage } from './AdminGamesPage'
import { AdminLessonsPage } from './AdminLessonsPage'
import { AdminPremiumPerksPage } from './AdminPremiumPerksPage'

type AuthStatus =
  | 'locked'
  | 'checking'
  | 'unlocked'
  | 'failed'
  | 'access-required'

interface AdminContentStudioProps {
  section: AdminSection
  onNavigate: (section: AdminSection) => void
  onClose: () => boolean
}

interface SectionMeta {
  id: AdminSection
  label: string
  shortLabel: string
  description: string
}

type ContentStudioLeaveAction = AdminContentLeaveIntent | { type: 'change-key' }

const SECTIONS: readonly SectionMeta[] = [
  {
    id: 'exercises',
    label: 'Vocal Exercises',
    shortLabel: 'Exercises',
    description:
      'Author reusable pitch patterns, singing cues, guidance, and example audio.',
  },
  {
    id: 'ascent',
    label: 'The Ascent',
    shortLabel: 'Ascent',
    description:
      'Arrange published exercises into a deliberate seven-week practice journey.',
  },
  {
    id: 'weekly',
    label: 'Weekly Challenges',
    shortLabel: 'Weekly',
    description:
      'Schedule the live challenge, scoring target, and reference material.',
  },
  {
    id: 'achievements',
    label: 'Achievements',
    shortLabel: 'Achievements',
    description:
      'Shape the long-term goal ladder singers climb: bands, targets, icons.',
  },
  {
    id: 'demo-song',
    label: 'Karaoke Demo',
    shortLabel: 'Demo',
    description:
      'Swap the song a first-time visitor sings, and correct its lyrics.',
  },
  {
    id: 'premium-perks',
    label: 'Premium Perks',
    shortLabel: 'Perks',
    description:
      'Ship protected stage art, assign supporter access, and audit room passes.',
  },
  {
    id: 'lessons',
    label: 'Find Your Pitch Lessons',
    shortLabel: 'Lessons',
    description:
      'Publish or unpublish each lesson, choose its hook and tease, and see what the site serves.',
  },
  {
    id: 'features',
    label: 'Experimental Features',
    shortLabel: 'Features',
    description:
      'Switch an experimental feature, Studio first, on or off for this environment, or back to its build default.',
  },
  {
    id: 'games',
    label: 'Party Games Packs',
    shortLabel: 'Party Games',
    description:
      'Author, import, and publish versioned Kviz na Eks and Bez Filtera packs live without an app deploy.',
  },
] as const

/**
 * THESIS: one focused production room for the content that guides a singer.
 * OWN WORLD: Pitch Studio's dark instrument shell, amber action colour and
 * compact technical type, carried into a quieter editorial workspace.
 * STORY: unlock once, author an exercise, publish an immutable version, then
 * pin that exact version into The Ascent.
 * FIRST VIEWPORT: catalogue, active editor and production canvas remain
 * legible together on desktop; mobile becomes one deliberate vertical flow.
 * FORM: studio console rather than dashboard, with navigation as a permanent
 * rail and content tools treated as parts of the same instrument.
 */

export const AdminContentStudio: Component<AdminContentStudioProps> = (
  props,
) => {
  const storedKey = getAdminKey()
  const [keyInput, setKeyInput] = createSignal(storedKey)
  const [verifiedKey, setVerifiedKey] = createSignal('')
  const [accessIdentity, setAccessIdentity] =
    createSignal<AdminAccessIdentity | null>(null)
  const [authStatus, setAuthStatus] = createSignal<AuthStatus>('checking')
  const [authMessage, setAuthMessage] = createSignal('')
  const [contentDirty, setContentDirty] = createSignal(false)
  const discardConfirm = useConfirm()
  let authInput: HTMLInputElement | undefined
  let studio: HTMLElement | undefined
  let workspaceHeading: HTMLHeadingElement | undefined
  let authRequest = 0
  let previousBodyOverflow = ''

  const currentSection = (): SectionMeta =>
    SECTIONS.find((section) => section.id === props.section) ?? SECTIONS[0]

  const performLeave = (action: ContentStudioLeaveAction): void => {
    setContentDirty(false)
    if (action.type === 'section') {
      props.onNavigate(action.section)
      return
    }
    if (action.type === 'close') {
      props.onClose()
      return
    }
    ++authRequest
    if (isAccessSessionKey(verifiedKey())) {
      leaveFor('/cdn-cgi/access/logout')
      return
    }
    setAdminKey('')
    setVerifiedKey('')
    setAccessIdentity(null)
    setKeyInput('')
    setAuthMessage('')
    setAuthStatus('locked')
    focusAuthInput()
  }

  const requestLeave = (action: ContentStudioLeaveAction): void => {
    if (!contentDirty()) {
      performLeave(action)
      return
    }
    discardConfirm.request({
      title: 'Leave unsaved changes?',
      message:
        'This Content Studio page has unsaved changes. Discard them and continue?',
      confirmLabel: 'Discard changes',
      onConfirm: () => performLeave(action),
    })
  }

  const guardContentExit = (intent: AdminContentLeaveIntent): boolean => {
    if (!contentDirty()) return true
    requestLeave(intent)
    return false
  }

  const navigate = (section: AdminSection): void => {
    if (section === props.section) return
    requestLeave({ type: 'section', section })
  }

  const close = (): void => {
    requestLeave({ type: 'close' })
  }

  const focusAuthInput = (): void => {
    queueMicrotask(() => authInput?.focus({ preventScroll: true }))
  }

  const focusWorkspace = (): void => {
    queueMicrotask(() => workspaceHeading?.focus({ preventScroll: true }))
  }

  useFocusTrap(() => studio, {
    isOpen: () => true,
    onClose: close,
    initialFocus: () => (storedKey === '' ? authInput : studio),
  })

  const refreshRuntimeContent = (): void => {
    void refreshGuidedContent(true)
  }

  const verifyKey = async (candidate: string): Promise<void> => {
    const request = ++authRequest
    setAuthStatus('checking')
    setAuthMessage('')
    const rows = await listAllWeekly(candidate)
    if (request !== authRequest) return
    if (rows === null) {
      setAuthStatus('failed')
      setAuthMessage(
        'The key could not be verified. Check it and try again, or retry when the content API is reachable.',
      )
      focusAuthInput()
      return
    }
    setAdminKey(candidate)
    setVerifiedKey(candidate)
    setAuthStatus('unlocked')
    focusWorkspace()
  }

  const submitKey: JSX.EventHandler<HTMLFormElement, SubmitEvent> = (event) => {
    event.preventDefault()
    const candidate = keyInput().trim()
    if (candidate === '') {
      setAuthStatus('failed')
      setAuthMessage('Enter the admin key to continue.')
      authInput?.focus()
      return
    }
    void verifyKey(candidate)
  }

  const changeKey = (): void => {
    requestLeave({ type: 'change-key' })
  }

  const applyAccessProbe = (
    probe: Awaited<ReturnType<typeof probeAdminAccessSession>>,
  ): boolean => {
    if (probe.state === 'authorized') {
      if (storedKey !== '') setAdminKey('')
      setAccessIdentity(probe.identity)
      setVerifiedKey(ADMIN_ACCESS_SENTINEL)
      setAuthStatus('unlocked')
      focusWorkspace()
      return true
    }
    if (probe.state === 'access-login-required') {
      if (storedKey !== '') setAdminKey('')
      setAuthStatus('access-required')
      return true
    }
    return false
  }

  const bootstrapAuth = async (): Promise<void> => {
    authRequest += 1
    const request = authRequest
    const shouldProbeAccess = !(isE2ETestMode() && storedKey !== '')
    if (shouldProbeAccess) {
      const probe = await probeAdminAccessSession()
      if (request !== authRequest) return
      if (applyAccessProbe(probe)) return
    }
    if (storedKey !== '') {
      await verifyKey(storedKey)
      return
    }
    setAuthStatus('locked')
    focusAuthInput()
  }

  const signInWithAccess = (): void => {
    leaveFor(`/admin/${props.section}`)
  }

  onMount(() => {
    const unregisterCloseGuard =
      registerAdminContentCloseGuard(guardContentExit)
    onCleanup(unregisterCloseGuard)
    const warnBeforeTabExit = (event: BeforeUnloadEvent): void => {
      if (!contentDirty()) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warnBeforeTabExit)
    onCleanup(() =>
      window.removeEventListener('beforeunload', warnBeforeTabExit),
    )
    previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    void bootstrapAuth()
  })

  onCleanup(() => {
    ++authRequest
    document.body.style.overflow = previousBodyOverflow
  })

  return (
    <div class={styles.overlay}>
      <section
        ref={studio}
        class={styles.studio}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-studio-title"
        tabindex="-1"
      >
        <header class={styles.header}>
          <div class={styles.identity}>
            <span class={styles.monogram} aria-hidden="true">
              MP
            </span>
            <div>
              <span class={styles.productName}>MercuryPitch</span>
              <h1 id="admin-studio-title">Content Studio</h1>
            </div>
          </div>
          <div class={styles.headerActions}>
            <Show when={authStatus() === 'unlocked'}>
              <span class={styles.verified}>
                <span aria-hidden="true" />
                {accessIdentity() !== null
                  ? `Owner access · ${accessIdentity()!.subject}`
                  : 'Owner access'}
              </span>
              <button
                type="button"
                class={styles.mobileChangeKey}
                onClick={changeKey}
                aria-label={
                  isAccessSessionKey(verifiedKey())
                    ? 'Sign out of Cloudflare Access'
                    : 'Change admin key'
                }
              >
                {isAccessSessionKey(verifiedKey()) ? 'Sign out' : 'Key'}
              </button>
            </Show>
            <button
              type="button"
              class={styles.closeButton}
              onClick={close}
              aria-label="Close Content Studio"
              title="Close Content Studio"
            >
              <X />
            </button>
          </div>
        </header>

        <div class={styles.body}>
          <nav class={styles.navigation} aria-label="Content Studio sections">
            <div class={styles.navHeading}>Authoring</div>
            <For each={SECTIONS}>
              {(section) => (
                <button
                  type="button"
                  class={styles.navItem}
                  classList={{
                    [styles.navItemActive]: props.section === section.id,
                  }}
                  aria-current={
                    props.section === section.id ? 'page' : undefined
                  }
                  onClick={() => navigate(section.id)}
                >
                  <span>{section.shortLabel}</span>
                  <small>{section.description}</small>
                </button>
              )}
            </For>
            <Show when={authStatus() === 'unlocked'}>
              <button
                type="button"
                class={styles.changeKey}
                onClick={changeKey}
              >
                {isAccessSessionKey(verifiedKey())
                  ? 'Sign out of Access'
                  : 'Change admin key'}
              </button>
            </Show>
          </nav>

          <main class={styles.main} aria-busy={authStatus() === 'checking'}>
            <Show
              when={authStatus() === 'unlocked'}
              fallback={
                <div class={styles.authStage}>
                  <div class={styles.authPanel}>
                    <span class={styles.authLabel}>Owner access</span>
                    <h2>
                      {authStatus() === 'checking'
                        ? 'Verifying access'
                        : authStatus() === 'access-required'
                          ? 'Sign in with Cloudflare Access'
                          : 'Unlock Content Studio'}
                    </h2>
                    <p>
                      {authStatus() === 'checking'
                        ? 'Checking your owner session before loading authoring data.'
                        : authStatus() === 'access-required'
                          ? 'This environment requires Cloudflare Access authentication. Continue to sign in at the edge.'
                          : 'Enter the admin key once to use every Content Studio section.'}
                    </p>

                    <Show
                      when={authStatus() === 'access-required'}
                      fallback={
                        <Show
                          when={authStatus() !== 'checking'}
                          fallback={
                            <div class={styles.checking} role="status">
                              <span aria-hidden="true" />
                              Verifying owner access…
                            </div>
                          }
                        >
                          <form class={styles.authForm} onSubmit={submitKey}>
                            <label for="content-studio-admin-key">
                              Admin key
                            </label>
                            <div class={styles.authControls}>
                              <input
                                ref={authInput}
                                id="content-studio-admin-key"
                                type="password"
                                autocomplete="current-password"
                                value={keyInput()}
                                onInput={(event) =>
                                  setKeyInput(event.currentTarget.value)
                                }
                                aria-invalid={authStatus() === 'failed'}
                                aria-describedby={
                                  authStatus() === 'failed'
                                    ? 'content-studio-auth-error'
                                    : undefined
                                }
                              />
                              <button type="submit">Unlock studio</button>
                            </div>
                            <Show when={authStatus() === 'failed'}>
                              <p
                                id="content-studio-auth-error"
                                class={styles.authError}
                                role="alert"
                              >
                                {authMessage()}
                              </p>
                            </Show>
                          </form>
                        </Show>
                      }
                    >
                      <div class={styles.authControls}>
                        <button type="button" onClick={signInWithAccess}>
                          Continue with Cloudflare Access
                        </button>
                      </div>
                    </Show>
                  </div>
                </div>
              }
            >
              <div
                class={styles.workspace}
                classList={{
                  [styles.workspaceWide]: props.section !== 'weekly',
                }}
              >
                <div class={styles.contentHeader}>
                  <div>
                    <span class={styles.sectionLabel}>Content Studio</span>
                    <h2 ref={workspaceHeading} tabindex="-1">
                      {currentSection().label}
                    </h2>
                    <p>{currentSection().description}</p>
                  </div>
                </div>

                {/* The studio's OWN Suspense boundary. The nearest one above
                    is App's, wrapping the whole lazy studio with no fallback
                    — so a section that suspends mid-session (Weekly reads a
                    rows resource during render) detached the entire overlay
                    and the panel visibly "closed and reopened" on a slow
                    link. Caught here, the chrome stays and only the section
                    body shows the wait. */}
                <Suspense
                  fallback={
                    <div class={styles.sectionLoading} role="status">
                      <span
                        class={styles.sectionLoadingSpinner}
                        aria-hidden="true"
                      />
                      Loading {currentSection().label}…
                    </div>
                  }
                >
                  <Switch>
                    <Match when={props.section === 'weekly'}>
                      <AdminWeeklyPage
                        embedded
                        class={styles.weeklyAdmin}
                        adminKey={verifiedKey()}
                        onDirtyChange={setContentDirty}
                      />
                    </Match>
                    <Match when={props.section === 'ascent'}>
                      <AdminAscentPage
                        adminKey={verifiedKey()}
                        onAssignmentsChanged={refreshRuntimeContent}
                        onDirtyChange={setContentDirty}
                      />
                    </Match>
                    <Match when={props.section === 'exercises'}>
                      <AdminExercisesPage
                        adminKey={verifiedKey()}
                        onPublished={refreshRuntimeContent}
                        onDirtyChange={setContentDirty}
                      />
                    </Match>
                    <Match when={props.section === 'achievements'}>
                      <AdminAchievementsPage
                        adminKey={verifiedKey()}
                        onDirtyChange={setContentDirty}
                      />
                    </Match>
                    <Match when={props.section === 'demo-song'}>
                      <AdminDemoSongPage
                        adminKey={verifiedKey()}
                        onDirtyChange={setContentDirty}
                      />
                    </Match>
                    <Match when={props.section === 'premium-perks'}>
                      <AdminPremiumPerksPage
                        adminKey={verifiedKey()}
                        onDirtyChange={setContentDirty}
                      />
                    </Match>
                    <Match when={props.section === 'lessons'}>
                      <AdminLessonsPage
                        adminKey={verifiedKey()}
                        onChangeKey={changeKey}
                      />
                    </Match>
                    <Match when={props.section === 'features'}>
                      <AdminFeaturesPage
                        adminKey={verifiedKey()}
                        onChangeKey={changeKey}
                      />
                    </Match>
                    <Match when={props.section === 'games'}>
                      <AdminGamesPage
                        adminKey={verifiedKey()}
                        onDirtyChange={setContentDirty}
                        onChangeKey={changeKey}
                      />
                    </Match>
                  </Switch>
                </Suspense>
              </div>
            </Show>
          </main>
        </div>
      </section>
      <ConfirmDialog
        open={discardConfirm.pending() !== null}
        title={discardConfirm.pending()?.title ?? ''}
        message={discardConfirm.pending()?.message ?? ''}
        confirmLabel={discardConfirm.pending()?.confirmLabel}
        confirmIcon={discardConfirm.pending()?.confirmIcon}
        onConfirm={discardConfirm.accept}
        onCancel={discardConfirm.cancel}
      />
    </div>
  )
}

export default AdminContentStudio
