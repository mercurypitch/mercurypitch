/** A time this many days ago, as the account's server writes one: in UTC,
 *  with a space between the day and the clock. */
export const ago = (days: number): string =>
  new Date(Date.now() - days * 86_400_000 - 60_000)
    .toISOString()
    .replace('T', ' ')
    .slice(0, 19)
