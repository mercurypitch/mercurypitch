// ============================================================
// Optional load: a file the page can do without
// ============================================================
//
// In the built site a file that does not come is reported to the whole page
// before its import fails (`vite:preloadError`), and the page answers by
// loading itself again (chunk-load-recovery.ts). Where something else can
// stand in for the file, that costs more than the file is worth: a first
// visit would lose the take that is being sung.
//
// The report does not say who asked. Chrome and Firefox name the file in it,
// Safari does not. But it carries the very error the import fails with a
// moment later, and that is how the two are matched.

const forgiven = new WeakSet<Error>()
let underway = 0

/** Runs an import the caller has a stand-in for, should it fail. */
export async function loadOptional<T>(load: () => Promise<T>): Promise<T> {
  underway += 1
  try {
    return await load()
  } catch (error) {
    if (error instanceof Error) forgiven.add(error)
    throw error
  } finally {
    underway -= 1
  }
}

/** Whether a report may be about such a file: one is on its way. */
export const optionalUnderway = (): boolean => underway > 0

/** Whether an import of such a file failed with this error. */
export const isForgiven = (error: unknown): boolean =>
  error instanceof Error && forgiven.has(error)
