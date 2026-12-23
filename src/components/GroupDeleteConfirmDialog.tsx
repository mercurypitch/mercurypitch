import type { Component } from 'solid-js'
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
      title={KARAOKE_STUDIO.deleteGroupTitle({
        // Closed, with no group to ask about, the dialog draws no title.
        group: shownGroupName(props.target?.name ?? 'group'),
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
