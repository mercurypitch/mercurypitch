// Character picker — only meaningful where a voice character drives the
// engine (Singing, Exercises, Home). The focus anchor for the header's
// "now loaded" chip lives inside CharacterIcons itself.

import type { Component } from 'solid-js'
import { APP_SIDEBAR } from '@/components/app-sidebar.messages'
import { CharacterIcons } from '@/components/CharacterIcons'
import { CollapsibleSection } from '@/components/CollapsibleSection'
import { showNotification } from '@/stores'

export const CharacterPanel: Component = () => (
  <CollapsibleSection
    title={APP_SIDEBAR.character}
    storageKey="sidebar-character-open"
  >
    <CharacterIcons
      onSelect={(voice) =>
        showNotification(APP_SIDEBAR.voiceChosen({ voice }), 'info')
      }
    />
  </CollapsibleSection>
)
