// ============================================================
// The native plugins a synced Android project lists
// ============================================================
//
// A row of the table turned off (MERCURYPITCH_OFF) changes the web bundle
// and nothing else. A Capacitor plugin enters the native projects through
// apps/mercurypitch/package.json, and `cap sync android` lists it in
// android/app/src/main/assets/capacitor.plugins.json whatever the bundle
// carries. So a build without Cloud still lists RevenueCat's two plugins,
// and a store binary built from the table with that row off changes
// no native file (iOS names them in ios/App/CapApp-SPM/Package.swift, which
// git tracks). PR Gate runs this after its Cloud-off build's cap sync.
//
//   node scripts/assert-native-plugins.mjs <capacitor.plugins.json>

import { readFileSync, realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/** The plugins a synced Android project lists, whatever its contents. */
export const KEPT_PLUGINS = [
  '@revenuecat/purchases-capacitor',
  '@revenuecat/purchases-capacitor-ui',
]

/**
 * The kept plugins a plugin list does not name, read from the file's text.
 * Throws on text that is not a list of plugins.
 *
 * @param {string} text
 * @param {string[]} [kept]
 * @returns {string[]}
 */
export function missingPlugins(text, kept = KEPT_PLUGINS) {
  const list = JSON.parse(text)
  if (!Array.isArray(list)) throw new Error('not a list of plugins')
  const named = new Set(list.map((plugin) => plugin?.pkg))
  return kept.filter((pkg) => !named.has(pkg))
}

/**
 * The check on the file named in `argv`, its verdict printed.
 *
 * @param {string[]} argv
 * @returns {number} the exit code
 */
export function main(argv) {
  const file = argv[2]
  if (file === undefined) {
    console.error(
      'usage: node scripts/assert-native-plugins.mjs <capacitor.plugins.json>',
    )
    return 2
  }
  let missing
  try {
    missing = missingPlugins(readFileSync(file, 'utf8'))
  } catch (error) {
    console.error(
      `FAIL  ${file}: no plugin list to read (${error.message}). Run cap sync android first.`,
    )
    return 1
  }
  if (missing.length > 0) {
    console.error(
      `FAIL  ${file}: does not list ${missing.join(' or ')}. A plugin enters through apps/mercurypitch/package.json, not the bundle: put it back there, then run cap sync android.`,
    )
    return 1
  }
  console.log(`ok    ${file}: lists ${KEPT_PLUGINS.join(' and ')}`)
  return 0
}

/**
 * Whether node was given this file to run, and not a module that imports it
 * (assert-native-plugins.test.mjs). Compared as real paths, as
 * assert-bundle.mjs does, so a symlinked folder still runs the check.
 */
const isEntryPoint = () => {
  const entry = process.argv[1]
  if (entry === undefined) return false
  try {
    return realpathSync(entry) === realpathSync(fileURLToPath(import.meta.url))
  } catch {
    return false
  }
}

if (isEntryPoint()) process.exit(main(process.argv))
