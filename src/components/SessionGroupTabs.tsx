// ============================================================
// SessionGroupTabs — Horizontal pill tab bar for session groups
// ============================================================
//
// The website draws it as a row, over the songs and in the sidebar, where a
// group's cross comes with the mouse and its other choices with a right
// click. A finger has neither, so the app's studio asks for `rows`: one group
// a line, its buttons in sight, and the way to a new group in words.

import type { Component } from 'solid-js'
import { createSignal, For, Show } from 'solid-js'
import type { SessionGroupRecord } from '@/db'
import { shownGroupName } from '@/lib/saved-names'
import { createGroup, deleteGroupWithSessions, getGroupsReactive, renameGroup, } from '@/stores/app-store'
import { showNotification } from '@/stores/notifications-store'
import type { GroupDeleteTarget } from './GroupDeleteConfirmDialog'
import { GroupDeleteConfirmDialog } from './GroupDeleteConfirmDialog'
import { CheckSmall, DeleteGroup, FilePlus, Pencil, Trash2, X } from './icons'
import { KARAOKE_STUDIO } from './karaoke-studio.messages'
import styles from './SessionGroupTabs.module.css'

interface SessionGroupTabsProps {
  activeGroupId: string | null
  onSelectGroup: (value: string | null) => void
  /** One group a line, for a finger. */
  rows?: boolean
}

export const SessionGroupTabs: Component<SessionGroupTabsProps> = (props) => {
  const groups = () => getGroupsReactive()
  const [editingId, setEditingId] = createSignal<string | null>(null)
  const [editName, setEditName] = createSignal('')
  const [contextGroupId, setContextGroupId] = createSignal<string | null>(null)
  const [groupToDelete, setGroupToDelete] =
    createSignal<GroupDeleteTarget | null>(null)
  const [deletingGroup, setDeletingGroup] = createSignal(false)

  let addInputRef: HTMLInputElement | undefined
  let editInputRef: HTMLInputElement | undefined

  const handleCreate = () => {
    const name = editName().trim()
    if (!name) return
    void createGroup(name).then(() => {
      setEditName('')
    })
  }

  const handleRename = (groupId: string) => {
    const name = editName().trim()
    if (!name) {
      setEditingId(null)
      return
    }
    void renameGroup(groupId, name).then(() => {
      setEditingId(null)
      setEditName('')
    })
  }

  const promptDelete = (group: SessionGroupRecord) => {
    setContextGroupId(null)
    setGroupToDelete({
      id: group.id,
      name: group.name,
      songCount: group.sessionIds.length,
    })
  }

  const confirmDelete = (): void => {
    const target = groupToDelete()
    if (target === null || deletingGroup()) return
    const wasActive = props.activeGroupId === target.id
    const selectGroup = props.onSelectGroup
    setDeletingGroup(true)
    void deleteGroupWithSessions(target.id)
      .then(() => {
        if (wasActive) selectGroup(null)
        setGroupToDelete(null)
      })
      .catch(() => {
        showNotification(KARAOKE_STUDIO.groupNotDeleted, 'error')
      })
      .finally(() => setDeletingGroup(false))
  }

  const startRename = (group: SessionGroupRecord) => {
    setEditingId(group.id)
    setEditName(group.name)
    setTimeout(() => editInputRef?.focus(), 0)
  }

  return (
    <div
      class={styles.sessionGroupTabs}
      classList={{ [styles.sessionGroupRows]: props.rows === true }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <GroupDeleteConfirmDialog
        target={groupToDelete()}
        busy={deletingGroup()}
        onCancel={() => setGroupToDelete(null)}
        onConfirm={confirmDelete}
      />

      {/* "All" tab */}
      <button
        class={styles.sessionGroupTab}
        classList={{
          [styles.sessionGroupTabActive]: props.activeGroupId === null,
        }}
        onClick={() => props.onSelectGroup(null)}
        data-testid="group-tab-all"
      >
        {KARAOKE_STUDIO.all}
      </button>

      <For each={groups()}>
        {(group) => (
          <div
            class={styles.sessionGroupTabWrapper}
            style={{ position: 'relative' }}
          >
            <Show
              when={editingId() === group.id}
              fallback={
                <div
                  class={styles.sessionGroupTab}
                  classList={{
                    [styles.sessionGroupTabActive]:
                      props.activeGroupId === group.id,
                  }}
                >
                  <button
                    class={styles.sessionGroupTabLabel}
                    onClick={() => props.onSelectGroup(group.id)}
                    onContextMenu={(e) => {
                      e.preventDefault()
                      setContextGroupId(group.id)
                    }}
                    data-testid={`group-tab-${group.id}`}
                  >
                    {shownGroupName(group.name)}
                    <span class={styles.sessionGroupTabCount}>
                      {group.sessionIds.length}
                    </span>
                  </button>
                  <Show when={props.rows}>
                    <button
                      type="button"
                      class={styles.sessionGroupTabRenameBtn}
                      onClick={() => startRename(group)}
                      title={KARAOKE_STUDIO.rename}
                      data-testid={`group-tab-rename-${group.id}`}
                    >
                      <Pencil />
                    </button>
                  </Show>
                  <button
                    type="button"
                    class={styles.sessionGroupTabDeleteBtn}
                    onClick={(e) => {
                      e.stopPropagation()
                      promptDelete(group)
                    }}
                    title={KARAOKE_STUDIO.deleteGroup}
                    data-testid={`group-tab-delete-${group.id}`}
                  >
                    <Show when={props.rows} fallback={<X />}>
                      <Trash2 />
                    </Show>
                  </button>
                </div>
              }
            >
              <div class={styles.sessionGroupTabEdit}>
                <input
                  ref={editInputRef}
                  type="text"
                  class={styles.sessionGroupTabEditInput}
                  value={editName()}
                  onInput={(e) => setEditName(e.currentTarget.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRename(group.id)
                    if (e.key === 'Escape') setEditingId(null)
                  }}
                />
                <button
                  class={styles.sessionGroupTabEditBtn}
                  onClick={() => handleRename(group.id)}
                  title={KARAOKE_STUDIO.saveGroup}
                >
                  <CheckSmall />
                </button>
                <button
                  class={styles.sessionGroupTabEditBtn}
                  onClick={() => setEditingId(null)}
                  title={KARAOKE_STUDIO.cancel}
                >
                  <X />
                </button>
              </div>
            </Show>

            {/* Context menu */}
            <Show when={contextGroupId() === group.id}>
              <div
                class={styles.sessionGroupContextMenu}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  class={styles.sessionGroupContextItem}
                  onClick={() => {
                    setContextGroupId(null)
                    startRename(group)
                  }}
                >
                  <Pencil /> {KARAOKE_STUDIO.rename}
                </button>
                <button
                  class={`${styles.sessionGroupContextItem} ${styles.sessionGroupContextItemDanger}`}
                  onClick={() => promptDelete(group)}
                >
                  <DeleteGroup /> {KARAOKE_STUDIO.deleteGroupAndSongs}
                </button>
              </div>
              <div
                class={styles.sessionGroupContextBackdrop}
                onClick={() => setContextGroupId(null)}
                onContextMenu={(e) => {
                  e.preventDefault()
                  setContextGroupId(null)
                }}
              />
            </Show>
          </div>
        )}
      </For>

      {/* Add group button / input */}
      <Show
        when={editingId() === '__new__'}
        fallback={
          <button
            class={`${styles.sessionGroupTab} ${styles.sessionGroupTabAdd}`}
            onClick={() => {
              setEditingId('__new__')
              setEditName('')
              setTimeout(() => addInputRef?.focus(), 0)
            }}
            title={props.rows === true ? undefined : KARAOKE_STUDIO.newGroup}
            data-testid="group-tab-add"
          >
            <FilePlus />
            <Show when={props.rows}>{KARAOKE_STUDIO.newGroup}</Show>
          </button>
        }
      >
        <div class={styles.sessionGroupTabEdit}>
          <input
            ref={addInputRef}
            type="text"
            class={styles.sessionGroupTabEditInput}
            placeholder={KARAOKE_STUDIO.groupName}
            value={editName()}
            onInput={(e) => setEditName(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreate()
              if (e.key === 'Escape') {
                setEditingId(null)
                setEditName('')
              }
            }}
          />
          <button
            class={styles.sessionGroupTabEditBtn}
            onClick={handleCreate}
            title={KARAOKE_STUDIO.saveGroup}
          >
            <CheckSmall />
          </button>
          <button
            class={styles.sessionGroupTabEditBtn}
            onClick={() => {
              setEditingId(null)
              setEditName('')
            }}
            title={KARAOKE_STUDIO.cancel}
          >
            <X />
          </button>
        </div>
      </Show>
    </div>
  )
}
