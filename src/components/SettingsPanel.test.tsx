// ============================================================
// SettingsPanel: the legal row in About, and what a reset asks
// ============================================================
//
// Settings › About is where the app keeps its legal documents once it has
// booted (the entry documents' raw-HTML nav hides itself then). The imprint
// has to be reachable there, next to the privacy notice and the terms.

import { fireEvent, render, screen, within } from '@solidjs/testing-library'
import { describe, expect, it } from 'vitest'
import { SettingsPanel } from '@/components/SettingsPanel'

describe('Settings › About', () => {
  it('lists Privacy, Terms and Imprint in its legal row', () => {
    render(() => <SettingsPanel />)

    const about = screen
      .getByText('About MercuryPitch')
      .closest('[data-tour="settings.about"]')
    expect(about).not.toBeNull()
    const legal = within(about as HTMLElement).getByRole('navigation', {
      name: 'Legal',
    })
    expect(
      within(legal)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href')),
    ).toEqual([
      'https://about.mercurypitch.com/privacy/',
      'https://about.mercurypitch.com/terms/',
      'https://about.mercurypitch.com/imprint/',
    ])
  })
})

describe('Settings › Danger Zone', () => {
  // REQ-SET-031. Voiceprints and lessons are kept beside the settings, so a
  // reset takes them, and "Settings & Practice" alone doesn't tell.
  it('says that voiceprints and lesson progress go with the settings', () => {
    render(() => <SettingsPanel />)
    fireEvent.click(screen.getByTestId('danger-zone-toggle'))

    const row = screen
      .getByTestId('danger-clear-settings-btn')
      .closest('[class*="settingsRow"]')
    expect(row).toHaveTextContent('voiceprints, and lesson progress')

    fireEvent.click(screen.getByTestId('danger-clear-settings-btn'))
    const question = screen.getByTestId('danger-clear-settings-box')
    expect(question).toHaveTextContent('voiceprints, and lesson progress')
    expect(question).toHaveTextContent('This cannot be undone.')
  })
})
