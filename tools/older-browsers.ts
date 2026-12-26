// ============================================================
// The older browsers' missing functions, in every page's head
// ============================================================
//
// src/lib/older-browsers.ts adds the standard functions a 2022 television's
// Chromium 87 does not have. It has to run before the first module does, and a
// module cannot promise that: the chunks run in the order the bundler links
// them, and vendor code comes first. So the build writes it into each page as a
// plain script at the end of the head. Module scripts wait for the whole
// document, so it is always ahead of them, and no page can forget it.
//
// One page is left out: the Cast receiver has a policy of its own that blocks a
// script in the page (src/lib/cast-receiver/receiver-headers.ts), so its entry
// imports the file.

import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'
import { transformWithEsbuild } from 'vite'

const SOURCE = fileURLToPath(
  new URL('../src/lib/older-browsers.ts', import.meta.url),
)

/** The script as the pages carry it: one line, in syntax the televisions'
 *  oldest shells can read (Chrome 79, as vite.config.ts targets for CSS). */
export async function olderBrowsersScript(): Promise<string> {
  const { code } = await transformWithEsbuild(
    readFileSync(SOURCE, 'utf8'),
    SOURCE,
    { format: 'iife', minify: true, sourcemap: false, target: 'chrome79' },
  )
  return code.trim()
}

export function olderBrowsersPlugin(): Plugin {
  let script: Promise<string> | undefined
  return {
    name: 'older-browsers',
    async transformIndexHtml(_html, { filename }) {
      if (basename(filename) === 'cast-receiver.html') return []
      script ??= olderBrowsersScript()
      return [
        {
          tag: 'script',
          attrs: { 'data-older-browsers': true },
          children: await script,
          injectTo: 'head',
        },
      ]
    },
  }
}
