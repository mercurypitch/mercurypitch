// ============================================================
// AdminGamesPage — Content Studio CMS for versioned Party Games packs
// ============================================================
//
// Author, import, edit, and publish Kviz na Eks and Bez Filtera packs in D1
// without redeploying the app or games-worker. Compatible games-worker versions
// auto-fetch published packs via GET /api/games/packs?schemaVersion=N.

import type { JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, For, onMount, Show, } from 'solid-js'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import type { PartyGamePack, PartyPackGameId, PartyPackItem, PartyPackLocale, PartyPackStatus, PartyPackWriteInput, } from '@/lib/party-game-packs'
import { MAX_PARTY_PACK_ITEMS, normalizePackSlug, parsePartyPackImportJson, PARTY_GAME_PACKS_SCHEMA_VERSION, serializePartyPackExport, } from '@/lib/party-game-packs'
import { useConfirm } from '@/lib/use-confirm'
import styles from './AdminGamesPage.module.css'
import { createAdminGamePack, deleteAdminGamePack, fetchAdminGamePacks, gamePacksEnvironment, publishAdminGamePack, updateAdminGamePack, } from './games-packs/games-packs-client'
import { PackItemComposer } from './games-packs/PackItemComposer'
import { PackItemsList } from './games-packs/PackItemsList'
import { PackMetaPanel } from './games-packs/PackMetaPanel'

export interface AdminGamesPageProps {
  adminKey: string
  onDirtyChange?: (dirty: boolean) => void
  onChangeKey?: () => void
}

interface PackDraft {
  id: string | null
  gameId: PartyPackGameId
  locale: PartyPackLocale
  title: string
  slug: string
  slugManuallyEdited: boolean
  description: string
  schemaVersion: number
  status: PartyPackStatus
  revision: number
  items: PartyPackItem[]
}

function packToDraft(pack: PartyGamePack): PackDraft {
  return {
    id: pack.id,
    gameId: pack.gameId,
    locale: pack.locale,
    title: pack.title,
    slug: pack.slug,
    slugManuallyEdited: true,
    description: pack.description,
    schemaVersion: pack.schemaVersion,
    status: pack.status,
    revision: pack.revision,
    items: pack.items.map((item) => ({ ...item })),
  }
}

function blankDraft(gameId: PartyPackGameId): PackDraft {
  const title = gameId === 'quiz' ? 'New Quiz Pack' : 'New Debate Pack'
  return {
    id: null,
    gameId,
    locale: 'hr',
    title,
    slug: normalizePackSlug(title),
    slugManuallyEdited: false,
    description: '',
    schemaVersion: PARTY_GAME_PACKS_SCHEMA_VERSION,
    status: 'draft',
    revision: 0,
    items: [],
  }
}

function draftToWriteInput(d: PackDraft): PartyPackWriteInput {
  return {
    slug: normalizePackSlug(d.slug, d.title),
    gameId: d.gameId,
    locale: d.locale,
    title: d.title.trim(),
    description: d.description.trim(),
    schemaVersion: d.schemaVersion,
    items: d.items,
    ...(d.revision > 0 ? { expectedRevision: d.revision } : {}),
  }
}

function triggerJsonDownload(filename: string, jsonText: string): void {
  const blob = new Blob([jsonText], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function AdminGamesPage(props: AdminGamesPageProps): JSX.Element {
  const environment = createMemo(() => gamePacksEnvironment())
  const confirm = useConfirm()

  const [packs, setPacks] = createSignal<PartyGamePack[]>([])
  const [loading, setLoading] = createSignal(true)
  const [saving, setSaving] = createSignal(false)
  const [filterGame, setFilterGame] = createSignal<'all' | PartyPackGameId>(
    'all',
  )
  const [draft, setDraft] = createSignal<PackDraft | null>(null)
  const [draftKey, setDraftKey] = createSignal(0)
  const [editingIndex, setEditingIndex] = createSignal<number | null>(null)
  const [dirty, setDirty] = createSignal(false)
  const [composerDirty, setComposerDirty] = createSignal(false)
  const [banner, setBanner] = createSignal<{
    tone: 'ok' | 'error'
    text: string
    forbidden?: boolean
  } | null>(null)
  let editEpoch = 0

  const totalDirty = createMemo(() => dirty() || composerDirty())
  const currentGameId = createMemo<PartyPackGameId>(
    () => draft()?.gameId ?? 'quiz',
  )

  createEffect(() => {
    props.onDirtyChange?.(totalDirty())
  })

  const filteredPacks = createMemo(() => {
    const f = filterGame()
    return f === 'all' ? packs() : packs().filter((p) => p.gameId === f)
  })

  const editingItem = createMemo(() => {
    const d = draft()
    const idx = editingIndex()
    if (d === null || idx === null) return null
    return d.items[idx] ?? null
  })

  const switchDraftTo = (next: PackDraft | null, nextDirty: boolean): void => {
    editEpoch += 1
    setDraft(next)
    setEditingIndex(null)
    setComposerDirty(false)
    setDirty(nextDirty)
    setDraftKey((k) => k + 1)
  }

  const loadPacks = async (keepSelectedId?: string | null): Promise<void> => {
    const reqEpoch = editEpoch
    setLoading(true)
    const res = await fetchAdminGamePacks(props.adminKey)
    setLoading(false)
    if (!res.ok) {
      setBanner({
        tone: 'error',
        text: res.error.message,
        forbidden: res.error.kind === 'forbidden',
      })
      return
    }
    setPacks(res.value)
    // Never overwrite edits made while the refresh request was in flight.
    if (editEpoch !== reqEpoch) return
    if (
      keepSelectedId !== undefined &&
      keepSelectedId !== null &&
      keepSelectedId !== ''
    ) {
      const found = res.value.find((p) => p.id === keepSelectedId)
      if (found) {
        switchDraftTo(packToDraft(found), false)
      }
    } else if (draft() === null && res.value.length > 0) {
      switchDraftTo(packToDraft(res.value[0]!), false)
    }
  }

  onMount(() => {
    void loadPacks()
  })

  const guardSwitch = (nextAction: () => void): void => {
    if (!totalDirty()) {
      nextAction()
      return
    }
    confirm.request({
      title: 'Discard unsaved pack changes?',
      message: 'This pack has unsaved edits. Discard them and continue?',
      confirmLabel: 'Discard changes',
      onConfirm: () => {
        setDirty(false)
        setComposerDirty(false)
        nextAction()
      },
    })
  }

  const selectPack = (pack: PartyGamePack): void => {
    if (draft()?.id === pack.id) return
    guardSwitch(() => {
      switchDraftTo(packToDraft(pack), false)
      setBanner(null)
    })
  }

  const createNew = (gameId: PartyPackGameId): void => {
    guardSwitch(() => {
      switchDraftTo(blankDraft(gameId), true)
      setBanner(null)
    })
  }

  const patchDraft = (updater: (prev: PackDraft) => PackDraft): void => {
    editEpoch += 1
    setDraft((prev) => (prev === null ? null : updater(prev)))
    setDirty(true)
  }

  const upsertPackOnlyInList = (saved: PartyGamePack): void => {
    setPacks((prev) => {
      const idx = prev.findIndex((p) => p.id === saved.id)
      if (idx === -1) return [saved, ...prev]
      const copy = [...prev]
      copy[idx] = saved
      return copy
    })
  }

  const syncDraftAfterMutation = (
    saved: PartyGamePack,
    reqDraftKey: number,
    reqEpoch: number,
    keepLocalEdits = false,
  ): void => {
    upsertPackOnlyInList(saved)
    if (draftKey() !== reqDraftKey) return
    if (keepLocalEdits || editEpoch !== reqEpoch) {
      setDraft((prev) =>
        prev === null
          ? null
          : {
              ...prev,
              id: saved.id,
              status: saved.status,
              revision: saved.revision,
            },
      )
      return
    }
    setDraft(packToDraft(saved))
    setDirty(false)
  }

  const savePack = async (): Promise<PartyGamePack | null> => {
    const current = draft()
    if (current === null) return null
    if (current.title.trim().length < 2) {
      setBanner({
        tone: 'error',
        text: 'Pack title must be at least 2 characters.',
      })
      return null
    }
    const reqDraftKey = draftKey()
    const reqEpoch = editEpoch
    setSaving(true)
    setBanner(null)
    const input = draftToWriteInput(current)
    const res =
      current.id === null
        ? await createAdminGamePack(props.adminKey, input)
        : await updateAdminGamePack(props.adminKey, current.id, input)
    setSaving(false)
    if (!res.ok) {
      setBanner({
        tone: 'error',
        text: res.error.message,
        forbidden: res.error.kind === 'forbidden',
      })
      return null
    }
    syncDraftAfterMutation(res.value, reqDraftKey, reqEpoch)
    setBanner({
      tone: 'ok',
      text: `Saved "${res.value.title}" (rev ${res.value.revision}).`,
    })
    return res.value
  }

  const requestSave = (): void => {
    const current = draft()
    if (current === null) return
    if (
      current.status === 'published' &&
      environment().kind !== 'development'
    ) {
      confirm.request({
        title: 'Save changes to live pack?',
        message: `"${current.title}" is currently published. Saving pushes these changes live on ${environment().label} within 60 seconds.`,
        confirmLabel: 'Save live',
        onConfirm: () => void savePack(),
      })
      return
    }
    void savePack()
  }

  const executePublishToggle = async (publish: boolean): Promise<void> => {
    const current = draft()
    if (current === null) return
    const reqDraftKey = draftKey()
    let targetId = current.id
    let targetRevision = current.revision > 0 ? current.revision : undefined

    if (publish) {
      if (targetId === null || dirty()) {
        const saved = await savePack()
        if (saved === null) return
        targetId = saved.id
        targetRevision = saved.revision
      }
    } else if (targetId === null) {
      return
    }

    const reqEpoch = editEpoch
    setSaving(true)
    const res = await publishAdminGamePack(
      props.adminKey,
      targetId,
      publish,
      targetRevision,
    )
    setSaving(false)
    if (!res.ok) {
      setBanner({
        tone: 'error',
        text: res.error.message,
        forbidden: res.error.kind === 'forbidden',
      })
      return
    }
    // Unpublishing never saves unsaved local edits live, so preserve them locally.
    syncDraftAfterMutation(res.value, reqDraftKey, reqEpoch, !publish)
    setBanner({
      tone: 'ok',
      text: publish
        ? `Published "${res.value.title}" (v${res.value.schemaVersion}, rev ${res.value.revision}). Compatible rooms will auto-fetch it within 60 seconds.`
        : `Moved "${res.value.title}" back to draft. It is no longer served publicly.`,
    })
  }

  const requestPublishToggle = (publish: boolean): void => {
    const current = draft()
    if (current === null) return
    if (publish && current.items.length === 0) {
      setBanner({
        tone: 'error',
        text: 'Add at least one valid entry before publishing.',
      })
      return
    }
    if (environment().kind !== 'development') {
      confirm.request({
        title: publish ? 'Publish pack live?' : 'Move pack back to draft?',
        message: publish
          ? `"${current.title}" (${current.items.length} entries, schema v${current.schemaVersion}) will go live on ${environment().label} without an app update.`
          : `"${current.title}" will stop being fetched by live games on ${environment().label}.`,
        confirmLabel: publish ? 'Publish live' : 'Move to draft',
        onConfirm: () => void executePublishToggle(publish),
      })
      return
    }
    void executePublishToggle(publish)
  }

  const performDelete = async (
    idToDelete: string,
    title: string,
  ): Promise<void> => {
    setSaving(true)
    const res = await deleteAdminGamePack(props.adminKey, idToDelete)
    setSaving(false)
    if (!res.ok) {
      setBanner({ tone: 'error', text: res.error.message })
      return
    }
    const remaining = packs().filter((p) => p.id !== idToDelete)
    setPacks(remaining)
    switchDraftTo(
      remaining.length > 0 ? packToDraft(remaining[0]!) : null,
      false,
    )
    setBanner({ tone: 'ok', text: `Deleted "${title}".` })
  }

  const requestDelete = (): void => {
    const current = draft()
    if (current === null) return
    if (current.id === null) {
      const fallback = packs()[0]
      guardSwitch(() => {
        switchDraftTo(
          fallback !== undefined ? packToDraft(fallback) : null,
          false,
        )
      })
      return
    }
    const idToDelete = current.id
    const titleToDelete = current.title
    confirm.request({
      title: 'Delete game pack?',
      message: `Permanently delete "${titleToDelete}"? This removes it from D1 immediately.`,
      confirmLabel: 'Delete pack',
      onConfirm: () => void performDelete(idToDelete, titleToDelete),
    })
  }

  const handleImportFile = async (file: File): Promise<void> => {
    const text = await file.text()
    const parsed = parsePartyPackImportJson(text, MAX_PARTY_PACK_ITEMS)
    if (!parsed.ok) {
      setBanner({ tone: 'error', text: `Import failed: ${parsed.error}` })
      return
    }
    const imported = parsed.draft
    guardSwitch(() => {
      switchDraftTo(
        {
          id: null,
          gameId: imported.gameId,
          locale: imported.locale,
          title: imported.title,
          slug: imported.slug,
          slugManuallyEdited: false,
          description: imported.description,
          schemaVersion: imported.schemaVersion,
          status: 'draft',
          revision: 0,
          items: imported.items,
        },
        true,
      )
      setBanner({
        tone: 'ok',
        text: `Imported "${imported.title}" (${imported.items.length} entries) as a new draft. Review and save when ready.`,
      })
    })
  }

  const handleCommitItem = (item: PartyPackItem): boolean => {
    const current = draft()
    if (current === null) return false
    const idx = editingIndex()
    const isEdit = idx !== null && idx >= 0 && idx < current.items.length
    if (!isEdit && current.items.length >= MAX_PARTY_PACK_ITEMS) {
      setBanner({
        tone: 'error',
        text: `Maximum ${MAX_PARTY_PACK_ITEMS} entries per pack reached.`,
      })
      return false
    }
    patchDraft((prev) => {
      const nextItems = [...prev.items]
      if (isEdit && idx !== null) nextItems[idx] = item
      else nextItems.push(item)
      return { ...prev, items: nextItems }
    })
    setEditingIndex(null)
    return true
  }

  const handleMoveItem = (index: number, delta: -1 | 1): void => {
    const target = index + delta
    const current = draft()
    if (current === null || target < 0 || target >= current.items.length) return
    patchDraft((prev) => {
      const nextItems = [...prev.items]
      const moved = nextItems[index]!
      nextItems[index] = nextItems[target]!
      nextItems[target] = moved
      return { ...prev, items: nextItems }
    })
    const curEdit = editingIndex()
    if (curEdit === index) setEditingIndex(target)
    else if (curEdit === target) setEditingIndex(index)
  }

  const handleRemoveItem = (index: number): void => {
    patchDraft((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }))
    const curEdit = editingIndex()
    if (curEdit === index) setEditingIndex(null)
    else if (curEdit !== null && curEdit > index) setEditingIndex(curEdit - 1)
  }

  const exportCurrentPack = (): void => {
    const current = draft()
    if (current === null) return
    const json = serializePartyPackExport({
      gameId: current.gameId,
      slug: normalizePackSlug(current.slug, current.title),
      schemaVersion: current.schemaVersion,
      title: current.title,
      description: current.description,
      locale: current.locale,
      items: current.items,
    })
    triggerJsonDownload(
      `${normalizePackSlug(current.slug, current.title)}.json`,
      json,
    )
  }

  return (
    <div class={styles.page} data-testid="admin-games-packs">
      <div class={styles.intro}>
        <p>
          Author or import Kviz na Eks and Bez Filtera packs here, keep them in
          draft while editing, and publish live when ready. Any game worker
          supporting the pack schema version fetches published packs
          automatically with no app deploy.
        </p>
        <div class={styles.statusRow}>
          <span
            class={styles.environment}
            data-tone={environment().kind === 'production' ? 'prod' : 'other'}
          >
            {environment().label}
          </span>
          <span class={styles.schemaBadge}>
            Current client schema: v{PARTY_GAME_PACKS_SCHEMA_VERSION}
          </span>
          <button
            type="button"
            class={styles.subtleButton}
            disabled={loading()}
            onClick={() => {
              const keepId = draft()?.id
              guardSwitch(() => void loadPacks(keepId))
            }}
          >
            {loading() ? 'Refreshing...' : 'Refresh packs'}
          </button>
        </div>
      </div>

      <Show when={banner()}>
        {(msg) => (
          <div class={styles.banner} data-tone={msg().tone} role="status">
            <span>{msg().text}</span>
            <Show
              when={msg().forbidden === true && props.onChangeKey !== undefined}
            >
              <button
                type="button"
                class={styles.secondaryButton}
                onClick={() => props.onChangeKey?.()}
              >
                Change admin key
              </button>
            </Show>
          </div>
        )}
      </Show>

      <div class={styles.layout}>
        <aside class={styles.rail} aria-label="Party game packs">
          <div class={styles.railActions}>
            <button
              type="button"
              class={styles.primaryButton}
              onClick={() => createNew('quiz')}
            >
              + Quiz pack
            </button>
            <button
              type="button"
              class={styles.secondaryButton}
              onClick={() => createNew('debate')}
            >
              + Debate pack
            </button>
          </div>

          <label class={styles.importLabel}>
            Import JSON pack
            <input
              type="file"
              accept=".json,application/json"
              class={styles.hiddenInput}
              onChange={(e) => {
                const file = e.currentTarget.files?.[0]
                e.currentTarget.value = ''
                if (file) void handleImportFile(file)
              }}
            />
          </label>

          <div
            class={styles.filterRow}
            role="group"
            aria-label="Filter packs by game"
          >
            <For
              each={
                [
                  { id: 'all', label: 'All' },
                  { id: 'quiz', label: 'Quiz' },
                  { id: 'debate', label: 'Debate' },
                ] as const
              }
            >
              {(tab) => (
                <button
                  type="button"
                  class={styles.filterButton}
                  classList={{
                    [styles.filterButtonActive]: filterGame() === tab.id,
                  }}
                  onClick={() => setFilterGame(tab.id)}
                >
                  {tab.label}
                </button>
              )}
            </For>
          </div>

          <Show
            when={!loading()}
            fallback={<p class={styles.emptyRail}>Loading packs...</p>}
          >
            <Show
              when={filteredPacks().length > 0}
              fallback={
                <p class={styles.emptyRail}>
                  No packs yet. Create a new Quiz or Debate pack or import a
                  JSON file exported from Collection Maker.
                </p>
              }
            >
              <ul class={styles.packList}>
                <For each={filteredPacks()}>
                  {(pack) => (
                    <li>
                      <button
                        type="button"
                        class={styles.packCard}
                        classList={{
                          [styles.packCardActive]: draft()?.id === pack.id,
                        }}
                        onClick={() => selectPack(pack)}
                      >
                        <div class={styles.packCardTop}>
                          <span class={styles.packCardTitle}>{pack.title}</span>
                          <span
                            class={styles.statusPill}
                            data-status={pack.status}
                          >
                            {pack.status}
                          </span>
                        </div>
                        <span class={styles.packCardMeta}>
                          {pack.gameId === 'quiz'
                            ? 'Kviz na Eks'
                            : 'Bez Filtera'}{' '}
                          · {pack.locale.toUpperCase()} · {pack.items.length}{' '}
                          entries · v{pack.schemaVersion} r{pack.revision}
                        </span>
                      </button>
                    </li>
                  )}
                </For>
              </ul>
            </Show>
          </Show>
        </aside>

        <section class={styles.workspace} aria-label="Pack editor">
          <Show
            when={draft()}
            fallback={
              <div class={styles.panel}>
                <p class={styles.emptyWorkspace}>
                  Select a pack on the left, create a new Quiz or Debate pack,
                  or import a JSON collection file.
                </p>
              </div>
            }
          >
            {(current) => (
              <>
                <PackMetaPanel
                  meta={{
                    id: current().id,
                    gameId: current().gameId,
                    locale: current().locale,
                    title: current().title,
                    slug: current().slug,
                    slugManuallyEdited: current().slugManuallyEdited,
                    description: current().description,
                    schemaVersion: current().schemaVersion,
                    status: current().status,
                    revision: current().revision,
                    itemCount: current().items.length,
                  }}
                  dirty={dirty()}
                  saving={saving()}
                  onTitleChange={(title, autoSlug) =>
                    patchDraft((prev) => ({
                      ...prev,
                      title,
                      slug: prev.slugManuallyEdited ? prev.slug : autoSlug,
                    }))
                  }
                  onSlugChange={(slug) =>
                    patchDraft((prev) => ({
                      ...prev,
                      slug,
                      slugManuallyEdited: true,
                    }))
                  }
                  onDescriptionChange={(description) =>
                    patchDraft((prev) => ({ ...prev, description }))
                  }
                  onLocaleChange={(locale) =>
                    patchDraft((prev) => ({ ...prev, locale }))
                  }
                  onSchemaVersionChange={(schemaVersion) =>
                    patchDraft((prev) => ({ ...prev, schemaVersion }))
                  }
                  onSave={() => requestSave()}
                  onPublishToggle={(pub) => requestPublishToggle(pub)}
                  onExport={exportCurrentPack}
                  onDelete={requestDelete}
                />

                <PackItemComposer
                  draftKey={draftKey()}
                  gameId={currentGameId()}
                  editingItem={editingItem()}
                  editingIndex={editingIndex()}
                  onCommit={handleCommitItem}
                  onCancelEdit={() => setEditingIndex(null)}
                  onComposerDirtyChange={setComposerDirty}
                />

                <div class={styles.panel}>
                  <div class={styles.panelHead}>
                    <div class={styles.panelTitleRow}>
                      <h3>
                        Entries ({current().items.length} /{' '}
                        {MAX_PARTY_PACK_ITEMS})
                      </h3>
                    </div>
                  </div>
                  <PackItemsList
                    gameId={current().gameId}
                    items={current().items}
                    editingIndex={editingIndex()}
                    onMove={handleMoveItem}
                    onEdit={(idx) => setEditingIndex(idx)}
                    onRemove={handleRemoveItem}
                  />
                </div>
              </>
            )}
          </Show>
        </section>
      </div>

      <ConfirmDialog
        open={confirm.pending() !== null}
        title={confirm.pending()?.title ?? ''}
        message={confirm.pending()?.message ?? ''}
        confirmLabel={confirm.pending()?.confirmLabel}
        onConfirm={confirm.accept}
        onCancel={confirm.cancel}
      />
    </div>
  )
}
