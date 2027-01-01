// ============================================================
// What the Map calls its rooms, its doors and the first stop
// ============================================================
//
// A room that is a page of the menu goes by the menu's name for it. Each
// reader looks the words up as it is called, so call it where they are drawn.

import { drillNamed } from '@/lib/domain/drill-names'
import { tabName } from '@/lib/tab-names'
import { drillName } from '@/stores/drill-name'
import type { RoomId, SideDoorId } from '../rooms'
import { FIRST_LIGHT_MAP } from './first-light-map.messages'

/** A room, as its card names it. */
export function roomTitle(id: RoomId): string {
  if (id === 'ascent') return FIRST_LIGHT_MAP.ascent
  return tabName(id === 'practice' ? 'singing' : id)
}

/** A door under the cards. The Voice Mirror is a name, and stays one. */
export function doorName(id: SideDoorId): string {
  if (id === 'mirror') return 'Voice Mirror'
  return id === 'lessons' ? FIRST_LIGHT_MAP.lessons : tabName(id)
}

/**
 * The drill or the week a first stop names. What the stop keeps of it is a
 * key, the name in English (first-stop.ts): a drill goes by the name on its
 * own card, and the one week there is by the Map's.
 */
export function detailName(detail: string): string {
  const drill = drillNamed(detail)
  return drill === undefined ? FIRST_LIGHT_MAP.rangeWeek : drillName(drill)
}
