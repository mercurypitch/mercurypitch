// ============================================================
// Language files: what a build has for another language than English
// ============================================================
//
// A page in another language loads these beside its own files, and one in
// English none of them:
//
//   i18n-<lang>-<part>   its words (tools/page-words.ts)
//   page-words           what shows them (page-words.ts)
//   service-words        what the servers' failures say (service-words.ts)
//   mark-table           the names of the badges (mark-table.ts)
//
// The service worker takes the ones in use along to a new version
// (sw-runtime.ts), and a page that one of them did not reach stays in English
// and is not loaded again for it (chunk-load-recovery.ts).

/**
 * A language file by its name without the hash, `i18n-es-app`, or undefined
 * for any other file. `i18n-<hash>.js` is one of the others: the layer that
 * every page reads its words through.
 *
 * @param path a file's address or its path
 */
export function languageFileName(path: string): string | undefined {
  return /\/assets\/(i18n-[a-z]{2}-[a-z-]+|page-words|service-words|mark-table)-[\w-]{8}\.js$/u.exec(
    path,
  )?.[1]
}

/**
 * The language files among `paths` that are in `held` as well, by their names
 * without the hash: what a new build has for a language that was in use.
 *
 * @param held the files a device keeps of the builds before, all of them
 * @param paths the new build's own
 */
export function languageFilesInUse(
  held: Iterable<string>,
  paths: Iterable<string>,
): string[] {
  const names = new Set([...held].map(languageFileName))
  return [...paths].filter((path) => {
    const name = languageFileName(path)
    return name !== undefined && names.has(name)
  })
}
