// ============================================================
// Page reach: which surfaces of the language layer a page can draw
// ============================================================
//
// A surface is a `<surface>.messages.ts`. A page can draw every one its first
// file imports, itself or through what it imports, at once or later: a dialog
// in a chunk of its own counts as much as the first screen. So this walks the
// modules from the first file on, static and late imports alike.
//
// It asks esbuild, which Vite brings, for the graph of the source: aliases,
// folders and the imports of types that leave no trace are read as the build
// reads them. What a build constant folds away is still in it, so a page is
// asked for a few surfaces more than it draws, never for fewer.

import { createRequire } from 'node:module'
import { join } from 'node:path'

/** What this reads of esbuild, which is Vite's dependency and not ours. */
interface Esbuild {
  build: (options: Record<string, unknown>) => Promise<{
    metafile: {
      inputs: Record<
        string,
        { imports: { path: string; kind: string; external?: boolean }[] }
      >
    }
  }>
}

/** esbuild as Vite resolves it: the package is not one of this repository's. */
function viteEsbuild(): Esbuild {
  const vite = createRequire(import.meta.url).resolve('vite')
  return createRequire(vite)('esbuild') as Esbuild
}

/** What is no module of the source: styles, pictures, sounds, workers. Read
 *  by esbuild, as a regular expression of Go's, which has no `u`. */
const NOT_SOURCE =
  /\?(?:url|raw|worker|inline)|^virtual:|\.(?:css|svg|png|jpe?g|webp|avif|gif|mp3|wav|ogg|m4a|woff2?|json|glsl|wgsl|wasm|midi?)$/

const SURFACE = /\.messages\.ts$/u
/** A surface's words in another language: how they are cut is not a page's import. */
const TRANSLATION = /\.messages\.[a-z]{2}\.ts$/u

/**
 * The surfaces each of `entries` can draw, now or later, as paths from
 * `root`, in the order of their names.
 *
 * @param root the repository
 * @param entries first files, from the root
 */
export async function surfacesOf(
  root: string,
  entries: readonly string[],
): Promise<Map<string, string[]>> {
  const { metafile } = await viteEsbuild().build({
    absWorkingDir: root,
    entryPoints: entries,
    outdir: join(root, 'node_modules/.page-reach'),
    alias: { '@': join(root, 'src') },
    bundle: true,
    splitting: true,
    write: false,
    metafile: true,
    format: 'esm',
    platform: 'browser',
    packages: 'external',
    jsx: 'preserve',
    define: { 'import.meta.env': '{}' },
    logLevel: 'silent',
    plugins: [
      {
        name: 'page-reach:not-source',
        setup(build: {
          onResolve: (
            of: { filter: RegExp },
            answer: (asked: { path: string }) => object,
          ) => void
          onLoad: (
            of: { filter: RegExp; namespace: string },
            answer: () => object,
          ) => void
        }) {
          build.onResolve({ filter: NOT_SOURCE }, ({ path }) => ({
            path,
            namespace: 'not-source',
          }))
          build.onLoad({ filter: /.*/, namespace: 'not-source' }, () => ({
            contents: '',
          }))
        },
      },
    ],
  })

  const drawnFrom = (entry: string): string[] => {
    const seen = new Set([entry])
    for (const file of seen) {
      for (const imported of metafile.inputs[file]?.imports ?? []) {
        if (imported.external === true || TRANSLATION.test(imported.path))
          continue
        seen.add(imported.path)
      }
    }
    return [...seen].filter((file) => SURFACE.test(file)).sort()
  }
  return new Map(entries.map((entry) => [entry, drawnFrom(entry)]))
}
