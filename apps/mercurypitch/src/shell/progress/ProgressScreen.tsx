// ============================================================
// ProgressScreen — the Progress tab, as the native app draws it
// ============================================================
//
// The web's record, the phone's page. The record is the web route's own
// (useProgressRecord): the identity-safe read, the snapshot built from it,
// the moment and history filter chosen, the telemetry, and the share
// studio's evidence, dropped the moment the identity on the phone changes.
// The page (ProgressView) draws that snapshot in the native rooms' cards,
// with the shell's icons and sheets; nothing here makes a claim the web
// page does not.
//
// Share opens the web's studio in a sheet (ProgressShareStudio, inline):
// the sheet is the dialog, its trap and its scroll. The league card opens
// the phone's own Leagues screen, and a step the record offers the phone's
// own place for it, never a page of the website's (progress-lines.ts
// phonePlace): Voice Constellation (ConstellationScreen.tsx) pushed over
// the page, the exercises as the Sing room's list. A moment the pager
// swipes to is drawn in full from the same view model
// (progressMomentToView).
//
// Behind NATIVE_PROGRESS, as a lazy chunk the shell lends the app through
// the bridge (NativeShell.tsx, App.tsx): a build without the switch has
// none of it, and its tab draws the web page.

import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import './progress.css'
import './progress-cards.css'
import './progress-sheets.css'
import { Sheet } from '@/components/mobile/Sheet'
import { findProgressMoment, progressMomentToView, } from '@/features/progress/progress-view-model'
import type { ProgressActionView, ProgressMomentView, } from '@/features/progress/ProgressPage'
import { ProgressShareStudio } from '@/features/progress/ProgressShareStudio'
import { useProgressRecord } from '@/features/progress/useProgressRecord'
import { TAB_SINGING } from '@/features/tabs/constants'
import { requestSingRoomList } from '@/stores/native-shell-store'
import { onboardingDue } from '../../onboarding/onboarding-flag'
import { pushScreen } from '../run-shell-store'
import { goToTab } from '../shell-navigation'
import { phonePlace } from './progress-lines'
import { PROGRESS_PAGE } from './progress-page.messages'
import { useSheetBack } from './progress-parts'
import { ProgressView } from './ProgressView'

/**
 * The Sing room, with its list of exercises open. A new install's first
 * visit there is the welcome flow's (onboarding-layer.ts), which leads to
 * an exercise itself: the list is a sheet and would open over it.
 */
function openExercises(): void {
  if (!onboardingDue()) requestSingRoomList('exercises')
  goToTab(TAB_SINGING)
}

/** Open the phone's own place for a step. A link's address opens itself. */
function openPlace(action: ProgressActionView): void {
  const place = phonePlace(action)
  if (place?.opens === 'screen') pushScreen(place.screen)
  if (place?.opens === 'exercises') openExercises()
}

export function ProgressScreen(): JSX.Element {
  const record = useProgressRecord()

  const momentFor = (id: string): ProgressMomentView | undefined => {
    const model = record.model()
    if (model === undefined) return undefined
    const moment = findProgressMoment(model, id)
    return moment === undefined
      ? undefined
      : progressMomentToView(model, moment)
  }

  useSheetBack(record.shareOpen, record.closeShare)

  return (
    <ProgressView
      status={record.status()}
      snapshot={record.snapshot()}
      errorMessage={record.errorMessage()}
      emptyAction={record.emptyAction}
      momentFor={momentFor}
      onRetry={record.retry}
      onAction={(action) => {
        record.recordAction(action)
        openPlace(action)
      }}
      onShareMoment={record.openShare}
      onPeriodChange={record.changePeriod}
      onMomentSelect={record.selectMoment}
      onHistoryFilterChange={record.filterHistory}
      onOpenLeague={(action) => {
        if (action !== undefined) record.recordAction(action)
        pushScreen('leagues')
      }}
    >
      <Show when={record.shareMoment()}>
        {(moment) => (
          <Sheet
            isOpen={record.shareOpen()}
            close={record.closeShare}
            ariaLabel={PROGRESS_PAGE.shareMoment}
            snap="tall"
            class="mp-prog-share-sheet"
          >
            <ProgressShareStudio
              open={record.shareOpen()}
              moment={moment()}
              presentation="inline"
              onClose={record.closeShare}
              onOutcome={record.recordShareOutcome}
            />
          </Sheet>
        )}
      </Show>
    </ProgressView>
  )
}
