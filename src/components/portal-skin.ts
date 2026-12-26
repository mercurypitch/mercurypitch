// ============================================================
// Portal skin bridge — carry a caller's resolved theme into body portals
// ============================================================
//
// A Portal leaves the DOM subtree that supplied its custom properties and
// color-scheme. Sampling a hidden anchor at the call site and applying that
// resolved skin to the portalled root keeps dialogs, menus, and sheets in the
// originating surface without changing document.body or the app-wide theme.

import type { Accessor } from 'solid-js'
import { createEffect, createSignal } from 'solid-js'

export type PortalSkin = Record<string, string>

export interface PortalSkinBridge {
  anchorRef: (element: HTMLElement) => void
  style: Accessor<PortalSkin>
}

/** Custom property names one stylesheet declares, read once per sheet. */
const declaredBySheet = new WeakMap<CSSStyleSheet, readonly string[]>()

function addDeclaredNames(style: CSSStyleDeclaration, into: Set<string>): void {
  // Indexed rather than `item()`: jsdom's rule declarations have no `item`.
  for (let index = 0; index < style.length; index += 1) {
    const name = style[index]
    if (name?.startsWith('--') === true) into.add(name)
  }
}

function addRuleNames(rules: CSSRuleList, into: Set<string>): void {
  for (let index = 0; index < rules.length; index += 1) {
    const rule = rules[index] as CSSRule & {
      style?: CSSStyleDeclaration
      cssRules?: CSSRuleList
      styleSheet?: CSSStyleSheet | null
    }
    if (rule.style !== undefined) addDeclaredNames(rule.style, into)
    // @media, @supports, @container, @layer and nested rules hold rules.
    if (rule.cssRules !== undefined) addRuleNames(rule.cssRules, into)
    if (rule.styleSheet) {
      for (const name of sheetNames(rule.styleSheet)) into.add(name)
    }
  }
}

function sheetNames(sheet: CSSStyleSheet): readonly string[] {
  const cached = declaredBySheet.get(sheet)
  if (cached !== undefined) return cached
  const names = new Set<string>()
  try {
    addRuleNames(sheet.cssRules, names)
  } catch {
    // A cross-origin sheet refuses `cssRules`; it declares nothing we own.
  }
  const list = [...names]
  declaredBySheet.set(sheet, list)
  return list
}

/** Every custom property a stylesheet or an inline style on the anchor's
 * ancestry declares. Chromium before 141 leaves custom properties out of a
 * computed style's `length` and `item()` (they still answer
 * `getPropertyValue`), so on a TV browser (LG webOS 22 is Chromium 87) the
 * enumeration below found none, and every portalled sheet lost its skin. */
function declaredCustomPropertyNames(anchor: Element): Set<string> {
  const names = new Set<string>()
  const sheets = anchor.ownerDocument.styleSheets
  for (let index = 0; index < sheets.length; index += 1) {
    for (const name of sheetNames(sheets[index] as CSSStyleSheet)) {
      names.add(name)
    }
  }
  for (let node: Element | null = anchor; node; node = node.parentElement) {
    if (node instanceof HTMLElement) addDeclaredNames(node.style, names)
  }
  return names
}

/** Copy the custom properties a computed style enumerates, unless a nearer
 * element already set them. */
function addEnumeratedCustomProperties(
  computed: CSSStyleDeclaration,
  resolved: PortalSkin,
): void {
  for (let index = 0; index < computed.length; index += 1) {
    const name = computed.item(index)
    if (!name.startsWith('--') || name in resolved) continue
    const value = computed.getPropertyValue(name).trim()
    if (value !== '') resolved[name] = value
  }
}

/** The nearest non-empty value of one custom property along the chain. */
function nearestValue(
  chain: readonly CSSStyleDeclaration[],
  name: string,
): string {
  for (const computed of chain) {
    const value = computed.getPropertyValue(name).trim()
    if (value !== '') return value
  }
  return ''
}

/** Resolve the caller's complete custom-property cascade. The nearest
 * declaration wins, matching CSS inheritance. Walking outward also keeps the
 * bridge useful in DOM implementations that enumerate only locally declared
 * custom properties. */
function resolvePortalSkin(anchor: HTMLElement): PortalSkin {
  const resolved: PortalSkin = {}
  let colorScheme = ''
  const chain: CSSStyleDeclaration[] = []

  // Custom properties written inline on <html> (such as --consent-banner-space
  // from foot-space.ts) change while a portal is open. A portal mounted on
  // <body> already inherits from <html> live, so snapshotting them onto the
  // portal root would freeze a stale value once the bar resizes or closes.
  const root = anchor.ownerDocument.documentElement
  const rootInline = new Set<string>()
  addDeclaredNames(root.style, rootInline)

  for (let node: Element | null = anchor; node; node = node.parentElement) {
    const computed = window.getComputedStyle(node)
    chain.push(computed)
    if (colorScheme === '') colorScheme = computed.colorScheme.trim()
    addEnumeratedCustomProperties(computed, resolved)
  }

  // The names enumeration did not reach, asked for one by one.
  for (const name of declaredCustomPropertyNames(anchor)) {
    if (name in resolved) continue
    const value = nearestValue(chain, name)
    if (value !== '') resolved[name] = value
  }

  for (const name of rootInline) {
    if (resolved[name] === root.style.getPropertyValue(name).trim()) {
      delete resolved[name]
    }
  }

  if (colorScheme !== '') resolved['color-scheme'] = colorScheme

  return resolved
}

/** Create a call-site anchor and a reactive style for a portalled root.
 * Resampling on each open mirrors the existing Sheet behavior and picks up a
 * theme change made while the portal was closed. */
export function createPortalSkinBridge(
  active: Accessor<boolean>,
): PortalSkinBridge {
  const [anchor, setAnchor] = createSignal<HTMLElement>()
  const [style, setStyle] = createSignal<PortalSkin>({})

  createEffect(() => {
    if (!active()) return
    const source = anchor()
    if (
      source === undefined ||
      typeof window === 'undefined' ||
      typeof window.getComputedStyle !== 'function'
    ) {
      return
    }
    setStyle(resolvePortalSkin(source))
  })

  return {
    anchorRef: (element) => {
      setAnchor(element)
    },
    style,
  }
}
