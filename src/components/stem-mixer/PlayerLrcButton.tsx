// ============================================================
// PlayerLrcButton — saves the lyrics in the form music players read
// ============================================================
//
// It stands in the lyrics heading of both workspaces, beside the download of
// the app's own LRC. What the file holds: buildEnhancedLrc in
// lib/lrc-generator.ts.

import type { Component } from 'solid-js'

export const PlayerLrcButton: Component<{ onSave: () => void }> = (props) => (
  <button
    class="sm-lyrics-download-btn"
    onClick={(e) => {
      e.stopPropagation()
      props.onSave()
    }}
    title="Download LRC for music players"
  >
    <svg viewBox="0 0 24 24" width="11" height="11">
      <path
        fill="currentColor"
        d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"
      />
    </svg>
  </button>
)
