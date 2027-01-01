import type { Component } from 'solid-js'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { shownGroupName } from '@/lib/saved-names'
import { ConfirmDialog } from './ConfirmDialog'
import { KARAOKE_STUDIO } from './karaoke-studio.messages'

export interface GroupDeleteTarget {
  id: string
  /** As it is saved. */
  name: string
  songCount: number
}

interface GroupDeleteConfirmDialogProps {
  target: GroupDeleteTarget | null
  busy: boolean
  onConfirm: () => void
  onCancel: () => void
}

export const GroupDeleteConfirmDialog: Component<
  GroupDeleteConfirmDialogProps
> = (props) => {
  const songCount = (): number => props.target?.songCount ?? 0
  const songSummary = (): string =>
    songCount() === 0
      ? KARAOKE_STUDIO.emptyGroupGoes
      : KARAOKE_STUDIO.groupSongsGo(songCount())

  return (
    <ConfirmDialog
      open={props.target !== null}
      busy={props.busy}
      title={withSlots(KARAOKE_STUDIO.deleteGroupTitle(slots('group')), {
        // Closed, with no group to ask about, the dialog draws no title.
        group: () => (
          <strong>{shownGroupName(props.target?.name ?? 'group')}</strong>
        ),
      })}
      message={
        <>
          {songSummary()}
          {` ${KARAOKE_STUDIO.cannotUndo}`}
        </>
      }
      confirmLabel={
        props.busy ? KARAOKE_STUDIO.deletingGroup : KARAOKE_STUDIO.deleteGroup
      }
      onConfirm={props.onConfirm}
      onCancel={props.onCancel}
    />
  )
}
