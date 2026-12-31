// ============================================================
// AdminGamesSection — the Party Games part of the Content Studio
// ============================================================
//
// Two views: the packs, and how much the games are played. The packs stay
// mounted behind Usage, so a look at the numbers costs no unsaved edit.

import type { JSX } from 'solid-js'
import { createSignal, Show } from 'solid-js'
import { AdminGamesPage } from './AdminGamesPage'
import styles from './AdminGamesPage.module.css'
import { GamesUsagePanel } from './games-usage/GamesUsagePanel'
import { PressGroup } from './games-usage/PressGroup'

export interface AdminGamesSectionProps {
  adminKey: string
  onDirtyChange?: (dirty: boolean) => void
  onChangeKey?: () => void
}

type GamesView = 'packs' | 'usage'

const VIEWS = [
  { id: 'packs', label: 'Packs' },
  { id: 'usage', label: 'Usage' },
] as const

export function AdminGamesSection(props: AdminGamesSectionProps): JSX.Element {
  const [view, setView] = createSignal<GamesView>('packs')
  return (
    <div class={styles.page}>
      <PressGroup
        label="Party games view"
        options={VIEWS}
        chosen={view()}
        onChoose={setView}
      />
      <div hidden={view() !== 'packs'}>
        <AdminGamesPage
          adminKey={props.adminKey}
          onDirtyChange={props.onDirtyChange}
          onChangeKey={props.onChangeKey}
        />
      </div>
      <Show when={view() === 'usage'}>
        <GamesUsagePanel
          adminKey={props.adminKey}
          onChangeKey={props.onChangeKey}
        />
      </Show>
    </div>
  )
}
