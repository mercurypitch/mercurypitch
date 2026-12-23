// ============================================================
// The native Progress page's small parts, shared by its cards and sheets
// ============================================================
//
// Tiles for a figure and its words, an action as the phone opens it, a row
// that leads somewhere, the round glass button, a sheet's top line, and the
// glyph each kind of run wears.
// Every glyph is the shell's own (../icons.tsx).

import type { JSX } from 'solid-js'
import { createEffect, For, onCleanup, Show, splitProps } from 'solid-js'
import { ROOM_KIT } from '@/components/room-kit/room-kit.messages'
import type { ProgressActionView, ProgressEvidenceView, ProgressSourceKind, } from '@/features/progress/ProgressPage'
import { registerRoomBack } from '@/stores/native-shell-store'
import { CalendarIcon, ChevronIcon, CloseIcon, MicIcon, PrintIcon, PulseIcon, RefreshIcon, SparkleIcon, TargetIcon, TrophyIcon, } from '../icons'
import type { MomentGlyph } from './progress-lines'
import { linkHref } from './progress-lines'

/** The glyph a kind of run wears, beside its word: never its tint alone. */
export function SourceIcon(props: {
  source: ProgressSourceKind
  size?: number
}): JSX.Element {
  return (
    <>
      {props.source === 'practice' ? (
        <MicIcon size={props.size} />
      ) : props.source === 'exercise' ? (
        <PulseIcon size={props.size} />
      ) : props.source === 'challenge' ? (
        <TargetIcon size={props.size} />
      ) : (
        <CalendarIcon size={props.size} />
      )}
    </>
  )
}

/** The glyph on a moment's chip. */
export function MomentIcon(props: { glyph: MomentGlyph }): JSX.Element {
  const icons: Record<MomentGlyph, () => JSX.Element> = {
    calendar: () => <CalendarIcon size={16} />,
    pulse: () => <PulseIcon size={16} />,
    print: () => <PrintIcon size={16} />,
    mic: () => <MicIcon size={16} />,
    trophy: () => <TrophyIcon size={16} />,
    target: () => <TargetIcon size={16} />,
    return: () => <RefreshIcon size={16} />,
    sparkle: () => <SparkleIcon size={16} />,
  }
  return <>{icons[props.glyph]()}</>
}

/** Past this many characters a tile's figure is set smaller (progress.css). */
const LONG_FIGURE = 7

/** Figures with their words, two to a row: "4" over "active weeks". */
export function Tiles(props: {
  facts: readonly ProgressEvidenceView[]
}): JSX.Element {
  return (
    <Show when={props.facts.length > 0}>
      <dl class="mp-prog-tiles">
        <For each={props.facts}>
          {(fact) => (
            <div class="mp-prog-tile" data-fact={fact.id}>
              <dt class="mp-prog-tile__words">{fact.label}</dt>
              <dd
                class="mp-prog-tile__value"
                data-long={fact.value.length > LONG_FIGURE ? 'on' : undefined}
              >
                {fact.value}
              </dd>
              <Show when={fact.detail}>
                {(detail) => <dd class="mp-prog-tile__detail">{detail()}</dd>}
              </Show>
            </div>
          )}
        </For>
      </dl>
    </Show>
  )
}

/** A count and what it counts, as a tile: "3" over "active days". */
export function CountTile(props: {
  id: string
  count: number
  words: string
}): JSX.Element {
  return (
    <div class="mp-prog-tile" data-fact={props.id}>
      <span class="mp-prog-tile__value">{props.count}</span>
      <span class="mp-prog-tile__words">{props.words}</span>
    </div>
  )
}

export interface ActionLinkProps {
  action: ProgressActionView
  class: string
  onAction?: (action: ProgressActionView) => void
  children: JSX.Element
}

/**
 * An action as the phone opens it: a link where its address opens the
 * place, a button where the phone opens the place itself or the step has
 * none (progress-lines.ts linkHref). Its `data-` attributes go on either.
 */
export function ActionLink(props: ActionLinkProps): JSX.Element {
  const [own, data] = splitProps(props, [
    'action',
    'class',
    'onAction',
    'children',
  ])
  const follow = (): void => own.onAction?.(own.action)
  return (
    <Show
      when={linkHref(own.action)}
      fallback={
        <button type="button" {...data} class={own.class} onClick={follow}>
          {own.children}
        </button>
      }
    >
      {(href) => (
        <a {...data} class={own.class} href={href()} onClick={follow}>
          {own.children}
        </a>
      )}
    </Show>
  )
}

export interface ActionRowProps {
  action: ProgressActionView
  /** The smaller line under the action's name. */
  line?: string
  /** The row's own picture or glyph, at its leading edge. */
  lead?: JSX.Element
  onAction?: (action: ProgressActionView) => void
}

/** A row that leads somewhere in the app. */
export function ActionRow(props: ActionRowProps): JSX.Element {
  return (
    <ActionLink
      class="mp-prog-row"
      action={props.action}
      data-action={props.action.id}
      onAction={props.onAction}
    >
      <Show when={props.lead}>
        {(lead) => (
          <span class="mp-prog-row__lead" aria-hidden="true">
            {lead()}
          </span>
        )}
      </Show>
      <span class="mp-prog-row__text">
        <span class="mp-prog-row__name">{props.action.label}</span>
        <Show when={props.line}>
          {(line) => <span class="mp-prog-row__line">{line()}</span>}
        </Show>
      </span>
      <ChevronIcon class="mp-prog-row__chev" size={20} />
    </ActionLink>
  )
}

/** A sheet's top line: what it is about, its title, and Close. */
export function SheetTop(props: {
  eyebrow?: string
  title: string
  titleId: string
  onClose: () => void
}): JSX.Element {
  return (
    <div class="mp-prog-sheet__top">
      <div class="mp-prog-sheet__titles">
        <Show when={props.eyebrow}>
          {(eyebrow) => <p class="mp-prog-meta">{eyebrow()}</p>}
        </Show>
        <h2 class="mp-prog-sheet__title" id={props.titleId}>
          {props.title}
        </h2>
      </div>
      <button
        type="button"
        class="mp-prog-round"
        aria-label={ROOM_KIT.close}
        data-testid="progress-sheet-close"
        onClick={() => props.onClose()}
      >
        <CloseIcon size={22} />
      </button>
    </div>
  )
}

/**
 * Back closes a sheet the page laid over its tab, as it does a room's
 * (native-shell-store.ts registerRoomBack), for as long as it is open.
 */
export function useSheetBack(open: () => boolean, close: () => void): void {
  createEffect(() => {
    if (!open()) return
    onCleanup(
      registerRoomBack(() => {
        close()
        return true
      }),
    )
  })
}
