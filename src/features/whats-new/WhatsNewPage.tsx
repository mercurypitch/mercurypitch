// ============================================================
// What's New — one page per release, shown once and then on request
// ============================================================
//
// A full-screen overlay rather than a tab: it is something you read once
// and leave, and a tab that is only interesting for a week is a tab that
// is dead for the rest of the year. It is reachable at #/whats-new and
// from the Home header, so "where was that thing about Piano Night" has an
// answer after the announcement is gone.
//
// The content is data (whats-new-content.tsx), and in English. This file is
// the renderer, with the frame's own words in whats-new-page.messages.ts;
// adding a release should never mean editing either.

import type { Component } from 'solid-js'
import { For, onCleanup, onMount, Show } from 'solid-js'
import { Sparkles, X } from '@/components/icons'
import type { Release } from './whats-new-content'
import { WHATS_NEW_PAGE } from './whats-new-page.messages'
import styles from './WhatsNewPage.module.css'

export interface WhatsNewPageProps {
  release: Release
  onClose: () => void
}

export const WhatsNewPage: Component<WhatsNewPageProps> = (props) => {
  let closeRef: HTMLButtonElement | undefined

  onMount(() => {
    // The overlay is the whole screen; the keyboard needs to start inside
    // it, and Escape has to work the way every other overlay here does.
    closeRef?.focus()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') props.onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    onCleanup(() => window.removeEventListener('keydown', onKeyDown))
  })

  return (
    <div
      class={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="whats-new-title"
      data-testid="whats-new"
    >
      <div class={styles.page}>
        <header class={styles.header}>
          <div>
            <p class={styles.eyebrow}>
              <Sparkles />
              {WHATS_NEW_PAGE.newIn({ version: props.release.version })}
            </p>
            <h1 class={styles.title} id="whats-new-title">
              {WHATS_NEW_PAGE.title}
            </h1>
          </div>
          <button
            ref={closeRef}
            type="button"
            class={styles.closeBtn}
            onClick={() => props.onClose()}
            aria-label={WHATS_NEW_PAGE.close}
            data-testid="whats-new-close"
          >
            <X />
          </button>
          <p class={styles.headline}>{props.release.headline}</p>
        </header>

        <div class={styles.highlights}>
          <For each={props.release.highlights}>
            {(item) => (
              <section
                class={styles.highlight}
                data-testid={`whats-new-${item.id}`}
              >
                <div class={styles.highlightHead}>
                  <span class={styles.highlightIcon}>{item.icon()}</span>
                  <h2 class={styles.highlightTitle}>{item.title}</h2>
                </div>
                <p class={styles.highlightBody}>{item.body}</p>
                {/* Reading "open the Progress tab" and then having to go find
                    it is most of the reason a release page gets closed with
                    nothing tried, so every highlight that can be acted on
                    carries the way there. It is a pill on its own row inside
                    the chip (see .tryIt) — inline it landed wherever the
                    sentence happened to end and no two cards agreed, and a
                    full-width button per card made seven of them a stack of
                    slabs. Closing first marks the release read, so arriving
                    somewhere new ends the announcement rather than leaving a
                    panel to dismiss later. */}
                <p class={styles.tryIt}>
                  <span>
                    <span class={styles.tryItLabel}>
                      {WHATS_NEW_PAGE.tryIt}{' '}
                    </span>
                    {item.tryIt}
                  </span>
                  <Show when={item.go}>
                    {(go) => (
                      <button
                        type="button"
                        class={styles.goLink}
                        data-testid={`whats-new-go-${item.id}`}
                        onClick={() => {
                          props.onClose()
                          go().run()
                        }}
                      >
                        {go().label}
                        <span aria-hidden="true"> &rsaquo;</span>
                      </button>
                    )}
                  </Show>
                </p>
              </section>
            )}
          </For>
        </div>

        <section class={styles.alsoCard}>
          <h2 class={styles.alsoTitle}>{WHATS_NEW_PAGE.also}</h2>
          <ul class={styles.alsoList}>
            <For each={props.release.alsoIn}>{(line) => <li>{line}</li>}</For>
          </ul>
        </section>

        <div class={styles.footer}>
          <button
            type="button"
            class={styles.primaryBtn}
            onClick={() => props.onClose()}
            data-testid="whats-new-done"
          >
            {WHATS_NEW_PAGE.start}
          </button>
          <p class={styles.footNote}>
            {WHATS_NEW_PAGE.footnote({ date: props.release.date })}
          </p>
        </div>
      </div>
    </div>
  )
}
