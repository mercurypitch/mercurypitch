// A container's name belongs to one stylesheet.
// ============================================================
//
// The website's build scopes the name of a container to the CSS module that
// gives it, `MbxleW_ear-shell`, and does the same to the name a rule asks. The
// phone app's build leaves both as they are written. So a rule that names a
// container of another module works in the app and matches nothing on the
// website, and neither build says a word. Such a rule leaves the name out and
// asks the nearest container.

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/** Every CSS module of the website, without its comments. */
const modules = readdirSync('src', { recursive: true, encoding: 'utf8' })
  .filter((path) => path.endsWith('.module.css'))
  .map((path) => ({
    path,
    text: readFileSync(join('src', path), 'utf8').replace(
      /\/\*[\s\S]*?\*\//gu,
      '',
    ),
  }))

/** The names a module's rules ask for: `@container name (…)`. */
const asked = (text: string): string[] =>
  [...text.matchAll(/@container\s+(?!not\b|style\b)([\w-]+)/gu)].map(
    (match) => match[1],
  )

/** The names a module gives: `container: name / …` and `container-name`. */
const given = (text: string): string[] =>
  [...text.matchAll(/\bcontainer(?:-name)?:\s*([^;/}]+)/gu)].flatMap((match) =>
    match[1].trim().split(/\s+/u),
  )

describe("a container's name", () => {
  it('is asked for only by the module that gives it', () => {
    const strays = modules.flatMap(({ path, text }) =>
      asked(text)
        .filter((name) => !given(text).includes(name))
        .map((name) => `${path}: ${name}`),
    )

    expect(strays).toEqual([])
    // It reads the names it means to: the Ear Lab's room gives one and asks it.
    const room = modules.find(({ path }) =>
      path.endsWith('merc/room.module.css'),
    )
    expect(asked(room?.text ?? '')).toContain('merc-console')
    expect(given(room?.text ?? '')).toEqual(['merc-console'])
  })
})
