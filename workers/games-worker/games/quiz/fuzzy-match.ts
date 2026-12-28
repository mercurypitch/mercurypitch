// ============================================================
// Croatian fuzzy answer matcher & letter-mask hint builder for Kviz na Eks
// ============================================================
//
// Folds Croatian diacritics (č/ć -> c, š -> s, ž -> z, đ -> d/dj), strips
// punctuation, and allows small typos via bounded Levenshtein distance so
// fast phone typing on a party night feels fair.

export function normalizeHrAnswer(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/đ/g, 'dj')
    .replace(/[čć]/g, 'c')
    .replace(/š/g, 's')
    .replace(/ž/g, 'z')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function foldDj(normalized: string): string {
  return normalized.replace(/dj/g, 'd')
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  if (a.length === 0) return b.length
  if (b.length === 0) return a.length
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i += 1) {
    const curr = [i]
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(
        (prev[j] ?? 0) + 1,
        (curr[j - 1] ?? 0) + 1,
        (prev[j - 1] ?? 0) + cost,
      )
    }
    prev = curr
  }
  return prev[b.length] ?? Math.max(a.length, b.length)
}

export function matchesTypedAnswer(
  givenRaw: string,
  acceptedList: readonly string[],
): boolean {
  const given = normalizeHrAnswer(givenRaw)
  if (given === '') return false
  const givenD = foldDj(given)
  for (const candidateRaw of acceptedList) {
    const candidate = normalizeHrAnswer(candidateRaw)
    if (candidate === '') continue
    if (given === candidate || givenD === foldDj(candidate)) return true
    const maxDist = candidate.length >= 9 ? 2 : candidate.length >= 4 ? 1 : 0
    if (maxDist > 0) {
      if (
        levenshtein(given, candidate) <= maxDist ||
        levenshtein(givenD, foldDj(candidate)) <= maxDist
      ) {
        return true
      }
    }
  }
  return false
}

/** Builds a reveal-first-and-last-letter mask for Hint 2 on typed questions. */
export function buildLetterMask(answer: string): string {
  return answer
    .split(/\s+/)
    .map((word) => {
      const chars = Array.from(word)
      if (chars.length <= 2)
        return chars.map((_, i) => (i === 0 ? chars[0] : '_')).join(' ')
      return chars
        .map((ch, i) => {
          if (i === 0 || i === chars.length - 1 || !/\p{L}|\p{N}/u.test(ch)) {
            return ch
          }
          return '_'
        })
        .join(' ')
    })
    .join('   ')
}
