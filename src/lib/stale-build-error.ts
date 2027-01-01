// ============================================================
// A file of the page itself that did not come, known by its error
// ============================================================
//
// Imports nothing: the rooms with a page of their own ask here before their
// first screen, and hold no store of the main app
// (scripts/assert-piano-night-bundle.mjs).

export function messageOf(reason: unknown): string {
  return reason instanceof Error
    ? reason.message
    : typeof reason === 'string'
      ? reason
      : typeof reason === 'object' && reason !== null && 'message' in reason
        ? String((reason as { message: unknown }).message)
        : ''
}

/**
 * Whether a failure means "the build this page is running is not the one the
 * origin serves any more" rather than "the app is broken". A deploy replaces
 * every hashed chunk at once, so a page that outlived one asks for files that
 * are gone, and the host answers them two ways:
 *
 * - it 404s, or the import simply fails → "failed to fetch dynamically imported
 *   module" (Chrome), "error loading dynamically imported module" (Firefox),
 *   "Importing a module script failed" (Safari), "Unable to preload CSS for"
 *   (Vite, for the stylesheet a chunk needs);
 * - `not_found_handling: "single-page-application"` answers with index.html and
 *   a 200 → the browser parses HTML as JavaScript and throws a SyntaxError
 *   naming the `<`.
 *
 * Neither is an application bug, and neither is fixed by anything the user can
 * do in the page — only by moving to the current build. So: no CrashModal, and
 * an immediate update check, which is what raises the reload prompt.
 *
 * The `<` patterns also catch JSON.parse of an HTML error page. That is a
 * deploy or gateway problem too, and treating it as "not a crash, check for an
 * update" is the right call for it as well.
 */
export function isStaleBuildError(reason: unknown): boolean {
  return /failed to fetch dynamically imported module|error loading dynamically imported module|importing a module script failed|unable to preload css for|unexpected token '<'|unexpected token: '<'|expected expression, got '<'/i.test(
    messageOf(reason),
  )
}
