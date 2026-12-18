// ============================================================
// LicensesScreen: Licenses and credits, pushed from About
// ============================================================
//
// W10 P3. The app's own notice first: its name, whose it is, the GNU short
// notice for the AGPL and where its source is, in words with no link, then
// a row that opens the whole license. Under it, what the phone ships from
// other people, grouped as the build wrote the list (licenses-list.ts),
// with this phone's frameworks only. Each entry opens its text on a screen
// of its own; software that is not open source opens its terms on the web
// instead, as About's policies do. Back from a text puts the list where it
// was, with the focus on the row that opened it, as Community does.

import { Capacitor } from '@capacitor/core'
import type { JSX } from 'solid-js'
import { createMemo, For, Match, onCleanup, onMount, Show, Switch, } from 'solid-js'
import './licenses.css'
import { COMMIT_SHA } from '@/lib/defaults'
import { revealRow, scrollerOf } from '../community/list-place'
import { WarnIcon } from '../icons'
import { pushScreen } from '../run-shell-store'
import { LICENSES } from './licenses.messages'
import type { AppNotice, ListPlace, NoticeEntry } from './licenses-list'
import { AGPL_NOTICE, APP_LICENSE_ID, APP_LICENSE_NAME, appLicenseEntry, copyrightLine, factParts, groupsFor, nameParts, noticesRead, openNotice, readNotices, releaseNoticesIfClosed, sourceLine, takeListPlace, } from './licenses-list'
import { SettingsGroup, SettingsLinkRow, SettingsRow } from './SettingsList'

/**
 * A name that breaks after its "/" before it breaks inside a part: at 320
 * px "@capacitor-community/keep-awake" otherwise broke at its hyphen, and a
 * package name broken there reads like a hyphenated word (licenses.css).
 * The parts are inline blocks, and Chrome names a row with a space between
 * two of them ("@capacitor-community/ keep-awake"), so a screen reader is
 * given the name whole instead of the parts.
 */
function PackageName(props: { name: string }): JSX.Element {
  const parts = (): readonly string[] => nameParts(props.name)
  return (
    <Show when={parts().length > 1} fallback={props.name}>
      <span class="mp-license__name">
        <span aria-hidden="true">
          <For each={parts()}>
            {(part) => <span class="mp-license__part">{part}</span>}
          </For>
        </span>
        <span class="mp-sr-only">{props.name}</span>
      </span>
    </Show>
  )
}

/** The line under an entry's name, its package broken as a name is. */
function EntryFacts(props: { entry: NoticeEntry }): JSX.Element {
  return (
    <For each={factParts(props.entry)}>
      {(part, index) => (
        <>
          {index() === 0 ? '' : ' · '}
          {part === props.entry.package ? <PackageName name={part} /> : part}
        </>
      )}
    </For>
  )
}

/**
 * The app's own notice, over what it ships from others. The source line is
 * words that cannot be tapped: the address and this build's commit
 * (__COMMIT_SHA__). The whole license opens from the row under it, on the
 * same screen as every other text.
 */
function AppNoticeBlock(props: {
  app: AppNotice
  onOpen: () => void
}): JSX.Element {
  return (
    <>
      <section
        class="mp-license-app"
        aria-label={props.app.name}
        data-testid="licenses-app"
      >
        <h2 class="mp-license-app__name">{props.app.name}</h2>
        <p class="mp-set__caption mp-license__line">
          {copyrightLine(props.app)}
        </p>
        <For each={AGPL_NOTICE}>
          {(paragraph) => (
            <p class="mp-set__caption mp-license__line">{paragraph}</p>
          )}
        </For>
        <p
          class="mp-set__caption mp-license__line"
          data-testid="licenses-app-source"
        >
          {sourceLine(props.app.source, COMMIT_SHA)}
        </p>
      </section>
      <SettingsGroup id="app-license">
        <SettingsRow
          id={APP_LICENSE_ID}
          label={APP_LICENSE_NAME}
          sub={props.app.license}
          onPress={() => props.onOpen()}
        />
      </SettingsGroup>
    </>
  )
}

export interface LicensesScreenProps {
  /** Test seam. The phone's own platform otherwise. */
  readonly platform?: string
}

export function LicensesScreen(props: LicensesScreenProps): JSX.Element {
  let root: HTMLDivElement | undefined
  const platform = (): string => props.platform ?? Capacitor.getPlatform()

  const groups = createMemo(() => {
    const now = noticesRead()
    return now.state === 'ready' ? groupsFor(now.notices, platform()) : []
  })
  const app = createMemo(() => {
    const now = noticesRead()
    return now.state === 'ready' ? (now.notices.app ?? null) : null
  })

  const open = (entry: NoticeEntry): void => {
    openNotice({
      id: entry.id,
      top: scrollerOf(root ?? null)?.scrollTop ?? 0,
    })
    pushScreen('license-text')
  }

  /** Back from a text: the list as it was, the focus on the row that opened it. */
  const returnTo = (place: ListPlace): void => {
    const scroller = scrollerOf(root ?? null)
    if (scroller !== null) scroller.scrollTop = place.top
    const row = [
      ...(root?.querySelectorAll<HTMLElement>('[data-settings-row]') ?? []),
    ].find((candidate) => candidate.dataset.settingsRow === place.id)
    if (row === undefined) return
    row.focus({ preventScroll: true })
    if (scroller !== null) revealRow(row, scroller)
  }

  onMount(() => {
    readNotices()
    const place = takeListPlace()
    if (place !== null) returnTo(place)
  })
  onCleanup(releaseNoticesIfClosed)

  return (
    <div class="mp-set" data-testid="licenses-screen" ref={root}>
      <Switch>
        <Match when={noticesRead().state === 'failed'}>
          {/* An alert, as the shell's other errors that appear are: a
              status region inserted with its words already in it is often
              not read out. */}
          <div
            class="mp-set-note mp-set-note--warn"
            role="alert"
            data-testid="licenses-failed"
          >
            <WarnIcon size={20} />
            <p>{LICENSES.failed}</p>
          </div>
        </Match>
        <Match when={app() !== null || groups().length > 0}>
          <Show when={app()}>
            {(notice) => (
              <AppNoticeBlock
                app={notice()}
                onOpen={() => open(appLicenseEntry(notice()))}
              />
            )}
          </Show>
          <For each={groups()}>
            {(group) => (
              <SettingsGroup id={group.id} title={group.title}>
                <For each={group.entries}>
                  {(entry) =>
                    entry.openSource === false && entry.terms !== undefined ? (
                      <SettingsLinkRow
                        id={entry.id}
                        label={<PackageName name={entry.name} />}
                        sub={<EntryFacts entry={entry} />}
                        href={entry.terms}
                      />
                    ) : (
                      <SettingsRow
                        id={entry.id}
                        label={<PackageName name={entry.name} />}
                        sub={<EntryFacts entry={entry} />}
                        onPress={() => open(entry)}
                      />
                    )
                  }
                </For>
              </SettingsGroup>
            )}
          </For>
        </Match>
      </Switch>
    </div>
  )
}
