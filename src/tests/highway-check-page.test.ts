// The highway's frame-rate page is a tester's: dev and previews build it, and
// mercurypitch.com does not.
import { resolve } from 'node:path'
import { loadConfigFromFile } from 'vite'
import { describe, expect, it } from 'vitest'

async function buildInputs(mode: string): Promise<Record<string, string>> {
  const loaded = await loadConfigFromFile(
    { command: 'build', mode },
    resolve(process.cwd(), 'vite.config.ts'),
  )
  return loaded?.config.build?.rollupOptions?.input as Record<string, string>
}

describe('the page /highway-check', () => {
  it('is in the build the dev site and the previews are made with', async () => {
    const inputs = await buildInputs('development')

    expect(inputs.highwayCheck).toMatch(/\/highway-check\.html$/u)
  })

  it('is not in the production build', async () => {
    const inputs = await buildInputs('production')

    expect(inputs.index).toMatch(/\/index\.html$/u)
    expect(JSON.stringify(inputs)).not.toContain('highway-check')
  })
})
