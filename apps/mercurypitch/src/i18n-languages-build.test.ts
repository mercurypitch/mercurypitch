// ============================================================
// Both builds leave out the languages they do not ship, a chunk per language
// ============================================================
//
// scripts/vite-i18n-languages.mjs is tested on its own (node --test); this
// asks each real config whether it uses it: the plugin that empties a
// catalog in a language the build does not offer, and `manualChunks` that
// files every catalog of a language in one `i18n-<lang>` chunk while every
// other module stays where the config's own rules put it. Neither lets a
// language's chunk take the layer the catalogs import, which would make the
// entry load that language before its first paint.

import { fileURLToPath } from 'node:url'
import type { Plugin, PluginOption, Rollup, UserConfig } from 'vite'
import { loadConfigFromFile } from 'vite'
import { describe, expect, it } from 'vitest'

const BUILD_ENV = { command: 'build', mode: 'production' } as const

async function configAt(relativePath: string): Promise<UserConfig> {
  const path = fileURLToPath(new URL(relativePath, import.meta.url))
  const loaded = await loadConfigFromFile(BUILD_ENV, path)
  if (loaded == null) throw new Error(`no vite config at ${path}`)
  return loaded.config
}

function pluginNames(options: PluginOption[] | undefined): string[] {
  return (options ?? [])
    .flat(Infinity as 1)
    .filter(
      (plugin): plugin is Plugin =>
        typeof plugin === 'object' && plugin !== null && 'name' in plugin,
    )
    .map((plugin) => plugin.name)
}

type ChunkOf = (id: string) => string | null | undefined

function outputOf(config: UserConfig): Rollup.OutputOptions | undefined {
  const output = config.build?.rollupOptions?.output
  return Array.isArray(output) ? undefined : output
}

function chunkOf(config: UserConfig): ChunkOf {
  const manualChunks = outputOf(config)?.manualChunks
  if (typeof manualChunks !== 'function') {
    throw new Error('the config has no manualChunks function')
  }
  return (id) => manualChunks(id, {} as never) ?? undefined
}

describe('the web build', () => {
  it('leaves out the languages it does not ship', async () => {
    const config = await configAt('../../../vite.config.ts')

    expect(pluginNames(config.plugins)).toContain('mercurypitch:i18n-languages')
  }, 60000)

  it('files each catalog under its language, and every other module as before', async () => {
    const chunk = chunkOf(await configAt('../../../vite.config.ts'))

    expect([
      chunk('/repo/src/features/leagues/league.messages.es.ts'),
      chunk('/repo/src/features/karaoke-room/cloud-offer.cloud.messages.hr.ts'),
      chunk('/repo/src/features/leagues/league.messages.ts'),
      chunk('/repo/src/lib/volume-curve.ts'),
    ]).toEqual(['i18n-es', 'i18n-hr', undefined, 'volume-curve'])
  }, 60000)

  it('names the layer every catalog imports, so no language chunk takes it', async () => {
    const chunk = chunkOf(await configAt('../../../vite.config.ts'))

    expect([
      chunk('/repo/src/lib/i18n/copy.ts'),
      chunk('/repo/src/lib/i18n/locale.ts'),
      chunk('/repo/src/lib/i18n/pseudo.ts'),
    ]).toEqual(['i18n', 'i18n', 'i18n'])
  }, 60000)
})

describe('the native build', () => {
  it('leaves out the languages it does not ship', async () => {
    const config = await configAt('../vite.config.ts')

    expect(pluginNames(config.plugins)).toContain('mercurypitch:i18n-languages')
  }, 60000)

  it('files each catalog under its language, and nothing else', async () => {
    const chunk = chunkOf(await configAt('../vite.config.ts'))

    expect([
      chunk('/repo/apps/mercurypitch/src/shell/rail.messages.de.ts'),
      chunk('/repo/src/features/leagues/league.messages.es.ts'),
      chunk('/repo/apps/mercurypitch/src/shell/rail.messages.ts'),
      chunk('/repo/src/lib/volume-curve.ts'),
    ]).toEqual(['i18n-de', 'i18n-es', undefined, undefined])
  }, 60000)

  it('puts nothing in a language chunk but its catalogs, the layer they import included', async () => {
    const output = outputOf(await configAt('../vite.config.ts'))

    expect(output?.onlyExplicitManualChunks).toBe(true)
  }, 60000)
})
