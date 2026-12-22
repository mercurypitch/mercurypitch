// ============================================================
// StorageScreen — what is kept on this phone, a clear for each
// ============================================================
//
// S6 step 7 (mock 6a to 6c). One total and a bar in the four categories'
// colours, then each category with its count, its size and its own Clear.
// The pitch model has no Clear: it goes only with the app. Every clear asks
// first and says what it removes and what it leaves, and a clear that fails
// says so. Start fresh lives here too (REQ-NAM-023), offered only with no
// account signed in, and it says before it happens that the old identity's
// history cannot be reached from this phone again.

import type { JSX } from 'solid-js'
import { createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import { needsSignIn } from '@/db/services/auth-service'
import { getAuthToken } from '@/db/services/user-service'
import { wipeVoiceTakes } from '@/db/services/voice-take-service'
import { clearLocalVoiceprints } from '@/db/services/voiceprint-service'
import { deviceNoun } from '@/lib/device-noun'
import { RefreshIcon } from '../icons'
import { STORAGE_COPY, takesLine } from './account-copy'
import { accountSignedIn } from './account-state'
import { askSettings } from './settings-alert'
import { SettingsGroup, SettingsRow } from './SettingsList'
import { startFresh } from './start-fresh'
import { STORAGE } from './storage.messages'
import type { StorageFacts } from './storage-facts'
import { formatBytes, loadStorageFacts } from './storage-facts'
import type { StorageCategory as Category } from './storage-parts'
import { ClearButton, Dot } from './storage-parts'
import { StorageImportedSongsNote, StorageImportedSongsRow, } from './StorageImportedSongs'

// The singer's own Karaoke songs (plan S8 §9) show here, in the bar and its
// label, whenever the facts name them: in a build that imports them, and in
// a native build that does not while the phone holds some (storage-facts.ts).
// The owner decided that songs a phone already holds keep their place in
// Storage in a build without Cloud.

/**
 * What a voiceprint clear leaves, said truly. Signed in, the account keeps
 * its copies. Signed out, a phone that has held a session (the phone's own,
 * made when it first saved practice, or an account's it signed out of) sent
 * its voiceprints online with it, and they stay there. Only a phone that
 * never held one keeps them nowhere else.
 */
function voiceprintsClearText(): string {
  if (accountSignedIn()) return STORAGE_COPY.clearVoiceprints.account
  if (getAuthToken() !== null || needsSignIn()) {
    return STORAGE_COPY.clearVoiceprints.online
  }
  return STORAGE_COPY.clearVoiceprints.phoneOnly
}

/** What the bar shows, for a screen reader: every category and its size. */
function barLabel(known: StorageFacts): string {
  const songs = known.importedSongs
  return [
    known.takes === null
      ? STORAGE.barTakesUnread
      : STORAGE.barTakes({ size: formatBytes(known.takes.bytes) }),
    STORAGE.barVoiceprints({ size: formatBytes(known.voiceprints.bytes) }),
    STORAGE.barModels({ size: formatBytes(known.models.bytes) }),
    ...(songs === undefined
      ? []
      : [
          songs.bytes === null
            ? STORAGE.barSongsUnsized
            : STORAGE.barSongs({ size: formatBytes(songs.bytes) }),
        ]),
    known.cachedRooms.bytes === 0
      ? STORAGE.barRoomsNone
      : STORAGE.barRooms({ size: formatBytes(known.cachedRooms.bytes) }),
  ].join(', ')
}

/** The bar's parts, in proportion to the total; an empty category is none. */
function barParts(
  known: StorageFacts,
): { category: Category; share: number }[] {
  if (known.total <= 0) return []
  const sizes: [Category, number][] = [
    ['takes', known.takes?.bytes ?? 0],
    ['prints', known.voiceprints.bytes],
    ['models', known.models.bytes],
    ['songs', known.importedSongs?.bytes ?? 0],
    ['rooms', known.cachedRooms.bytes],
  ]
  return sizes
    .filter(([, bytes]) => bytes > 0)
    .map(([category, bytes]) => ({ category, share: bytes / known.total }))
}

export function StorageScreen(): JSX.Element {
  const [facts, setFacts] = createSignal<StorageFacts | null>(null)
  const [error, setError] = createSignal('')
  let live = true
  onCleanup(() => {
    live = false
  })

  async function load(): Promise<void> {
    const next = await loadStorageFacts()
    if (live) setFacts(next)
  }

  onMount(() => {
    void load()
  })

  async function clearTakes(): Promise<void> {
    setError('')
    // The wipe is one transaction: when it fails, nothing went.
    if (!(await wipeVoiceTakes()) && live) {
      setError(STORAGE.clearTakesFailed)
    }
    await load()
  }

  function askClearTakes(count: number): void {
    askSettings({
      title: STORAGE.clearTakes(count),
      text: STORAGE_COPY.clearTakes,
      confirmLabel: STORAGE.clear,
      destructive: true,
      onConfirm: () => void clearTakes(),
    })
  }

  function askClearVoiceprints(count: number): void {
    askSettings({
      title: STORAGE.clearVoiceprints(count),
      text: voiceprintsClearText(),
      confirmLabel: STORAGE.clear,
      destructive: true,
      onConfirm: () => {
        clearLocalVoiceprints()
        void load()
      },
    })
  }

  function askStartFresh(): void {
    askSettings({
      title: STORAGE.startFreshTitle(deviceNoun()),
      text: STORAGE.startFreshText(deviceNoun()),
      confirmLabel: STORAGE.startFreshYes,
      destructive: true,
      onConfirm: startFresh,
    })
  }

  return (
    <div class="mp-set" data-testid="storage-screen">
      <Show when={facts()}>
        {(known) => (
          <div class="mp-storage">
            <div class="mp-set-card mp-storage__head">
              <div class="mp-storage__sum">
                <strong class="mp-storage__total">
                  {formatBytes(known().total)}
                </strong>
              </div>
              <p class="mp-storage__caption">{STORAGE.kept(deviceNoun())}</p>
              <div
                class="mp-storage__bar"
                role="img"
                aria-label={barLabel(known())}
              >
                <For each={barParts(known())}>
                  {(part) => (
                    <i
                      class={`is-${part.category}`}
                      style={{ '--p': `${(part.share * 100).toFixed(2)}%` }}
                    />
                  )}
                </For>
              </div>
            </div>
            <div class="mp-storage__kept">
              <SettingsGroup>
                <SettingsRow
                  id="storage-takes"
                  icon={<Dot category="takes" />}
                  label={STORAGE.takes}
                  sub={
                    known().takes === null
                      ? STORAGE.takesUnread
                      : takesLine(known().takes?.count ?? 0)
                  }
                  value={
                    known().takes === null
                      ? undefined
                      : formatBytes(known().takes?.bytes ?? 0)
                  }
                  accessory={
                    <Show when={known().takes}>
                      {(takes) => (
                        <ClearButton
                          label={STORAGE.clearTakesLabel}
                          disabled={takes().count === 0}
                          onPress={() => {
                            askClearTakes(takes().count)
                          }}
                        />
                      )}
                    </Show>
                  }
                />
                <SettingsRow
                  id="storage-voiceprints"
                  icon={<Dot category="prints" />}
                  label={STORAGE.voiceprints}
                  sub={STORAGE.voiceprintCount(known().voiceprints.count)}
                  value={formatBytes(known().voiceprints.bytes)}
                  accessory={
                    <ClearButton
                      label={STORAGE.clearVoiceprintsLabel}
                      disabled={known().voiceprints.count === 0}
                      onPress={() => {
                        askClearVoiceprints(known().voiceprints.count)
                      }}
                    />
                  }
                />
                <SettingsRow
                  id="storage-models"
                  icon={<Dot category="models" />}
                  label={STORAGE.models}
                  sub={STORAGE.modelsLine}
                  value={formatBytes(known().models.bytes)}
                />
                <StorageImportedSongsRow
                  songs={known().importedSongs}
                  onError={(message) => {
                    if (live) setError(message)
                  }}
                  onChanged={load}
                />
                {/* Nothing is ever cached in a build where every room ships
                    inside the app, so its Clear stays off. */}
                <SettingsRow
                  id="storage-rooms"
                  icon={<Dot category="rooms" />}
                  label={STORAGE.cachedRooms}
                  sub={STORAGE.cachedRoomsLine}
                  value={formatBytes(known().cachedRooms.bytes)}
                  accessory={
                    <ClearButton
                      label={STORAGE.clearCachedRoomsLabel}
                      disabled={true}
                    />
                  }
                />
              </SettingsGroup>
              <Show when={error() !== ''}>
                <p
                  class="mp-set__error"
                  role="alert"
                  data-testid="storage-error"
                >
                  {error()}
                </p>
              </Show>
              <StorageImportedSongsNote songs={known().importedSongs} />
            </div>
            <Show when={!accountSignedIn()}>
              <div class="mp-storage__fresh">
                <SettingsGroup>
                  <SettingsRow
                    id="start-fresh"
                    icon={<RefreshIcon />}
                    label={STORAGE.startFresh}
                    sub={STORAGE.startFreshLine(deviceNoun())}
                    tone="danger"
                    onPress={askStartFresh}
                  />
                </SettingsGroup>
              </div>
            </Show>
          </div>
        )}
      </Show>
    </div>
  )
}
