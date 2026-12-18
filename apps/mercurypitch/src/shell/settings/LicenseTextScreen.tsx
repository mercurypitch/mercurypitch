// ============================================================
// LicenseTextScreen: one entry of Licenses and credits, opened
// ============================================================
//
// W10 P3. Pushed over the list, under the entry's own name (ShellScreens
// titles it from licenses-list.ts). A song first says whose it is, under
// which license and what was changed in it, in words; an entry with pages to
// offer (a song's page and its license's, an MPL-2.0 library's source, as
// that license asks) has them as rows under that, in About's own link rows.
// No link sits inside a sentence: two padded targets on adjacent lines take
// each other's taps. Then each of the entry's texts, its wrapped lines
// joined for a phone (license-text.ts) and its words as stored. A text is
// built only here, for the entry opened, and a long one a stretch a frame:
// the largest (ORT's notices) is about 325 KB. The list stays read while
// this is up, so Back to it reads nothing again.

import type { JSX } from 'solid-js'
import { createMemo, createSignal, For, Index, onCleanup, Show, untrack, } from 'solid-js'
import './licenses.css'
import { drawLater, flowText, stretchesOf } from './license-text'
import { LICENSES } from './licenses.messages'
import type { NoticeEntry } from './licenses-list'
import { entryLinks, noticesRead, openedNotice, releaseNoticesIfClosed, } from './licenses-list'
import { SettingsGroup, SettingsLinkRow } from './SettingsList'

/**
 * A text flowed for the screen (license-text.ts): its wrapped paragraphs
 * joined, so the screen wraps them once, and each rule line in a span of
 * its own that keeps it on one line and clips it (licenses.css).
 */
function FlowedText(props: { text: string }): JSX.Element {
  return (
    <For each={flowText(props.text)}>
      {(piece) =>
        piece.rule ? (
          <span class="mp-license__rule">{piece.text}</span>
        ) : (
          piece.text
        )
      }
    </For>
  )
}

/**
 * One text, drawn a stretch at a time (license-text.ts): the first with the
 * screen, the rest one a frame, so neither the screen nor Back waits for a
 * long one. Closing the screen stops what is left.
 */
function LicenseText(props: { text: string }): JSX.Element {
  const stretches = stretchesOf(untrack(() => props.text))
  const [drawn, setDrawn] = createSignal<readonly string[]>(
    stretches.slice(0, 1),
  )
  onCleanup(
    drawLater(stretches.slice(1), (stretch) =>
      setDrawn((before) => [...before, stretch]),
    ),
  )
  return (
    <pre class="mp-license__text" data-testid="license-text">
      <Index each={drawn()}>
        {(stretch) => (
          <span
            class="mp-license__stretch"
            style={{ '--mp-license-chars': String(stretch().length) }}
          >
            <FlowedText text={stretch()} />
          </span>
        )}
      </Index>
    </pre>
  )
}

/**
 * "{title} by {artist}, CC BY 4.0.", then what was changed in it, as CC BY
 * asks: words only, its pages are rows.
 */
function SongCredit(props: { entry: NoticeEntry }): JSX.Element {
  return (
    <>
      <p
        class="mp-set__caption mp-license__line"
        data-testid="license-song-line"
      >
        {props.entry.by === undefined
          ? LICENSES.credit({
              name: props.entry.name,
              license: props.entry.licenseName ?? props.entry.license,
            })
          : LICENSES.creditBy({
              name: props.entry.name,
              by: props.entry.by,
              license: props.entry.licenseName ?? props.entry.license,
            })}
      </p>
      <Show when={props.entry.changes}>
        {(changes) => (
          <p
            class="mp-set__caption mp-license__line"
            data-testid="license-song-changes"
          >
            {changes()}
          </p>
        )}
      </Show>
    </>
  )
}

export function LicenseTextScreen(): JSX.Element {
  onCleanup(releaseNoticesIfClosed)

  const texts = createMemo(() => {
    const now = noticesRead()
    const entry = openedNotice()
    if (now.state !== 'ready' || entry === null) return []
    return (entry.texts ?? [])
      .map((id) => now.notices.texts[id])
      .filter((text): text is string => typeof text === 'string')
  })

  return (
    <div class="mp-set" data-testid="license-text-screen">
      <Show when={openedNotice()}>
        {(entry) => (
          <>
            <Show when={entry().group === 'songs'}>
              <SongCredit entry={entry()} />
            </Show>
            <Show when={entryLinks(entry()).length > 0}>
              <SettingsGroup id="license-links">
                <For each={entryLinks(entry())}>
                  {(link) => (
                    <SettingsLinkRow
                      id={link.id}
                      label={link.label}
                      sub={link.host}
                      href={link.href}
                    />
                  )}
                </For>
              </SettingsGroup>
            </Show>
          </>
        )}
      </Show>
      <For each={texts()}>{(text) => <LicenseText text={text} />}</For>
    </div>
  )
}
