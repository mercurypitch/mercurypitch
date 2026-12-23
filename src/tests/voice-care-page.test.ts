import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { FILMS, filmState } from '@/features/lessons/kit/films'
import { VOICE_CARE, VOICE_CARE_FILM } from '@/features/lessons/kit/voice-care'
import { watchDocument } from '@/features/lessons/kit/watch-pages'
import { FILM_CAPTIONS_TEXT, FILM_CHAPTERS, } from '@/features/lessons/voice-care/film'
import { lessonDocument, lessonPages } from '../../tools/draft-lessons'

// The voice-care film (kit/voice-care.ts) is every lesson's: a page of its
// own, and one line under each film's player that leads there. Both are
// written by hand, so these hold the page to what Search needs of a film's
// page, as lesson-watch-pages.test.ts does for the lessons' films, and every
// copy of the line to the same words, address and length.

const repo = resolve(__dirname, '../..')
const repoFile = (path: string) => readFileSync(resolve(repo, path), 'utf8')
const parse = (file: string) =>
  new DOMParser().parseFromString(repoFile(file), 'text/html')
const SITE = 'https://mercurypitch.com'
const URL = `${SITE}${VOICE_CARE.path}`

const meta = (doc: Document, key: string): string =>
  doc
    .querySelector(`meta[name="${key}"], meta[property="${key}"]`)
    ?.getAttribute('content') ?? ''
const words = (el: Element | null): string =>
  (el?.textContent ?? '').replace(/\s+/g, ' ').trim()
const jsonLd = (doc: Document): Record<string, unknown>[] =>
  Array.from(doc.querySelectorAll('script[type="application/ld+json"]')).map(
    (node) => JSON.parse(node.textContent ?? '{}'),
  )
const lenSeconds = VOICE_CARE.len
  .split(':')
  .reduce((sum, part) => sum * 60 + Number(part), 0)

describe('the voice-care page', () => {
  const doc = parse(VOICE_CARE.document)

  it('has a self-canonical, indexable head in words a result shows whole', () => {
    expect(
      doc.querySelector('link[rel="canonical"]')?.getAttribute('href'),
    ).toBe(URL)
    expect(meta(doc, 'og:url')).toBe(URL)
    expect(meta(doc, 'robots')).toContain('index, follow')
    expect(meta(doc, 'robots')).toContain('max-video-preview:-1')
    expect(doc.title).toContain(VOICE_CARE.title)
    for (const key of [
      'description',
      'og:description',
      'twitter:description',
    ]) {
      expect(meta(doc, key).length, key).toBeGreaterThan(80)
      expect(meta(doc, key).length, key).toBeLessThanOrEqual(160)
      expect(meta(doc, key), key).toContain(VOICE_CARE.len)
    }
  })

  it('plays the film in its markup, under its one heading', () => {
    const h1s = doc.querySelectorAll('h1')
    expect(h1s).toHaveLength(1)
    expect(words(h1s[0])).toBe(VOICE_CARE.title)
    const video = doc.querySelector('main video#ep')
    expect(video?.hasAttribute('controls')).toBe(true)
    expect(
      Array.from(video?.querySelectorAll('source') ?? []).map((s) =>
        s.getAttribute('src'),
      ),
    ).toEqual([VOICE_CARE_FILM.hd, VOICE_CARE_FILM.sd])
    for (const src of [
      video?.getAttribute('poster'),
      video?.querySelector('track[default]')?.getAttribute('src'),
    ])
      expect(existsSync(resolve(repo, `.${src}`)), String(src)).toBe(true)
    expect(words(doc.querySelector('.watch-meta .dur'))).toBe(VOICE_CARE.len)
  })

  it("describes the film in a VideoObject, every value the film's own", () => {
    const [video] = jsonLd(doc).filter((x) => x['@type'] === 'VideoObject')
    expect(video.url).toBe(URL)
    expect(video.name).toBe(meta(doc, 'og:title'))
    expect(video.description).toBe(meta(doc, 'description'))
    expect(video.contentUrl).toBe(VOICE_CARE_FILM.hd)
    expect(video.duration).toBe(VOICE_CARE.duration)
    expect(video.uploadDate).toBe(VOICE_CARE.uploadDate)
    expect(VOICE_CARE.duration).toBe(
      `PT${Math.floor(lenSeconds / 60)}M${lenSeconds % 60}S`,
    )
    const og = meta(doc, 'og:image')
    expect(video.thumbnailUrl).toEqual([og])
    expect(existsSync(resolve(repo, 'public', og.slice(SITE.length + 1)))).toBe(
      true,
    )
  })

  it('has captions and chapters that end inside the film', () => {
    expect(FILM_CAPTIONS_TEXT.startsWith('WEBVTT')).toBe(true)
    const starts = FILM_CHAPTERS.map((c) => c.start)
    expect(starts[0]).toBe(0)
    expect(starts).toEqual([...starts].sort((a, b) => a - b))
    const ends = [
      ...FILM_CAPTIONS_TEXT.matchAll(/--> (?:(\d+):)?(\d+):([\d.]+)/g),
    ].map((m) => Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3]))
    expect(ends.length).toBeGreaterThan(5)
    expect(Math.max(...starts, ...ends)).toBeLessThanOrEqual(lenSeconds + 1)
  })

  it('leads to the lessons and closes on the legal links', () => {
    expect(doc.querySelector('.mast a[href="/learn/"]')).not.toBeNull()
    expect(
      Array.from(doc.querySelectorAll('nav[aria-label="Legal"] a')),
    ).toHaveLength(3)
    // its own page has no line leading to itself
    expect(doc.querySelector('.care-note')).toBeNull()
    expect(doc.body.textContent ?? '').not.toContain('—')
  })

  it('is in the sitemap and llms.txt, and left to the network by the service worker', () => {
    expect(repoFile('public/sitemap.xml')).toContain(`<loc>${URL}</loc>`)
    expect(repoFile('public/llms.txt')).toContain(`](${URL}):`)
    const sw = repoFile('src/lib/sw-runtime.ts')
    expect(sw).toContain(`'${VOICE_CARE.path}'`)
    expect(sw).toContain(`'${VOICE_CARE.path}.html'`)
  })
})

describe("the line under each film's player", () => {
  const filmed = Object.keys(FILMS)
    .map(Number)
    .filter((n) => filmState(n) === 'published')

  it.each(
    filmed.flatMap((n) => [
      [lessonDocument(n), 'chap-card'],
      [watchDocument(n), 'watch-about'],
    ]),
  )('%s has it, right after the player', (file, next) => {
    const doc = parse(file)
    const notes = doc.querySelectorAll('.care-note')
    expect(notes).toHaveLength(1)
    const [note] = notes
    expect(note.previousElementSibling?.classList.contains('player')).toBe(true)
    expect(note.nextElementSibling?.classList.contains(next)).toBe(true)
    expect(words(note)).toBe(
      `Sore or hoarse? ${VOICE_CARE.title} ${VOICE_CARE.len}`,
    )
    const link = note.querySelector('a')
    expect(link?.getAttribute('href')).toBe(VOICE_CARE.path)
    expect(words(link)).toBe(VOICE_CARE.title)
    // its icon is drawn on the page it stands on
    const icon = note.querySelector('use')?.getAttribute('href') ?? '#none'
    expect(doc.querySelector(`symbol${icon}`), icon).not.toBeNull()
  })

  it('is on no page without a film', () => {
    for (const n of lessonPages(repo).filter((x) => !filmed.includes(x)))
      expect(
        parse(lessonDocument(n)).querySelector('.care-note'),
        `Lesson ${n}`,
      ).toBeNull()
  })
})
