// ============================================================
// The clean-licences gate over pnpm's production lists
// ============================================================
//
//   node scripts/licenses-gate.mjs     exit 1 on a licence outside the list
//
// The phone app ships under the AGPL with the notices of what it bundles
// (scripts/third-party-notices.mjs). That works only while every package
// that can reach the bundle is under a licence the app may ship. This gate
// reads pnpm's view of the production dependencies (the root package, whose
// src/ the app renders, and the app's own closure) and fails on any licence
// outside ALLOWED: an UNKNOWN, a GPL-family licence, anything new.
//
// A package that cannot reach the bundle may be excused, by name and
// licence, in NODE_ONLY with the reason it was reviewed. The notices list is
// built from the bundle's modules, so a Node-only package that did reach the
// bundle would appear there; it does not today.

import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')

/** The app's package, whose closure is the second list. */
const APP_PACKAGE = '@irchiinnuss/mercury-pitch-app'

/**
 * Licences a package in the bundle may carry. MPL-2.0 is file-level
 * copyleft: the notices link each such package's source.
 */
export const ALLOWED = new Set([
  '0BSD',
  'Apache-2.0',
  'BlueOak-1.0.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'CC0-1.0',
  'ISC',
  'MIT',
  'MPL-2.0',
  'OFL-1.1',
  'Unlicense',
  'Zlib',
])

/**
 * Packages excused because they never reach the bundle. `name` may end in
 * `*` for a family of platform builds.
 *
 * @type {{ name: string, license: string, reason: string }[]}
 */
export const NODE_ONLY = [
  {
    name: '@img/sharp-libvips-*',
    license: 'LGPL-3.0-or-later',
    reason:
      "sharp's prebuilt libvips for Node. It is in the production list through sharp, a dependency of @huggingface/transformers for image input under Node; the browser build never imports sharp, and the native notices list (built from the bundle's modules) has no sharp. Reviewed 11 Dec 2026.",
  },
]

/**
 * @typedef {{ name: string, versions: string[], license: string }} Listed
 * @typedef {Record<string, Listed[]>} LicenseList  pnpm licenses list --json
 */

/**
 * Whether an SPDX expression is allowed: one side of an OR, every part of
 * an AND.
 *
 * @param {string} expression
 * @param {Set<string>} allowed
 */
function permits(expression, allowed) {
  const bare = expression.trim().replace(/^\((.*)\)$/, '$1')
  return bare
    .split(/\s+OR\s+/)
    .some((either) =>
      either
        .split(/\s+AND\s+/)
        .every((part) => allowed.has(part.replace(/[()]/g, '').trim())),
    )
}

/** @param {string} pattern @param {string} name */
const named = (pattern, name) =>
  pattern.endsWith('*')
    ? name.startsWith(pattern.slice(0, -1))
    : pattern === name

/**
 * Every package whose licence is neither allowed nor excused, as
 * `name@versions: licence`.
 *
 * @param {LicenseList[]} lists
 * @param {{ allowed?: Set<string>, nodeOnly?: typeof NODE_ONLY }} [options]
 */
export function licenseFailures(
  lists,
  { allowed = ALLOWED, nodeOnly = NODE_ONLY } = {},
) {
  /** @type {Set<string>} */
  const failures = new Set()
  for (const list of lists) {
    for (const [license, packages] of Object.entries(list)) {
      for (const listed of packages) {
        if (permits(license, allowed)) continue
        const excused = nodeOnly.some(
          (exception) =>
            exception.license === license && named(exception.name, listed.name),
        )
        if (!excused) {
          failures.add(
            `${listed.name}@${listed.versions.join(',')}: ${license}`,
          )
        }
      }
    }
  }
  return [...failures]
}

/**
 * pnpm's production lists: the root package, and the app's closure.
 *
 * @returns {LicenseList[]}
 */
export function readLicenses() {
  /** @param {string[]} extra */
  const run = (extra) =>
    JSON.parse(
      execFileSync('pnpm', ['licenses', 'list', '--prod', '--json', ...extra], {
        cwd: REPO,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'pipe'],
      }),
    )
  return [run([]), run(['--filter', `${APP_PACKAGE}...`])]
}

/**
 * Whether node was given this file to run. Compared as real paths, like
 * assert-bundle.mjs does: a guard that missed would exit 0 having checked
 * nothing.
 */
const isEntryPoint = () => {
  try {
    return (
      process.argv[1] !== undefined &&
      realpathSync(process.argv[1]) ===
        realpathSync(fileURLToPath(import.meta.url))
    )
  } catch {
    return false
  }
}

if (isEntryPoint()) {
  const failures = licenseFailures(readLicenses())
  for (const failure of failures) console.error(`FAIL  ${failure}`)
  console.log(
    failures.length === 0
      ? 'licenses-gate: every production license is allowed or excused.'
      : `licenses-gate: ${failures.length} package(s) outside the list. Review each; add an allowed license or a NODE_ONLY exception with its reason in scripts/licenses-gate.mjs.`,
  )
  process.exit(failures.length === 0 ? 0 : 1)
}
