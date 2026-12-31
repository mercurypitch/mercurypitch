import type { AdminSection } from '@/stores/ui-store'

const ADMIN_SECTION_PATHS: Readonly<
  Record<AdminSection, `/admin/${AdminSection}`>
> = {
  exercises: '/admin/exercises',
  ascent: '/admin/ascent',
  weekly: '/admin/weekly',
  achievements: '/admin/achievements',
  'demo-song': '/admin/demo-song',
  'premium-perks': '/admin/premium-perks',
  lessons: '/admin/lessons',
  features: '/admin/features',
  games: '/admin/games',
}

const ADMIN_PATHS: Readonly<Record<string, AdminSection>> = {
  '/admin': 'exercises',
  ...Object.fromEntries(
    (Object.entries(ADMIN_SECTION_PATHS) as [AdminSection, string][]).map(
      ([section, path]) => [path, section],
    ),
  ),
}

/**
 * The friendly paths themselves. Exported because they have no file behind
 * them: src/worker.ts has to serve the studio shell for these, and a test
 * walks this list so the worker's pattern cannot fall behind a new section.
 */
export const ADMIN_ENTRY_PATHS: readonly string[] = Object.keys(ADMIN_PATHS)

/** Convert a friendly path entry into the app's canonical hash route. */
export function adminHashForPath(pathname: string): string | null {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/'
  const section = ADMIN_PATHS[normalized.toLowerCase()]
  return section === undefined ? null : `#/admin/${section}`
}

/**
 * Canonicalize admin entry URLs before App mounts. This keeps direct links from
 * briefly opening the consumer surface and returns the pathname to `/`, where
 * every relative browser resource and hash route behaves consistently.
 */
export function normalizeAdminEntryRoute(): boolean {
  const adminHash = adminHashForPath(window.location.pathname)
  if (adminHash === null) return false
  history.replaceState(
    history.state,
    '',
    `/${window.location.search}${adminHash}`,
  )
  return true
}
