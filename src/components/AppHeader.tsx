// ============================================================
// AppHeader: the bar over every page of the website's app
// ============================================================
//
// The menu button, the name, what a practice tab has loaded, the guide, the
// tabs, and at the far end the voice pill, the account and the version. Its
// styles are AppHeader.css, which App loads. The phone app draws its own
// chrome, so App mounts this on the website alone.

import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import { applyPersistedValue } from '@/lib/storage'
import { setSidebarCollapsed, setSidebarOpen, triggerTargetFocus, } from '@/stores/ui-store'
import { HeaderAccount } from './account/HeaderAccount'
import { APP_HEADER } from './app-header.messages'
import { PianoKeys } from './icons'
import { InstallAppButton } from './InstallAppButton'
import { SupportBadge } from './SupportBadge'
import { WalkthroughControl } from './WalkthroughControl'

/** What a practice tab has loaded, for the pill that names it. */
export interface HeaderPracticeContext {
  tab: 'singing' | 'piano' | 'guitar'
  /** The song's name; a melody of the singer's own may have none. */
  name: string | undefined
  /** Who sings along, and their picture: the Sing tab alone. */
  character?: string
  avatar?: string
}

export interface AppHeaderProps {
  /**
   * The docked voice pill shares this row with the title, and a phone's row
   * is about three hundred pixels wide. While it has words to show, the title
   * steps aside and the transcript takes the room; a few seconds after the
   * last of them it is a mic and a cog again, and the title returns. Never on
   * a desktop: the pill floats there and takes nothing from this row.
   */
  talking: boolean
  context: HeaderPracticeContext | null
  onMenu: () => void
  onTitle: () => void
  onOpenGuide: () => void
  /** The desktop's tab bar; a phone has its own at the foot of the page. */
  tabs: JSX.Element
  /** The voice pill, where it is docked up here and not floating. */
  voice: JSX.Element
}

const GuitarGlyph = (): JSX.Element => (
  <svg
    class="header-melody-glyph"
    viewBox="0 0 24 24"
    width="18"
    height="18"
    aria-hidden="true"
  >
    <g transform="rotate(45 12 12)" fill="currentColor">
      <path d="M10.7 1.6h2.6l.55 3.1h-3.7z" />
      <path d="M11.05 5.4h1.9l.25 5.2h-2.4z" />
      <path
        fill-rule="evenodd"
        d="M12 10.3c2.7 0 3.9 1.3 3.5 2.8-.2.9-.2 1.4.4 2.4 1 1.7.1 6.2-3.9 6.2s-4.9-4.5-3.9-6.2c.6-1 .6-1.5.4-2.4-.4-1.5.8-2.8 3.5-2.8zm0 2.7a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5z"
      />
    </g>
  </svg>
)

/** Opens the sidebar where the loaded song, or its singer, is chosen. */
function openChooser(tab: HeaderPracticeContext['tab']): void {
  setSidebarCollapsed(false)
  setSidebarOpen(true)
  if (tab === 'singing') {
    applyPersistedValue('sidebar-character-open', 'true')
    triggerTargetFocus(['sidebar-character', 'sidebar-library'])
  } else {
    triggerTargetFocus('sidebar-library')
  }
}

/** The song a practice tab has loaded, as a button that changes it. */
function PracticeContextPill(props: {
  context: HeaderPracticeContext
}): JSX.Element {
  const name = (): string => props.context.name ?? APP_HEADER.untitled
  const loaded = (): string => {
    const character = props.context.character
    return character === undefined
      ? APP_HEADER.loaded({ song: name() })
      : APP_HEADER.loadedWith({ song: name(), character })
  }
  return (
    <button
      type="button"
      class="header-melody-context"
      onClick={() => openChooser(props.context.tab)}
      title={loaded()}
    >
      <Show
        when={props.context.tab === 'singing'}
        fallback={
          props.context.tab === 'piano' ? (
            <PianoKeys class="header-melody-glyph" size={18} />
          ) : (
            <GuitarGlyph />
          )
        }
      >
        <img
          class="header-melody-avatar"
          src={props.context.avatar}
          alt=""
          aria-hidden="true"
        />
      </Show>
      <span class="header-melody-name">{name()}</span>
      <Show when={props.context.character != null}>
        <span class="header-melody-char">{props.context.character}</span>
      </Show>
    </button>
  )
}

export function AppHeader(props: AppHeaderProps): JSX.Element {
  return (
    <header data-voice={props.talking ? 'talking' : undefined}>
      <div class="header-left">
        <button
          class="sidebar-toggle-btn"
          onClick={() => props.onMenu()}
          title={APP_HEADER.menu}
          aria-label={APP_HEADER.menu}
        >
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path
              fill="currentColor"
              d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"
            />
          </svg>
        </button>
        <button
          id="app-title"
          class="logo-btn"
          onClick={() => props.onTitle()}
          title={APP_HEADER.toPractice}
          aria-label={APP_HEADER.toPracticeName}
        >
          <span class="app-title" role="heading" aria-level="1">
            MercuryPitch
          </span>
        </button>
        {/* On a practice tab the line under the name gives way to what is
            loaded there. Its own class (not .subtitle), so it stays visible
            on a phone. */}
        <Show
          when={props.context}
          fallback={<p class="subtitle">{APP_HEADER.tagline}</p>}
          keyed
        >
          {(context) => <PracticeContextPill context={context} />}
        </Show>
      </div>
      <div class="header-right">
        <WalkthroughControl
          showOnStart={false}
          onOpenGuide={() => props.onOpenGuide()}
        />
      </div>
      {props.tabs}

      {/* The far right of the row, after the tabs. */}
      <div class="header-support">
        {props.voice}
        {/* Renders nothing unless the browser can actually install the app
            and has not already, so it only ever crowds this row in the one
            case where it is worth the space. */}
        <InstallAppButton />
        <HeaderAccount />
        <SupportBadge />
      </div>
    </header>
  )
}
