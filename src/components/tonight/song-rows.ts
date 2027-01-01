// ============================================================
// Song rows: a song's name on two lines, and what finds it
// ============================================================

/** Artist and title as files and the example songs write them: a dash or a
 *  middle dot with a space on both sides. */
const BETWEEN = /\s[-–—·]\s/u

export interface NameParts {
  title: string
  artist?: string
}

/**
 * "Paper Lanterns - Night Tram" as its title and the line under it. A name
 * with one part, or a track's number before it, stays whole.
 */
export function titleAndArtist(name: string): NameParts {
  const at = BETWEEN.exec(name)
  if (at === null) return { title: name }
  const artist = name.slice(0, at.index).trim()
  const title = name.slice(at.index + at[0].length).trim()
  if (title === '' || !/\p{L}/u.test(artist)) return { title: name }
  return { title, artist }
}

/** A name as it is looked for: "Đorđe" answers to "dorde", "café" to "cafe". */
const folded = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .trim()

/** Whether every word typed is somewhere in the name. */
export function isFoundBy(name: string, query: string): boolean {
  const where = folded(name)
  return folded(query)
    .split(/\s+/)
    .every((word) => where.includes(word))
}
