// ============================================================
// Licenses and credits: the list, read when its screen opens
// ============================================================
//
// W10 P3. The native build writes third-party-notices.json at the root of
// the bundle (scripts/third-party-notices.mjs): the app's own notice, every
// entry the phone ships, grouped, and the license texts they open, each
// stored once. It is about
// half a megabyte, so no chunk imports it (assert-bundle checks that no JS
// file holds a text of it). The list's screen reads it when it opens, the
// text's screen shows what that read brought, and the read is let go once
// the stack holds neither screen. A list opened again reads again, so a
// read that failed is tried once more.

import { createSignal } from 'solid-js'
import { pushedStack } from '../run-shell-store'
import { LICENSES } from './licenses.messages'

/** Where the build puts the list: the root of the bundle, beside index.html. */
export const NOTICES_URL = '/third-party-notices.json'

export type NoticeGroupId =
  | 'libraries'
  | 'phone-frameworks'
  | 'fonts'
  | 'models'
  | 'songs'
  | 'other-software'

export interface NoticeGroup {
  readonly id: NoticeGroupId
  readonly title: string
}

/**
 * The groups, in the order the build sorts them, under their titles. A
 * title is read when it is shown, in the language of the moment.
 */
export const NOTICE_GROUPS: readonly NoticeGroup[] = [
  {
    id: 'libraries',
    get title(): string {
      return LICENSES.libraries
    },
  },
  {
    id: 'phone-frameworks',
    get title(): string {
      return LICENSES.phoneFrameworks
    },
  },
  {
    id: 'fonts',
    get title(): string {
      return LICENSES.fonts
    },
  },
  {
    id: 'models',
    get title(): string {
      return LICENSES.models
    },
  },
  {
    id: 'songs',
    get title(): string {
      return LICENSES.songs
    },
  },
  {
    id: 'other-software',
    get title(): string {
      return LICENSES.otherSoftware
    },
  },
]

/** One entry, as scripts/third-party-notices.mjs writes it. */
export interface NoticeEntry {
  readonly id: string
  /** `app` for the app's own license (appLicenseEntry), which no group lists. */
  readonly group: NoticeGroupId | 'app'
  readonly name: string
  /** The npm package, where the name is not it: a font's family names it. */
  readonly package?: string
  readonly version?: string
  readonly by?: string
  /** An SPDX id, or a LicenseRef with its name in `licenseName`. */
  readonly license: string
  readonly licenseName?: string
  readonly licenseUrl?: string
  /** False for software whose terms are not an open-source license. */
  readonly openSource?: boolean
  readonly url?: string
  readonly source?: string
  /** The terms page of software that is not open source. */
  readonly terms?: string
  /** Shipped on this platform's phones only; on both without it. */
  readonly platform?: 'ios' | 'android'
  /** What was changed in a song, as CC BY asks to be said. */
  readonly changes?: string
  /** Ids into the list's `texts`. */
  readonly texts?: readonly string[]
}

/**
 * The app's own notice, as the build writes it from APP_NOTICE in
 * third-party/entries.mjs: every part a string, and `text` an id into the
 * list's `texts` (the repository's LICENSE).
 */
export interface AppNotice {
  readonly name: string
  readonly holder: string
  readonly years: string
  /** An SPDX id: AGPL-3.0-or-later, which AGPL_NOTICE's words state. */
  readonly license: string
  /** The source's address, with no scheme: words, never a link. */
  readonly source: string
  readonly text: string
}

export interface Notices {
  readonly entries: readonly NoticeEntry[]
  readonly texts: Readonly<Record<string, string>>
  /** Absent from a list whose notice lacks a part: nothing is drawn for it. */
  readonly app?: AppNotice
}

/**
 * The GNU short notice for the AGPL, in the words the license's own "How to
 * Apply These Terms" section gives for version 3 or any later version. It
 * is legal text: its words stay as they are, the warranty sentence too.
 * LicensesScreen.notice.test.tsx compares it with the repository's LICENSE.
 */
export const AGPL_NOTICE: readonly string[] = [
  'This program is free software: you can redistribute it and/or modify it under the terms of the GNU Affero General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.',
  'This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU Affero General Public License for more details.',
  'You should have received a copy of the GNU Affero General Public License along with this program. If not, see <https://www.gnu.org/licenses/>.',
]

/** The row under the notice that opens the whole license, and its screen's id. */
export const APP_LICENSE_ID = 'app:license'

/** The name the license's row and its screen carry. */
export const APP_LICENSE_NAME = 'GNU Affero General Public License'

/** "Copyright © 2026 Irchiinnuss". */
export function copyrightLine(app: AppNotice): string {
  return `Copyright © ${app.years} ${app.holder}`
}

/**
 * Where the source is, and the commit this build was made from: a short
 * hash, as the build's constant holds it (__COMMIT_SHA__). A build made
 * without git has none, and its line names the address alone.
 */
export function sourceLine(address: string, commit: string): string {
  return /^[0-9a-f]{7,40}$/i.test(commit)
    ? LICENSES.sourceWithCommit({ address, commit: commit.slice(0, 7) })
    : LICENSES.source({ address })
}

/** The app's license as an entry, so its text opens as every other one does. */
export function appLicenseEntry(app: AppNotice): NoticeEntry {
  return {
    id: APP_LICENSE_ID,
    group: 'app',
    name: APP_LICENSE_NAME,
    license: app.license,
    texts: [app.text],
  }
}

export type NoticesRead =
  | { readonly state: 'idle' }
  | { readonly state: 'reading' }
  | { readonly state: 'ready'; readonly notices: Notices }
  | { readonly state: 'failed' }

/** The entry whose text is open, and how far the list was scrolled then. */
export interface ListPlace {
  readonly id: string
  readonly top: number
}

const GROUP_IDS: ReadonlySet<string> = new Set(
  NOTICE_GROUPS.map((group) => group.id),
)

const [read, setRead] = createSignal<NoticesRead>({ state: 'idle' })
const [opened, setOpened] = createSignal<ListPlace | null>(null)
/** Bumped as a read is let go, so one that lands after that keeps nothing. */
let generation = 0

/** What the list's screen shows: nothing yet, the list, or that it failed. */
export function noticesRead(): NoticesRead {
  return read()
}

const filled = (value: unknown): value is string =>
  typeof value === 'string' && value !== ''

function isEntry(value: unknown): value is NoticeEntry {
  if (typeof value !== 'object' || value === null) return false
  const entry = value as Record<string, unknown>
  return (
    filled(entry.id) &&
    filled(entry.name) &&
    filled(entry.license) &&
    typeof entry.group === 'string' &&
    GROUP_IDS.has(entry.group)
  )
}

const APP_PARTS = [
  'name',
  'holder',
  'years',
  'license',
  'source',
  'text',
] as const

/** The app's notice, when the build wrote every part of it. */
function appOf(value: unknown): AppNotice | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const app = value as Record<string, unknown>
  return APP_PARTS.every((part) => filled(app[part]))
    ? (app as unknown as AppNotice)
    : undefined
}

/** The list as the build wrote it, or null for anything else. */
export function noticesOf(value: unknown): Notices | null {
  if (typeof value !== 'object' || value === null) return null
  const file = value as Record<string, unknown>
  if (file.version !== 1 || !Array.isArray(file.entries)) return null
  if (typeof file.texts !== 'object' || file.texts === null) return null
  const entries: unknown[] = file.entries
  if (!entries.every(isEntry)) return null
  const app = appOf(file.app)
  return {
    entries,
    texts: file.texts as Record<string, string>,
    ...(app === undefined ? {} : { app }),
  }
}

/**
 * Read the list, once for each opening of its screen. A read already out,
 * or one that landed, is kept; a failed one stays failed until the screen
 * closes, as its words ask.
 */
export function readNotices(): void {
  if (read().state !== 'idle') return
  const mine = generation
  setRead({ state: 'reading' })
  void fetch(NOTICES_URL)
    .then(async (response) =>
      response.ok ? noticesOf(await response.json()) : null,
    )
    .catch(() => null)
    .then((notices) => {
      if (mine !== generation) return
      setRead(
        notices === null ? { state: 'failed' } : { state: 'ready', notices },
      )
    })
}

/**
 * Let the list go once neither of its screens is on the stack. Each screen
 * calls this as it is taken down; while the other one is up (a text opened
 * over the list, or Back from a text to it) the list stays.
 */
export function releaseNoticesIfClosed(): void {
  const stack = pushedStack()
  if (stack.includes('licenses') || stack.includes('license-text')) return
  generation += 1
  setRead({ state: 'idle' })
  setOpened(null)
}

/** The groups this phone shows, each with its entries; an empty one is left out. */
export function groupsFor(
  notices: Notices,
  platform: string,
): (NoticeGroup & { readonly entries: readonly NoticeEntry[] })[] {
  return NOTICE_GROUPS.map((group) => ({
    ...group,
    entries: notices.entries.filter(
      (entry) =>
        entry.group === group.id &&
        (entry.platform === undefined || entry.platform === platform),
    ),
  })).filter((group) => group.entries.length > 0)
}

/**
 * The facts under an entry's name: who made it, the package it comes in when
 * the name is not that (a font's family), which version, which license.
 */
export function factParts(entry: NoticeEntry): readonly string[] {
  return [
    entry.by,
    entry.package,
    entry.version,
    entry.licenseName ?? entry.license,
  ].filter((part): part is string => part !== undefined && part !== '')
}

/** The line under an entry's name, as words. */
export function entryFacts(entry: NoticeEntry): string {
  return factParts(entry).join(' · ')
}

/**
 * A name in the parts it may break between: after each "/", so a scoped
 * package breaks after its scope before it breaks inside either part
 * ("@capacitor-community/" and "keep-awake"). One part for any other name.
 */
export function nameParts(name: string): readonly string[] {
  const pieces = name.split('/')
  return pieces
    .map((piece, index) => (index < pieces.length - 1 ? `${piece}/` : piece))
    .filter((part) => part !== '')
}

/** A page outside the app that a text's screen links, in a row of its own. */
export interface NoticeLink {
  /** Stable name for tests: the row's `data-settings-row`. */
  readonly id: string
  readonly label: string
  readonly href: string
  /** The row's second line: the host the tap leads to. */
  readonly host: string | undefined
}

/** The host of a page, or nothing for an address that is not a URL. */
export function hostOf(href: string): string | undefined {
  try {
    return new URL(href).hostname
  } catch {
    return undefined
  }
}

/**
 * The pages an opened entry links: a song's own page and its license's, and
 * an MPL-2.0 library's source, which that license asks to be offered. Each
 * is a row under the words, never a link inside them: two links in one
 * sentence, each with a 44 px target, take each other's taps.
 */
export function entryLinks(entry: NoticeEntry): readonly NoticeLink[] {
  const pages: readonly (readonly [string, string, string | undefined])[] =
    entry.group === 'songs'
      ? [
          ['license-link-song', LICENSES.songPage, entry.url],
          ['license-link-license', LICENSES.licensePage, entry.licenseUrl],
        ]
      : entry.license === 'MPL-2.0'
        ? [['license-link-source', LICENSES.sourceCode, entry.source]]
        : []
  return pages.flatMap(([id, label, href]) =>
    href === undefined || href === ''
      ? []
      : [{ id, label, href, host: hostOf(href) }],
  )
}

/** Open an entry's text, keeping where the list was for the way back. */
export function openNotice(place: ListPlace): void {
  setOpened(place)
}

/** The entry whose text is open, while the list is read: the app's license too. */
export function openedNotice(): NoticeEntry | null {
  const id = opened()?.id
  const now = read()
  if (id === undefined || now.state !== 'ready') return null
  if (id === APP_LICENSE_ID) {
    return now.notices.app === undefined
      ? null
      : appLicenseEntry(now.notices.app)
  }
  return now.notices.entries.find((entry) => entry.id === id) ?? null
}

/** The name the open text's bar carries, or null with none open. */
export function openedNoticeName(): string | null {
  return openedNotice()?.name ?? null
}

/** Where the list was when a text was opened from it, given once on Back. */
export function takeListPlace(): ListPlace | null {
  const place = opened()
  setOpened(null)
  return place
}

export function resetNoticesForTests(): void {
  generation += 1
  setRead({ state: 'idle' })
  setOpened(null)
}
