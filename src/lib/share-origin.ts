// ============================================================
// share-origin — the site a link made here should open on
// ============================================================
//
// The public site, from anywhere people actually are. A staging site keeps
// its links at home: until a release ships, the public one does not know how
// to read what they carry, and a feature could only be tried on production.

export const PUBLIC_ORIGIN = 'https://mercurypitch.com'

/** The dev deploy and the PR previews: sites that are not the public one. */
function isStagingHost(hostname: string): boolean {
  return (
    hostname === 'dev.mercurypitch.com' || hostname.endsWith('.workers.dev')
  )
}

export function shareOrigin(
  here: Pick<Location, 'hostname' | 'origin'> | undefined = (
    globalThis as { location?: Location }
  ).location,
): string {
  return here !== undefined && isStagingHost(here.hostname)
    ? here.origin
    : PUBLIC_ORIGIN
}
