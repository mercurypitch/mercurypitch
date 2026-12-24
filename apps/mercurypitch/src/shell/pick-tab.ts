// ============================================================
// A tab picked, on the rail or in a landscape phone's corner
// ============================================================
//
// More opens its sheet, and a tab goes to that tab. On a new install the Sing
// tab brings the native onboarding over it (onboarding-layer.ts), as the
// alley's Sing door does, so this tap readies it as that door's does: its
// code loads, the room's words are held, and the clock Merc says his first
// line on starts here, inside the tap (room-clock.ts).

import { TAB_SINGING } from '@/features/tabs/constants'
import { NATIVE_ONBOARDING } from '@/lib/native-build'
import { expectOnboarding } from '../onboarding/onboarding-layer'
import { currentTab, openMore } from './run-shell-store'
import type { RailItem } from './shell-navigation'
import { goToTab } from './shell-navigation'

export function pickTab(item: RailItem): void {
  if (item.tab === null) {
    openMore()
    return
  }
  if (NATIVE_ONBOARDING) {
    // Only on the way in: it opens as the tab arrives, and on the Sing tab
    // already there is no arrival to come.
    const arriving = item.tab === TAB_SINGING && currentTab() !== TAB_SINGING
    if (arriving) expectOnboarding({ entering: true })
  }
  goToTab(item.tab)
}
