// ============================================================
// Tab names: the pages as the menus name them, in the page's language
// ============================================================
//
// features/tabs/constants.ts keeps the English names (`tabLabel`, a group's
// `label`) for what does not turn with the language: the voice commands,
// which hear and answer English, a crash report and the ids a test looks for.
// Every room loads that file before its first paint, and so do the browser
// specs in plain Node, so it holds no messages. Whatever draws a name on a
// page of the website reads it here; tab-names.test.ts holds the two sets
// together.
//
// Each reader looks the language up as it is called. Call it in JSX or in a
// memo, where a change of language calls it again.

import type { ActiveTab } from '@/types'
import type { TabNamesMessages } from './tab-names.messages'
import { TAB_NAMES } from './tab-names.messages'

/** The pages in a menu. The five of the Lab are in none. */
const NAMED: Partial<Record<ActiveTab, string>> = TAB_NAMES

type SaidInFull = keyof TabNamesMessages['full']['cases']

/** The pages whose tab says more to a screen reader than its name. */
const IN_FULL: Readonly<Record<SaidInFull, true>> = {
  path: true,
  progress: true,
  'voice-history': true,
  singing: true,
  piano: true,
  guitar: true,
  exercises: true,
  jam: true,
  'studio-night': true,
  compose: true,
  analysis: true,
}

const isSaidInFull = (tab: ActiveTab): tab is SaidInFull =>
  Object.hasOwn(IN_FULL, tab)

/** A page's name, as its tab shows it. A page in no menu has none, and goes
 *  by its id. */
export function tabName(tab: ActiveTab): string {
  return NAMED[tab] ?? tab
}

/** What a tab says to a screen reader: its name, or a line with it. */
export function tabFullName(tab: ActiveTab): string {
  return isSaidInFull(tab) ? TAB_NAMES.full(tab) : tabName(tab)
}

/** A group of tabs in the row at the top: which one, and its pages. */
interface TabGroup {
  readonly id: Exclude<keyof TabNamesMessages['group']['cases'], 'create'>
  readonly tabs: readonly ActiveTab[]
}

/** The name over a group of tabs. The last group goes by another while it
 *  holds Studio, so that the group and its tab do not share one. */
export function tabGroupName(group: TabGroup): string {
  return TAB_NAMES.group(
    group.tabs.includes('studio-night') ? 'create' : group.id,
  )
}
