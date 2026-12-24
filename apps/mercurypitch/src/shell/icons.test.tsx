import { describe, expect, it } from 'vitest'
import * as icons from './icons'
import { renderShell } from './render-for-test'

describe("the shell's icons", () => {
  // In a flex row beside a line that wraps, an icon that may give way is
  // drawn smaller than it was asked for: in the keep card 14 px, not 24.
  it.each(Object.entries(icons))('%s keeps its size in a row', (_, Icon) => {
    const { container, unmount } = renderShell(() => <Icon size={20} />)
    const svg = container.querySelector('svg')
    expect(svg?.getAttribute('width')).toBe('20')
    expect(svg?.getAttribute('height')).toBe('20')
    expect(svg?.style.flexShrink).toBe('0')
    unmount()
  })
})
