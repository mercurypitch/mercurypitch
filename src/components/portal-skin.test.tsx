// ============================================================
// Portal skin bridge — caller tokens resample on every open
// ============================================================

import { render, screen, waitFor } from '@solidjs/testing-library'
import type { Setter } from 'solid-js'
import { createSignal, Show } from 'solid-js'
import { Portal } from 'solid-js/web'
import { describe, expect, it } from 'vitest'
import { createPortalSkinBridge } from './portal-skin'

describe('createPortalSkinBridge', () => {
  it('resamples the caller skin when a portal reopens without styling body', async () => {
    let setOpen!: Setter<boolean>

    const Harness = () => {
      const [open, updateOpen] = createSignal(false)
      const bridge = createPortalSkinBridge(open)
      setOpen = updateOpen

      return (
        <div
          data-testid="skin-source"
          style={{ '--portal-test-ink': '#1f2328', 'color-scheme': 'light' }}
        >
          <span ref={bridge.anchorRef} />
          <Show when={open()}>
            <Portal>
              <div data-testid="skin-portal" style={bridge.style()} />
            </Portal>
          </Show>
        </div>
      )
    }

    render(() => <Harness />)

    setOpen(true)
    await waitFor(() => {
      const portal = screen.getByTestId('skin-portal')
      expect(portal.style.getPropertyValue('--portal-test-ink')).toBe('#1f2328')
      expect(portal.style.colorScheme).toBe('light')
    })

    setOpen(false)
    await waitFor(() => {
      expect(screen.queryByTestId('skin-portal')).toBeNull()
    })
    const source = screen.getByTestId('skin-source')
    source.style.setProperty('--portal-test-ink', '#e6edf3')
    source.style.colorScheme = 'dark'
    setOpen(true)

    await waitFor(() => {
      const portal = screen.getByTestId('skin-portal')
      expect(portal.style.getPropertyValue('--portal-test-ink')).toBe('#e6edf3')
      expect(portal.style.colorScheme).toBe('dark')
    })
    expect(document.body.style.getPropertyValue('--portal-test-ink')).toBe('')
    expect(document.body.style.colorScheme).toBe('')
  })

  it('does not freeze live inline custom properties from <html> onto the portal root', async () => {
    document.documentElement.style.setProperty('--consent-banner-space', '96px')
    try {
      const Harness = () => {
        const bridge = createPortalSkinBridge(() => true)
        return (
          <div style={{ '--portal-test-ink': '#1f2328' }}>
            <span ref={bridge.anchorRef} />
            <Portal>
              <div data-testid="live-root-portal" style={bridge.style()} />
            </Portal>
          </div>
        )
      }

      render(() => <Harness />)

      await waitFor(() => {
        const portal = screen.getByTestId('live-root-portal')
        expect(portal.style.getPropertyValue('--portal-test-ink')).toBe(
          '#1f2328',
        )
        expect(portal.style.getPropertyValue('--consent-banner-space')).toBe('')
      })
    } finally {
      document.documentElement.style.removeProperty('--consent-banner-space')
    }
  })
})

// Chromium before 141 leaves custom properties out of a computed style's
// `length` and `item()` (blink-dev "Intent to Ship: Custom property
// enumeration in getComputedStyle()"), while `getPropertyValue('--x')` still
// answers. The LG webOS 22 browser is Chromium 87, so every portalled sheet
// there lost its skin and painted `var(--sheet-bg, var(--bg-secondary))` as
// transparent.
function hideCustomPropertiesFromEnumeration(): () => void {
  const original = window.getComputedStyle.bind(window)
  window.getComputedStyle = ((element: Element, pseudo?: string | null) => {
    const real = original(element, pseudo)
    const names: string[] = []
    for (let index = 0; index < real.length; index += 1) {
      const name = real.item(index)
      if (!name.startsWith('--')) names.push(name)
    }
    return new Proxy(real, {
      get(target, key) {
        if (key === 'length') return names.length
        if (key === 'item') return (index: number) => names[index] ?? ''
        const value = Reflect.get(target, key, target) as unknown
        return typeof value === 'function' ? value.bind(target) : value
      },
    })
  }) as typeof window.getComputedStyle
  return () => {
    window.getComputedStyle = original
  }
}

describe('createPortalSkinBridge on an engine that does not enumerate custom properties', () => {
  it('still carries tokens declared by a stylesheet rule and inline', async () => {
    const sheet = document.createElement('style')
    sheet.textContent =
      '.portal-skin-stage { --portal-sheet-bg: rgba(24, 12, 40, 0.96); }\n' +
      // jsdom computes no rule inside @media, so rules nested in at-rules
      // are checked in a real browser instead.
      '.portal-skin-stage { --portal-sheet-border: #2a3344; }'
    document.head.appendChild(sheet)
    const restore = hideCustomPropertiesFromEnumeration()
    try {
      const Harness = () => {
        const bridge = createPortalSkinBridge(() => true)
        return (
          <div
            class="portal-skin-stage"
            style={{ '--portal-inline-alpha': '0.45' }}
          >
            <span ref={bridge.anchorRef} />
            <Portal>
              <div data-testid="legacy-portal" style={bridge.style()} />
            </Portal>
          </div>
        )
      }
      render(() => <Harness />)

      await waitFor(() => {
        const portal = screen.getByTestId('legacy-portal')
        expect(portal.style.getPropertyValue('--portal-sheet-bg')).toBe(
          'rgba(24, 12, 40, 0.96)',
        )
        expect(portal.style.getPropertyValue('--portal-sheet-border')).toBe(
          '#2a3344',
        )
        expect(portal.style.getPropertyValue('--portal-inline-alpha')).toBe(
          '0.45',
        )
      })
    } finally {
      restore()
      sheet.remove()
    }
  })
})
