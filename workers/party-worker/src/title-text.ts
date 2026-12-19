/**
 * Keeps a title's spaced separators on the line with their neighbours, so a
 * wrapped YouTube title never leaves a lone "|" or "-" at either end of a
 * line: "My Moon My Man - Feist | Karaoke Version" binds " - " and " | " with
 * no-break spaces. Display only: the stored title stays as YouTube gave it.
 */
export function displayTitle(title: string): string {
  return title.replace(/ ([|\-\u2013\u2014\u00b7\u2022/]) /g, '\u00a0$1\u00a0')
}
