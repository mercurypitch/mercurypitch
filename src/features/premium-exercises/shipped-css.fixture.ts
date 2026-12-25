// The exercises' shipped CSS, for a test that reads what the browser computes.

import { readFileSync } from 'node:fs'
import styles from './premium-exercises.module.css'

/**
 * The module's shipped CSS in the document, its class names as the test
 * build writes them, so jsdom's computed style reads the real rules. The
 * test build names any class asked for, so a dotted word in a comment is
 * renamed too, which changes nothing.
 */
export function addShippedCss(): void {
  const css = readFileSync(
    'src/features/premium-exercises/premium-exercises.module.css',
    'utf8',
  ).replace(/\.([a-zA-Z][\w-]*)/gu, (_, name: string) => `.${styles[name]}`)
  const sheet = document.createElement('style')
  sheet.dataset.shippedCss = ''
  sheet.textContent = css
  document.head.append(sheet)
}

export function removeShippedCss(): void {
  document.head.querySelector('style[data-shipped-css]')?.remove()
}
