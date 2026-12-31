// ============================================================
// ComposeToolbar: the desktop's row over the piano roll
// ============================================================
//
// Three columns: which melody is open with the four views under it, the
// transport, and whether the rows are notes or drums. A phone has one row
// instead (ComposeMobileToolbar.tsx), with the same four views as icons, so
// both read their names here.

import type { Accessor, JSX } from 'solid-js'
import { ControlOverlay } from '@/components/shared/control-bar/ControlOverlay'
import styles from '../App.module.css'
import { Drum, Music, MusicBoard, MusicNote, SlidersHorizontal, Split, } from '../icons'
import { COMPOSE_TOOLBAR } from './compose-toolbar.messages'
import type { ComposeEditorView, ComposeMobileToolbarProps, } from './ComposeMobileToolbar'

/** The four views, for the phone toolbar's icon-only tab row. */
export const COMPOSE_VIEWS: ComposeMobileToolbarProps['views'] = [
  {
    id: 'piano-roll',
    get label() {
      return COMPOSE_TOOLBAR.pianoRoll
    },
    icon: () => <MusicBoard />,
  },
  {
    id: 'sheet-music',
    get label() {
      return COMPOSE_TOOLBAR.sheetMusic
    },
    testId: 'view-sheet-music',
    icon: () => <Music />,
  },
  {
    id: 'split',
    get label() {
      return COMPOSE_TOOLBAR.splitName
    },
    testId: 'view-split',
    icon: () => <Split />,
  },
  {
    id: 'session-editor',
    get label() {
      return COMPOSE_TOOLBAR.sessionEditor
    },
    testId: 'view-session-editor',
    icon: () => <SlidersHorizontal />,
  },
]

export interface ComposeToolbarProps {
  melodyName: Accessor<string | null>
  editorView: Accessor<ComposeEditorView>
  onSelectView: (view: ComposeEditorView) => void
  kind: Accessor<'melody' | 'drums'>
  onSelectKind: (kind: 'melody' | 'drums') => void
  /** The transport, recording and loop controls: the middle column. */
  controls: JSX.Element
}

/** One tab of the toolbar: a view, or a kind of melody. */
function ToolbarTab(props: {
  active: boolean
  testId: string
  title: string
  onSelect: () => void
  children: JSX.Element
}): JSX.Element {
  return (
    <button
      type="button"
      role="tab"
      class={styles.editorTab}
      classList={{ [styles.editorTabActive]: props.active }}
      aria-selected={props.active}
      data-testid={props.testId}
      onClick={() => props.onSelect()}
      title={props.title}
    >
      {props.children}
    </button>
  )
}

export function ComposeToolbar(props: ComposeToolbarProps): JSX.Element {
  return (
    <div class={styles.composeToolbarOuter}>
      <div class={styles.composeToolbar}>
        {/* Column 1 wraps the identity and the view tabs, so the toolbar
            keeps exactly three grid children and data-tour="compose.editor"
            stays on the tablist. */}
        <div class={styles.editorLeft}>
          <div
            class={styles.composeIdentity}
            data-testid="compose-melody-name"
            title={props.melodyName() ?? COMPOSE_TOOLBAR.noMelody}
          >
            <span class={styles.composeIdentityIcon}>
              <MusicNote />
            </span>
            <span class={styles.composeIdentityName}>
              {props.melodyName() ?? COMPOSE_TOOLBAR.untitled}
            </span>
          </div>
          <div
            class={styles.editorTabs}
            role="tablist"
            aria-label={COMPOSE_TOOLBAR.views}
            data-tour="compose.editor"
          >
            <ToolbarTab
              active={props.editorView() === 'piano-roll'}
              testId="view-piano-roll"
              title={COMPOSE_TOOLBAR.pianoRoll}
              onSelect={() => props.onSelectView('piano-roll')}
            >
              <MusicBoard /> {COMPOSE_TOOLBAR.pianoRoll}
            </ToolbarTab>
            <ToolbarTab
              active={props.editorView() === 'sheet-music'}
              testId="view-sheet-music"
              title={COMPOSE_TOOLBAR.sheetMusic}
              onSelect={() => props.onSelectView('sheet-music')}
            >
              <Music /> {COMPOSE_TOOLBAR.sheetMusic}
            </ToolbarTab>
            <ToolbarTab
              active={props.editorView() === 'split'}
              testId="view-split"
              title={COMPOSE_TOOLBAR.splitName}
              onSelect={() => props.onSelectView('split')}
            >
              <Split /> {COMPOSE_TOOLBAR.split}
            </ToolbarTab>
            <ToolbarTab
              active={props.editorView() === 'session-editor'}
              testId="view-session-editor"
              title={COMPOSE_TOOLBAR.sessionEditor}
              onSelect={() => props.onSelectView('session-editor')}
            >
              <SlidersHorizontal /> {COMPOSE_TOOLBAR.sessionEditor}
            </ToolbarTab>
          </div>
        </div>

        <ControlOverlay static inline idPrefix="compose">
          {props.controls}
        </ControlOverlay>

        <div
          class={styles.kindToggle}
          role="tablist"
          aria-label={COMPOSE_TOOLBAR.mode}
          data-tour="compose.kind"
        >
          <ToolbarTab
            active={props.kind() === 'melody'}
            testId="compose-kind-melody"
            title={COMPOSE_TOOLBAR.melodyTip}
            onSelect={() => props.onSelectKind('melody')}
          >
            <MusicNote /> {COMPOSE_TOOLBAR.melody}
          </ToolbarTab>
          <ToolbarTab
            active={props.kind() === 'drums'}
            testId="compose-kind-drums"
            title={COMPOSE_TOOLBAR.drumsTip}
            onSelect={() => props.onSelectKind('drums')}
          >
            <Drum /> {COMPOSE_TOOLBAR.drums}
          </ToolbarTab>
        </div>
      </div>
    </div>
  )
}
