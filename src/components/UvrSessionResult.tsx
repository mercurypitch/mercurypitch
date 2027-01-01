// ============================================================
// UVR Session Result Display
// ============================================================

import type { Component } from 'solid-js'
import { createMemo, createResource, createSignal, For, Show } from 'solid-js'
import { setSessionStem } from '@/db/services/manual-stem-service'
import type { PlayAlongPreset, PlayAlongStemKey, } from '@/features/stem-mixer/play-along'
import { deviceNoun } from '@/lib/device-noun'
import type { ExampleCandidate } from '@/lib/example-session'
import { isExampleSession } from '@/lib/example-session'
import { formatDate, formatHundredths, formatPlain, withSizeUnit, } from '@/lib/i18n/format'
import { KARAOKE_SONG_CARD } from '@/lib/karaoke-song-card.messages'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { shownGroupName, shownSongName } from '@/lib/saved-names'
import { sessionSize, sessionSizeLabel } from '@/lib/session-size'
import { hasStemFingerprint } from '@/lib/shazam/melody-fingerprints'
import { deleteUvrSessionWithWarning } from '@/lib/uvr-delete'
import type { RecoveryAvailability } from '@/lib/uvr-session-recovery'
import { canRetryUvrSession, FETCH_STEMS_LABEL, getRecoveryCopy, interruptedLine, loadRetainedOriginalSong, recoveryAvailabilityOf, separateAgainLabel, } from '@/lib/uvr-session-recovery'
import type { UvrSession } from '@/stores/app-store'
import { addSessionToGroup, createGroup, getAllUvrSessionsReactive, getGroupsReactive, removeSessionFromGroup, } from '@/stores/app-store'
import { showNotification } from '@/stores/notifications-store'
import { collectableJob } from '@/stores/uvr-store'
import type { UvrStatus } from '@/types/uvr'
import { ExampleCredit } from './ExampleCredit'
import { Box, Calendar, CheckCircle, ChevronDown, Cpu, DeviceSync, Headphones, Loader2, Midi, Music, Play, Plus, Repeat, RotateCcw, Server, Share, SlidersHorizontal, Trash2, Voice, X, XCircle, Zap, } from './icons'
import type { OverflowMenuItem } from './OverflowMenu'
import { PlayAlongSelect, singPreset as singPresetFor } from './PlayAlongSelect'
import type { UvrSongFailure, UvrStudioHosting } from './uvr-studio-hosting'
import { UvrSessionActions } from './UvrSessionActions'

/**
 * Where a song is from, as a native build's card names it: one of the
 * examples, or one of the singer's own. The words the match card and the
 * fingerprint inspector use (ShazamResults.tsx, FingerprintInspector.tsx).
 *
 * The web's card names the machine that separated the song instead: the
 * Cloud Server, or the browser's GPU or CPU. A native build separates
 * nothing on the device, and the examples, which are seeded as server-made
 * (examples-library.ts), read "Cloud Server" there: a server no example
 * ever went to, and words a build without Cloud may not say at all.
 */
function originLabel(session: ExampleCandidate | undefined): string {
  return isExampleSession(session)
    ? KARAOKE_SONG_CARD.example
    : KARAOKE_SONG_CARD.yourSong
}

/**
 * What was saved with a song that stopped short, which the web shows. In the
 * app it is English, the server's or the import queue's own, so its card says
 * the app's words instead.
 */
function savedError(session: UvrSession | undefined): string | undefined {
  return IS_NATIVE_BUILD ? undefined : session?.error
}

interface SessionResultProps {
  sessionId: string
  disabled?: boolean
  onView?: (sessionId: string) => void
  onOpenMixer?: (
    sessionId: string,
    stems?: { vocal?: boolean; instrumental?: boolean; midi?: boolean },
  ) => void
  onPlayAlong?: (sessionId: string, preset: PlayAlongPreset) => void
  onRetry?: (sessionId: string) => void
  /** Another try is being looked into: no second press. */
  retryBusy?: boolean
  /** The fewest credits that separating the song again costs (web). */
  retryCost?: number
  /** Why a failed song did not get there, in the app (uvr-studio-hosting.ts). */
  failureOf?: UvrStudioHosting['failureOf']
  onClose?: () => void
  onReindexStem?: (sessionId: string) => void
  /** Re-run this song on the cloud GPU: 'same' upgrades this session's stems
   *  in place, 'new' spawns a separate session so both results can be
   *  compared. Offered only for completed browser-processed sessions. */
  onRerunHq?: (sessionId: string, target: 'same' | 'new') => void
  /** Push this song to another of the user's devices (device sync). */
  onSendToDevice?: (sessionId: string) => void
}

export const UvrSessionResult: Component<SessionResultProps> = (props) => {
  const session = () =>
    getAllUvrSessionsReactive().find(
      (candidate) => candidate.sessionId === props.sessionId,
    )
  const vocalFingerprinted = createMemo(() =>
    hasStemFingerprint(props.sessionId),
  )
  const [showDeleteConfirm, setShowDeleteConfirm] = createSignal(false)
  const [toastMessage, setToastMessage] = createSignal('')
  const [selectedStems, setSelectedStems] = createSignal<Set<string>>(new Set())
  const [reindexing, setReindexing] = createSignal(false)
  const [showGroupSelect, setShowGroupSelect] = createSignal(false)
  /**
   * The second tier.
   *
   * Everything somebody goes LOOKING for rather than arrives wanting:
   * changing the group, adding or replacing a stem by hand, re-indexing
   * for Shazam, the session id, which machine did the work. None of them
   * is ever the reason a card is on screen, and together they were half
   * its height.
   */
  const [showMore, setShowMore] = createSignal(false)
  const [newGroupName, setNewGroupName] = createSignal('')

  /** The song's name, and its group's if it is in one, as a card shows them. */
  const songName = () => shownSongName(session()?.originalFile?.name)
  const groups = () => getGroupsReactive()
  const groupName = () => {
    const group = groups().find((g) => g.id === session()?.groupId)
    return group === undefined ? null : shownGroupName(group.name)
  }

  // ── Per-stem add / replace (uploaded stems) ─────────────────
  const hasVocal = () =>
    session()?.outputs?.vocal != null || session()?.stemMeta?.vocal != null
  const hasInstrumental = () =>
    session()?.outputs?.instrumental != null ||
    session()?.stemMeta?.instrumental != null

  const playAlongStems = (): PlayAlongStemKey[] => [
    ...(hasVocal() ? (['vocal'] as const) : []),
    ...(hasInstrumental() ? (['instrumental'] as const) : []),
  ]
  /** "I sing", for a song with a vocal and its music: what the room plays. */
  const singPreset = (): PlayAlongPreset | undefined =>
    singPresetFor(playAlongStems())

  const [stemBusy, setStemBusy] = createSignal<'vocal' | 'instrumental' | null>(
    null,
  )
  // Returns a file-input change handler; used as an event handler in JSX.
  // eslint-disable-next-line solid/reactivity
  const handleStemFile = (stemType: 'vocal' | 'instrumental') => (e: Event) => {
    const input = e.currentTarget as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (file === undefined) return
    const had = stemType === 'vocal' ? hasVocal() : hasInstrumental()
    setStemBusy(stemType)
    void setSessionStem(props.sessionId, stemType, file)
      .then(() =>
        showNotification(
          had
            ? KARAOKE_SONG_CARD.stemReplaced(stemType)
            : KARAOKE_SONG_CARD.stemAdded(stemType),
          'success',
        ),
      )
      .catch(() =>
        showNotification(KARAOKE_SONG_CARD.stemFailed(stemType), 'error'),
      )
      .finally(() => setStemBusy(null))
  }

  const handleGroupChange = async (groupId: string) => {
    setShowGroupSelect(false)
    try {
      await addSessionToGroup(props.sessionId, groupId)
    } catch {
      showNotification(KARAOKE_SONG_CARD.groupNotChanged, 'error')
    }
  }

  const handleCreateAndAssign = async () => {
    const name = newGroupName().trim()
    if (!name) return
    try {
      const group = await createGroup(name)
      await addSessionToGroup(props.sessionId, group.id)
      setNewGroupName('')
      setShowGroupSelect(false)
    } catch {
      showNotification(KARAOKE_SONG_CARD.groupNotMade, 'error')
    }
  }

  const handleRemoveFromGroup = async () => {
    setShowGroupSelect(false)
    try {
      await removeSessionFromGroup(props.sessionId)
    } catch {
      showNotification(KARAOKE_SONG_CARD.groupNotLeft, 'error')
    }
  }

  /** When it came: "12/18/2026 10:00 AM", in the app's language. */
  const dayAndTime = (timestamp: number): string => {
    const time = formatDate(timestamp, { hour: '2-digit', minute: '2-digit' })
    return `${formatDate(timestamp)} ${time}`
  }

  /** A size in the largest unit it fills: "17.25 MB", "17,25 Mo" in French. */
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return withSizeUnit('0', 'B')
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB'] as const
    const i = Math.min(
      Math.floor(Math.log(bytes) / Math.log(k)),
      sizes.length - 1,
    )
    const hundredths = Math.round((bytes / Math.pow(k, i)) * 100) / 100
    return withSizeUnit(formatPlain(hundredths), sizes[i])
  }

  /**
   * The stems plus the source, not the source alone.
   *
   * The old chip showed `originalFile.size`, which understates a prepared
   * song by roughly five times and disappears entirely on a song that
   * arrived by device sync — the one case where a person is most likely
   * to be counting megabytes.
   */
  const sizeLabel = (): string | null => {
    const s = session()
    return s === undefined ? null : sessionSizeLabel(s, formatFileSize)
  }

  /** The breakdown, on hover, so the headline number is explainable. */
  const sizeDetail = (): string | null => {
    const s = session()
    if (s === undefined) return null
    const size = sessionSize(s)
    if (size.bytes <= 0) return null
    const stems = formatFileSize(size.stemBytes)
    const parts = [KARAOKE_SONG_CARD.stemsSize({ size: stems })]
    if (size.originalBytes > 0) {
      const original = formatFileSize(size.originalBytes)
      parts.push(KARAOKE_SONG_CARD.originalSize({ size: original }))
    }
    if (!size.complete) parts.push(KARAOKE_SONG_CARD.sizeUnknown)
    return parts.join(' · ')
  }

  const formatDuration = (secs?: number): string => {
    if (secs === undefined || secs <= 0) return ''
    const m = Math.floor(secs / 60)
    const s = Math.floor(secs % 60)
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const handleCopyLink = async (e: Event) => {
    e.stopPropagation()
    const url = `${window.location.origin}/#/uvr/session/${props.sessionId}/mixer`
    try {
      await navigator.clipboard.writeText(url)
      setToastMessage('Link copied to clipboard!')
    } catch {
      const input = document.createElement('input')
      input.value = url
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
      setToastMessage('Link copied!')
    }
    setTimeout(() => setToastMessage(''), 2500)
  }

  const handleDelete = (e: Event) => {
    e.stopPropagation()
    setShowDeleteConfirm(true)
  }

  const confirmDelete = () => {
    // The helper warns through the global notifier, not the local toast:
    // onClose can unmount this component before the cascade settles, and
    // a warning nobody sees is no warning.
    void deleteUvrSessionWithWarning(props.sessionId)
    setShowDeleteConfirm(false)
    if (props.onClose) props.onClose()
    setToastMessage(
      IS_NATIVE_BUILD ? KARAOKE_SONG_CARD.deleted : 'Session deleted',
    )
    setTimeout(() => setToastMessage(''), 2500)
  }

  const toggleStemSelection = (stem: string) => {
    if (props.disabled === true && session()?.status !== 'processing') return
    setSelectedStems((prev) => {
      const next = new Set(prev)
      if (next.has(stem)) next.delete(stem)
      else next.add(stem)
      return next
    })
  }

  /** What a tap on a stem's pill does: picks it for the mix, or drops it. */
  const pillTip = (stem: 'vocal' | 'instrumental' | 'vocal-midi'): string =>
    selectedStems().has(stem)
      ? KARAOKE_SONG_CARD.dropStem(stem)
      : KARAOKE_SONG_CARD.pickStem(stem)

  const handleMixSelected = () => {
    const sel = selectedStems()
    if (sel.size === 0) return
    props.onOpenMixer?.(props.sessionId, {
      vocal: sel.has('vocal'),
      instrumental: sel.has('instrumental'),
      midi: sel.has('vocal-midi'),
    })
  }

  const handleReindex = (e: Event) => {
    e.stopPropagation()
    if (reindexing()) return
    setReindexing(true)
    props.onReindexStem?.(props.sessionId)
    setTimeout(() => setReindexing(false), 3000)
  }

  /**
   * What the card contributes to the one menu in its header.
   *
   * Passed down to UvrSessionActions rather than rendered here, so a card
   * has a single "..." instead of two that behave differently.
   */
  const cardMenuItems = createMemo((): OverflowMenuItem[] => [
    // The link names this page's own origin. In the native app that is the
    // app's WebView, which no one else can open, and V1 shares nothing.
    ...(IS_NATIVE_BUILD
      ? []
      : [
          {
            key: 'share',
            label: 'Copy share link',
            icon: () => <Share />,
            disabled: props.disabled === true,
            onSelect: () => {
              void handleCopyLink(new Event('copy-link'))
            },
          },
        ]),
    {
      key: 'delete',
      label: KARAOKE_SONG_CARD.deleteSong,
      note: 'Removes its stems from this device',
      icon: () => <Trash2 />,
      destructive: true,
      disabled: props.disabled === true,
      onSelect: () => handleDelete(new Event('delete')),
    },
  ])

  const hasSelection = () => selectedStems().size > 0
  const needsRecovery = () => {
    const status = session()?.status
    return status === 'cancelled' || status === 'interrupted'
  }
  const [retainedOriginal] = createResource(
    () => (needsRecovery() ? props.sessionId : undefined),
    (sessionId) => loadRetainedOriginalSong(sessionId),
  )
  const recoveryAvailability = (): RecoveryAvailability => {
    // The answer is read only once it is in, as before: a read while it
    // loads can suspend the card.
    const loading = retainedOriginal.loading
    return recoveryAvailabilityOf(
      loading,
      !loading && retainedOriginal() === true,
    )
  }
  /** Why the song did not get there, where the studio around the card knows. */
  const failure = (): UvrSongFailure | undefined => {
    const s = session()
    return s?.status === 'error' ? props.failureOf?.(s) : undefined
  }
  // The web's: the app's card says its own words (uvr-studio-hosting.ts).
  const canCollect = () =>
    !IS_NATIVE_BUILD && collectableJob(session()) !== null
  const retryLabel = (): string => {
    if (canCollect()) return FETCH_STEMS_LABEL
    if (!IS_NATIVE_BUILD && session()?.processingMode === 'server')
      return separateAgainLabel(props.retryCost)
    return session()?.status === 'error'
      ? KARAOKE_SONG_CARD.retry
      : KARAOKE_SONG_CARD.processAgain
  }
  const canProcessAgain = () => {
    if (failure()?.canRetry === false) return false
    // Fetching a paid song needs no copy of the file it was made from.
    if (canCollect()) return props.onRetry !== undefined
    return canRetryUvrSession(
      session()?.status,
      session()?.originalFile !== undefined,
      recoveryAvailability(),
      props.onRetry !== undefined,
    )
  }

  const getStatusColor = (status: UvrStatus): string => {
    switch (status) {
      case 'completed':
        return 'var(--success)'
      case 'error':
        return 'var(--error)'
      case 'cancelled':
        return 'var(--fg-secondary)'
      case 'processing':
        return 'var(--accent)'
      default:
        return 'var(--fg-tertiary)'
    }
  }

  const getStatusIcon = (status: UvrStatus) => {
    switch (status) {
      case 'completed':
        return <CheckCircle />
      case 'interrupted':
      case 'error':
        return <XCircle />
      case 'cancelled':
        return <X />
      case 'finalizing':
      case 'processing': {
        const progress = session()?.progress ?? 0
        const radius = 9
        const circumference = 2 * Math.PI * radius
        const offset = circumference - (progress / 100) * circumference
        return (
          <svg
            viewBox="0 0 24 24"
            width="1em"
            height="1em"
            // The final stretch reports no granular progress — the pulse
            // keeps a ring parked at ~95% reading as "alive", not hung.
            class="status-ring-live"
            style={{ transform: 'rotate(-90deg)' }}
          >
            <circle
              cx="12"
              cy="12"
              r={radius}
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-opacity="0.2"
            />
            <circle
              cx="12"
              cy="12"
              r={radius}
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-dasharray={circumference.toString()}
              stroke-dashoffset={offset.toString()}
              stroke-linecap="round"
              style={{ transition: 'stroke-dashoffset 0.3s ease' }}
            />
          </svg>
        )
      }
      default:
        return <Loader2 />
    }
  }

  return (
    <div
      class={`uvr-session-result ${
        props.disabled === true && session()?.status !== 'processing'
          ? 'disabled'
          : ''
      }`}
    >
      {/* Header */}
      <div class="session-header">
        {/* Top row: icon + band/group on the left, actions on the right */}
        <div class="session-header-top">
          <div class="session-icon-wrapper">
            <Music />
          </div>
          <Show when={groupName()}>
            <p class="session-band" title={groupName()!}>
              {groupName()}
            </p>
          </Show>
          <div class="session-header-actions">
            {/* Delete and Copy link used to sit here as their own buttons,
                and everything else sat in a row of eight at the bottom.
                One trigger, top right, where a card's menu belongs. */}
            <UvrSessionActions
              sessionId={props.sessionId}
              session={session()}
              disabled={props.disabled}
              onRerunHq={props.onRerunHq}
              onSendToDevice={props.onSendToDevice}
              extraItems={cardMenuItems()}
            />
          </div>
        </div>

        {/* Song title — full width across the card */}
        <p class="session-filename" title={songName()}>
          {songName()}
        </p>
        <ExampleCredit sessionId={props.sessionId} />
        <Show when={showMore()}>
          <p
            class="session-id-pill"
            title={
              (session()?.apiSessionId as string | undefined) ??
              session()?.sessionId ??
              ''
            }
          >
            {(() => {
              const id =
                (session()?.apiSessionId as string | undefined) ??
                session()?.sessionId
              return id !== undefined
                ? id.length > 16
                  ? id.slice(-8)
                  : id
                : ''
            })()}
          </p>
        </Show>
      </div>

      {/* Status */}
      <div
        class="status-bar"
        style={{
          '--status-color': getStatusColor(session()?.status ?? 'idle'),
        }}
      >
        <span class="status-icon">
          {getStatusIcon(session()?.status ?? 'idle')}
        </span>
        <span class="status-text">
          {(() => {
            const s = session()
            const st = s?.status
            if (st === 'error')
              return (
                failure()?.line ?? savedError(s) ?? KARAOKE_SONG_CARD.failed
              )
            if (st === 'interrupted') return savedError(s) ?? interruptedLine()
            if (st === 'cancelled') return KARAOKE_SONG_CARD.cancelled
            if (st === 'finalizing') return KARAOKE_SONG_CARD.saving
            if (st === 'completed') return KARAOKE_SONG_CARD.completed
            // Not started yet. In the app the song waits in the Karaoke
            // room's import list, whose row says it in these words
            // (karaoke-import-queue.ts); the web says what its processing
            // page says (UvrProcessControl.tsx).
            if (st === 'idle') {
              return IS_NATIVE_BUILD
                ? KARAOKE_SONG_CARD.waiting
                : 'Waiting to start'
            }
            if (st === 'processing') {
              const pct = Math.round(session()?.progress ?? 0)
              const percent = formatHundredths(pct)
              // ≥90% = the server is writing/uploading stems with no finer
              // progress to report — say so instead of parking on a number.
              return pct >= 90
                ? KARAOKE_SONG_CARD.finishing({ percent })
                : KARAOKE_SONG_CARD.processing({ percent })
            }
            return st ?? 'Idle'
          })()}
        </span>
        <span class="status-time">
          {(() => {
            const s = session()
            return s?.processingTime !== undefined
              ? `${Math.round(s.processingTime / 1000)}s`
              : ''
          })()}
        </span>
        {/* A plain conditional on the constant, so each build carries one
            badge: a native build says where the song is from (originLabel),
            the web which machine separated it. */}
        {IS_NATIVE_BUILD ? (
          <Show when={session()}>
            <div class="status-provider">
              <span class="provider-icon">
                <Music />
              </span>
              {originLabel(session())}
            </div>
          </Show>
        ) : (
          <Show
            when={session()?.processingMode === 'server' || session()?.provider}
          >
            <div class="status-provider">
              <span
                class="provider-icon"
                classList={{ 'provider-gpu': session()?.provider === 'webgpu' }}
              >
                {session()?.processingMode === 'server' ? (
                  <Server />
                ) : session()?.provider === 'webgpu' ? (
                  <Zap />
                ) : (
                  <Cpu />
                )}
              </span>
              {session()?.processingMode === 'server'
                ? 'Cloud Server'
                : session()?.provider === 'webgpu'
                  ? 'GPU (WebGPU)'
                  : 'CPU (WASM)'}
            </div>
          </Show>
        )}
        {/* A song that arrived by device sync or Drive restore is the
            bundle's re-encode, not the original — said on the card, so
            "why does this one sound different" has a visible answer. */}
        <Show when={session()?.audioQuality?.startsWith('portable')}>
          <div class="status-provider" title={KARAOKE_SONG_CARD.compactCopyTip}>
            <span class="provider-icon">
              <DeviceSync />
            </span>
            {KARAOKE_SONG_CARD.compactCopy}
          </div>
        </Show>
        <Show when={!session()}>
          <span class="status-time">Idle</span>
        </Show>
      </div>

      {/* Info Grid. A shipped example has no creation date: the seeder
          files it on 1 Jan 2020 so it sorts below the visitor's own songs,
          and this card used to print that sort key as "Created 1/1/2020". */}
      <Show when={!isExampleSession(session()) || sizeLabel()}>
        <div class="info-grid">
          <Show when={!isExampleSession(session())}>
            <div class="info-item">
              <span class="info-icon">
                <Calendar />
              </span>
              <div class="info-content">
                <span class="info-label">{KARAOKE_SONG_CARD.created}</span>
                <span class="info-value">
                  {dayAndTime(session()?.createdAt ?? 0)}
                </span>
              </div>
            </div>
          </Show>
          <Show when={sizeLabel()}>
            <div class="info-item">
              <span class="info-icon">
                <Box />
              </span>
              <div class="info-content">
                <span class="info-label">{KARAOKE_SONG_CARD.onDevice}</span>
                <span class="info-value" title={sizeDetail() ?? undefined}>
                  {sizeLabel()}
                </span>
              </div>
            </div>
          </Show>
        </div>
      </Show>

      {/* Group Assignment — second tier: a song's group is set once and
          then read off the chip in the header. */}
      <Show when={showMore()}>
        <div class="session-group-assign">
          <span class="session-group-assign-label">
            {KARAOKE_SONG_CARD.group}
          </span>
          <div class="session-group-assign-dropdown">
            <button
              class="session-group-assign-btn"
              onClick={() => setShowGroupSelect(!showGroupSelect())}
              title={KARAOKE_SONG_CARD.chooseGroup}
            >
              <span class="session-group-assign-current">
                {groupName() ?? KARAOKE_SONG_CARD.noGroup}
              </span>
              <span
                class="session-group-assign-chevron"
                classList={{ open: showGroupSelect() }}
              >
                <ChevronDown size={12} />
              </span>
            </button>
            <Show when={showGroupSelect()}>
              <div class="session-group-assign-menu">
                <For each={groups()}>
                  {(group) => (
                    <button
                      class="session-group-assign-item"
                      classList={{
                        'session-group-assign-item--active':
                          session()?.groupId === group.id,
                      }}
                      onClick={() => void handleGroupChange(group.id)}
                    >
                      {shownGroupName(group.name)}
                      <span class="session-group-assign-item-count">
                        {group.sessionIds.length}
                      </span>
                    </button>
                  )}
                </For>
                <Show when={session()?.groupId}>
                  <button
                    class="session-group-assign-item session-group-assign-item--remove"
                    onClick={() => void handleRemoveFromGroup()}
                  >
                    {KARAOKE_SONG_CARD.leaveGroup}
                  </button>
                </Show>
                <div class="session-group-assign-divider" />
                <div class="session-group-assign-new">
                  <input
                    type="text"
                    class="session-group-assign-new-input"
                    placeholder={KARAOKE_SONG_CARD.newGroup}
                    value={newGroupName()}
                    onInput={(e) => setNewGroupName(e.currentTarget.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') void handleCreateAndAssign()
                      if (e.key === 'Escape') setShowGroupSelect(false)
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <button
                    class="session-group-assign-new-btn"
                    onClick={() => void handleCreateAndAssign()}
                  >
                    {KARAOKE_SONG_CARD.makeGroup}
                  </button>
                </div>
              </div>
              <div
                class="session-group-assign-backdrop"
                onClick={() => setShowGroupSelect(false)}
              />
            </Show>
          </div>
        </div>
      </Show>

      {/* Outputs — compact multi-select stem pills */}
      <Show when={session()?.outputs || session()?.stemMeta}>
        <div class="outputs-section">
          <h4>{KARAOKE_SONG_CARD.stems}</h4>
          <div class="stem-pills">
            <Show when={hasVocal()}>
              <button
                class={`stem-pill stem-pill-vocal ${selectedStems().has('vocal') ? 'stem-pill-selected' : ''}`}
                onClick={() => toggleStemSelection('vocal')}
                title={pillTip('vocal')}
              >
                <Voice />
                <span>{KARAOKE_SONG_CARD.vocal}</span>
                <Show when={vocalFingerprinted()}>
                  <span
                    class="stem-pill-shazam"
                    title={KARAOKE_SONG_CARD.indexed}
                  >
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="3"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {KARAOKE_SONG_CARD.mercurySing}
                  </span>
                </Show>
                <Show when={showMore()}>
                  <span
                    class="stem-pill-reindex"
                    classList={{ 'stem-pill-reindexing': reindexing() }}
                    onClick={handleReindex}
                    role="button"
                    tabindex={
                      reindexing() || props.disabled === true ? undefined : '0'
                    }
                    aria-disabled={reindexing() || props.disabled === true}
                    title={
                      vocalFingerprinted()
                        ? KARAOKE_SONG_CARD.indexAgain
                        : KARAOKE_SONG_CARD.index
                    }
                  >
                    <RotateCcw />
                  </span>
                </Show>
                <Show
                  when={formatDuration(session()?.stemMeta?.vocal?.duration)}
                >
                  <span class="stem-pill-duration">
                    {formatDuration(session()?.stemMeta?.vocal?.duration)}
                  </span>
                </Show>
              </button>
            </Show>
            <Show when={hasInstrumental()}>
              <button
                class={`stem-pill stem-pill-instrumental ${selectedStems().has('instrumental') ? 'stem-pill-selected' : ''}`}
                onClick={() => toggleStemSelection('instrumental')}
                title={pillTip('instrumental')}
              >
                <Headphones />
                <span>{KARAOKE_SONG_CARD.instrumental}</span>
                <Show
                  when={formatDuration(
                    session()?.stemMeta?.instrumental?.duration,
                  )}
                >
                  <span class="stem-pill-duration">
                    {formatDuration(
                      session()?.stemMeta?.instrumental?.duration,
                    )}
                  </span>
                </Show>
              </button>
            </Show>
            <Show when={hasVocal()}>
              <button
                class={`stem-pill stem-pill-midi ${selectedStems().has('vocal-midi') ? 'stem-pill-selected' : ''}`}
                onClick={() => toggleStemSelection('vocal-midi')}
                title={pillTip('vocal-midi')}
              >
                <Midi />
                <span>{KARAOKE_SONG_CARD.midi}</span>
              </button>
            </Show>
          </div>

          {/* Add / replace uploaded stems — second tier. Reaching for
              this means going looking; it is never why a card is open. */}
          <Show when={session()?.status === 'completed' && showMore()}>
            <div class="stem-manage">
              <label
                class="stem-manage-btn"
                classList={{ 'stem-manage-btn--busy': stemBusy() === 'vocal' }}
                title={
                  hasVocal()
                    ? KARAOKE_SONG_CARD.replaceStem('vocal')
                    : KARAOKE_SONG_CARD.addStem('vocal')
                }
              >
                <Voice />
                <Show when={hasVocal()} fallback={<Plus size={13} />}>
                  <Repeat size={13} />
                </Show>
                <input
                  type="file"
                  accept="audio/*"
                  style={{ display: 'none' }}
                  onChange={handleStemFile('vocal')}
                  disabled={props.disabled === true || stemBusy() !== null}
                />
              </label>
              <label
                class="stem-manage-btn"
                classList={{
                  'stem-manage-btn--busy': stemBusy() === 'instrumental',
                }}
                title={
                  hasInstrumental()
                    ? KARAOKE_SONG_CARD.replaceStem('instrumental')
                    : KARAOKE_SONG_CARD.addStem('instrumental')
                }
              >
                <Headphones />
                <Show when={hasInstrumental()} fallback={<Plus size={13} />}>
                  <Repeat size={13} />
                </Show>
                <input
                  type="file"
                  accept="audio/*"
                  style={{ display: 'none' }}
                  onChange={handleStemFile('instrumental')}
                  disabled={props.disabled === true || stemBusy() !== null}
                />
              </label>
            </div>
          </Show>
        </div>
      </Show>

      <Show when={needsRecovery()}>
        <div
          class="session-recovery"
          classList={{
            'session-recovery--unavailable':
              recoveryAvailability() === 'unavailable',
          }}
        >
          <span class="session-recovery-icon" aria-hidden="true">
            <Show
              when={recoveryAvailability() !== 'checking'}
              fallback={<Loader2 />}
            >
              <Show
                when={recoveryAvailability() === 'available'}
                fallback={<XCircle />}
              >
                <RotateCcw />
              </Show>
            </Show>
          </span>
          <div class="session-recovery-copy">
            <strong>{getRecoveryCopy(recoveryAvailability()).title}</strong>
            <Show when={!canCollect()}>
              <span>{getRecoveryCopy(recoveryAvailability()).description}</span>
            </Show>
          </div>
        </div>
      </Show>

      {/* Actions. A native build draws no View Results or View Progress:
          they opened the web's song pages (UvrPanel.tsx, setCurrentView),
          which show the server's GPU, signing in, a share link and
          downloads, none of it true on a phone. The status line above says
          how far a song is, so a song still separating has no row here. */}
      <Show
        when={
          session()?.status === 'completed' ||
          (!IS_NATIVE_BUILD && session()?.status === 'processing') ||
          canProcessAgain()
        }
      >
        <div class="session-result-actions">
          <Show
            when={
              session()?.status === 'completed' ||
              session()?.status === 'processing'
            }
          >
            {IS_NATIVE_BUILD ? null : (
              <button
                class="session-result-btn session-result-btn-primary"
                disabled={
                  props.disabled === true && session()?.status !== 'processing'
                }
                onClick={() => props.onView?.(props.sessionId)}
              >
                <Show
                  when={session()?.status === 'processing'}
                  fallback={
                    <>
                      <Play /> View Results
                    </>
                  }
                >
                  <span
                    style={{
                      animation: 'spin 1.5s linear infinite',
                      display: 'inline-flex',
                      'align-items': 'center',
                    }}
                  >
                    <Loader2 />
                  </span>{' '}
                  View Progress
                </Show>
              </button>
            )}
            <Show
              when={
                session()?.status === 'completed' &&
                props.onPlayAlong !== undefined
              }
            >
              {/* The web's picker opens the song in the mixer with the
                  chosen part muted. A native build has no mixer: whichever
                  role is picked, the song is handed to the Karaoke room
                  (UvrPanel.tsx, handToRoom), which mutes no backing track.
                  So "I play" did not do what it said there, and the picker
                  came up showing "I sing", which a tap could then not
                  choose. A native build offers the one thing that happens,
                  as a button, in the match card's words for it
                  (ShazamResults.tsx), for a song the room can play. */}
              {IS_NATIVE_BUILD ? (
                <Show when={singPreset()}>
                  {(preset) => (
                    <button
                      type="button"
                      class="session-result-btn session-result-btn-mixer session-result-btn-room"
                      disabled={props.disabled}
                      onClick={() =>
                        props.onPlayAlong?.(props.sessionId, preset())
                      }
                    >
                      <Voice /> {KARAOKE_SONG_CARD.singInRoom}
                    </button>
                  )}
                </Show>
              ) : (
                <PlayAlongSelect
                  sessionId={props.sessionId}
                  availableStems={playAlongStems()}
                  discoverStoredStems
                  compact
                  disabled={props.disabled}
                  ariaLabel={`Choose what you perform in ${session()?.originalFile?.name ?? 'this song'}`}
                  onSelect={(preset) =>
                    props.onPlayAlong?.(props.sessionId, preset)
                  }
                />
              )}
            </Show>
            <Show when={session()?.status === 'completed' && hasSelection()}>
              <button
                class="session-result-btn session-result-btn-mixer"
                disabled={props.disabled}
                onClick={handleMixSelected}
              >
                <SlidersHorizontal /> {KARAOKE_SONG_CARD.mix}
              </button>
            </Show>
          </Show>
          <Show when={canProcessAgain()}>
            <button
              type="button"
              class="session-result-btn session-result-btn-primary"
              disabled={props.disabled === true || props.retryBusy === true}
              aria-busy={props.retryBusy === true}
              onClick={(e) => {
                e.stopPropagation()
                props.onRetry?.(props.sessionId)
              }}
            >
              <RotateCcw /> {retryLabel()}
            </button>
          </Show>
        </div>
      </Show>

      {/* The second tier's own switch. A card should be scannable in a
          second and stackable ten to a screen; this is where the rest
          went, and it says so rather than hiding it. */}
      <button
        type="button"
        class="session-more-toggle"
        aria-expanded={showMore()}
        onClick={(e) => {
          e.stopPropagation()
          setShowMore((v) => !v)
        }}
      >
        {showMore() ? KARAOKE_SONG_CARD.showLess : KARAOKE_SONG_CARD.showMore}
        <span class="session-more-chevron" classList={{ open: showMore() }}>
          <ChevronDown size={12} />
        </span>
      </button>

      {/* Delete Confirmation Modal */}
      <Show when={showDeleteConfirm()}>
        <div
          class="delete-confirm-overlay"
          onClick={() => setShowDeleteConfirm(false)}
        >
          <div
            class="delete-confirm-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            {IS_NATIVE_BUILD ? (
              <>
                <h4>{KARAOKE_SONG_CARD.deleteTitle}</h4>
                <p>{KARAOKE_SONG_CARD.deleteText(deviceNoun())}</p>
              </>
            ) : (
              <>
                <h4>Delete Session</h4>
                <p>
                  This action cannot be undone. The session and all generated
                  files will be permanently removed.
                </p>
              </>
            )}
            <div class="delete-confirm-actions">
              <button
                class="delete-confirm-cancel"
                onClick={() => setShowDeleteConfirm(false)}
              >
                {KARAOKE_SONG_CARD.cancel}
              </button>
              <button class="delete-confirm-delete" onClick={confirmDelete}>
                <Trash2 /> {KARAOKE_SONG_CARD.delete}
              </button>
            </div>
          </div>
        </div>
      </Show>

      {/* Toast Notification */}
      <Show when={toastMessage()}>
        <div class="session-toast">
          <span class="session-toast-icon">
            <CheckCircle />
          </span>
          {toastMessage()}
        </div>
      </Show>
    </div>
  )
}
