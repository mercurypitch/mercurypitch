// @vitest-environment jsdom
// ============================================================
// Collections page — what a finger and a keyboard get to see
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import markup from '../public/games/collections.html?raw'
import { collectionsCopy } from './collections-copy'
import { newPageName } from './collections-doc'
import type { Mirror } from './collections-mirror'
import type { Page, PageHost } from './collections-page'
import { mountCollectionsPage } from './collections-page'
import type { Shelf } from './collections-vault'
import { openVault } from './collections-vault'
import type { Work } from './collections-work'
import { openWork } from './collections-work'

const c = collectionsCopy('hr')

let kept: { [key: string]: string }
let isBlocked: boolean
let heard: ((key: string) => void)[]
let place: unknown
let page: Page
let bound: (() => void)[]

const mirror: Mirror = {
  all: () => Promise.resolve({}),
  put: () => Promise.resolve(!isBlocked),
  sweep: () => Promise.resolve(),
}

const shelfOf = (isThisTab: boolean): Shelf => ({
  get: (key) => kept[key] ?? null,
  set(key, value) {
    if (isBlocked) return false
    kept[key] = value
    if (!isThisTab) for (const hear of heard) hear(key)
    return true
  },
  remove: (key) => {
    delete kept[key]
  },
  keys: () => Object.keys(kept),
  onOutside: (hear) => {
    if (isThisTab) heard.push(hear)
  },
})

/** The same collections in another tab, which has read them by now. */
function otherTab(): (act: (work: Work) => void) => void {
  const now = (): number => Date.now()
  const vault = openVault({
    owner: 'device',
    shelf: shelfOf(false),
    mirror,
    now,
  })
  const name = newPageName(now())
  const work = openWork({ vault, page: name, now, changed: () => {} })
  work.select(work.latest(null) ?? '')
  return (act) => {
    act(work)
    work.rest()
    vault.flush()
  }
}

async function open(more: Partial<PageHost> = {}): Promise<void> {
  document.body.innerHTML = markup.slice(
    markup.indexOf('<body>') + 6,
    markup.indexOf('<script src'),
  )
  page = mountCollectionsPage({
    shelf: shelfOf(true),
    mirror,
    api: 'https://api.test',
    token: () => '',
    fetch: () => Promise.reject(new TypeError('Failed to fetch')),
    later(act, ms) {
      const timer = setTimeout(act, ms)
      return () => clearTimeout(timer)
    },
    now: () => Date.now(),
    readPlace: () => place,
    writePlace: (next) => {
      place = JSON.parse(JSON.stringify(next))
    },
    locale: 'hr',
    game: null,
    nameOf: () => Promise.resolve(null),
    signInHref: '/#/login',
    ...more,
  })
  const started = page.start()
  await pass(500)
  await started
}

const pass = async (ms: number): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms)
}

const find = <T extends Element = HTMLElement>(selector: string): T => {
  const el = document.querySelector<T>(selector)
  if (el === null) throw new Error(`no ${selector}`)
  return el
}
const textOf = (selector: string): string =>
  (find(selector).textContent ?? '').replace(/\s+/g, ' ').trim()
const isShown = (selector: string): boolean => !find(selector).hidden
const field = (name: string): HTMLInputElement =>
  find<HTMLInputElement>(`#ci-${name}`)

const press = (el: Element, type: string, button = 0): boolean =>
  el.dispatchEvent(new MouseEvent(type, { bubbles: true, button }))

/** A tap, with the moment a finger needs for it. */
async function tap(selector: string): Promise<void> {
  const el = find(selector)
  press(el, 'pointerdown')
  await pass(60)
  press(el, 'pointerup')
  if (el instanceof HTMLButtonElement) el.focus()
  if (el.isConnected) press(el, 'click')
  await pass(60)
}

/** Types at the end of a field, as a keyboard does. */
async function write(el: HTMLInputElement, text: string): Promise<void> {
  el.focus()
  el.value += text
  el.setSelectionRange(el.value.length, el.value.length)
  el.dispatchEvent(new Event('input', { bubbles: true }))
  await pass(20)
}

async function addQuestion(prompt: string, answer: string): Promise<void> {
  await tap('[data-act="kind"][data-id="type"]')
  await write(field('prompt'), prompt)
  await write(field('answer'), answer)
  await tap('[data-act="commit"]')
}

const titles = (): string[] =>
  [...document.querySelectorAll('.col-item-title')].map(
    (el) => el.textContent ?? '',
  )

beforeEach(async () => {
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'Date',
    ],
  })
  kept = {}
  isBlocked = false
  heard = []
  place = null
  bound = []
  for (const target of [document, window] as EventTarget[]) {
    const add = target.addEventListener.bind(target)
    vi.spyOn(target, 'addEventListener').mockImplementation(
      (type, act, options) => {
        add(type, act, options)
        bound.push(() => target.removeEventListener(type, act, options))
      },
    )
  }
  Element.prototype.scrollIntoView = () => {}
  await open()
})

afterEach(() => {
  page.desk.stop()
  for (const unbind of bound) unbind()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('writing', () => {
  it('needs no button: the page says where the text is', async () => {
    expect(textOf('#col-editor')).toContain(c.emptyHead)
    await tap('#btn-new-quiz')
    expect(document.activeElement?.id).toBe('ci-prompt')
    expect(document.querySelectorAll('.col-card')).toHaveLength(0)

    const prompt = field('prompt')
    await write(prompt, 'Koji')
    await write(prompt, ' je')
    expect(document.activeElement).toBe(prompt)
    expect(field('prompt')).toBe(prompt)
    expect(textOf('#col-state')).toBe(c.device)
    expect(textOf('#col-count')).toBe('0 / 50')
    expect(document.querySelectorAll('.col-card')).toHaveLength(1)
    await pass(300)
    expect(JSON.stringify(kept)).toContain('Koji je')
  })

  it('goes on after a reload, in the same field at the same letter', async () => {
    await tap('#btn-new-quiz')
    await write(field('prompt'), 'Koji je otok')
    field('prompt').setSelectionRange(5, 5)
    await write(field('opt1'), 'Vis')
    field('opt1').setSelectionRange(1, 1)
    window.dispatchEvent(new Event('pagehide'))
    page.desk.stop()
    for (const unbind of bound.splice(0)) unbind()
    await open()
    expect(field('prompt').value).toBe('Koji je otok')
    expect(document.activeElement?.id).toBe('ci-opt1')
    expect(field('opt1').selectionStart).toBe(1)
  })

  it('goes on in another tab as it was typed, and opening changes nothing', async () => {
    await tap('#btn-new-debate')
    await write(field('statement'), 'Ljeto je bolje od zime')
    window.dispatchEvent(new Event('pagehide'))
    await pass(50)
    const before = { ...kept }
    page.desk.stop()
    for (const unbind of bound.splice(0)) unbind()
    place = null
    await open()
    expect(field('statement').value).toBe('Ljeto je bolje od zime')
    expect(field('stanceA').value).toBe('')
    expect(field('stanceB').value).toBe('')
    expect(kept).toEqual(before)
  })

  it('keeps what every kind has in common, and what it has not', async () => {
    await tap('#btn-new-quiz')
    await write(field('prompt'), 'Koliko stepenica ima')
    await write(field('opt0'), 'Sto')
    await tap('[data-act="kind"][data-id="estimate"]')
    expect(field('prompt').value).toBe('Koliko stepenica ima')
    await write(field('estAns'), '1')
    await tap('[data-act="kind"][data-id="choice"]')
    expect(field('opt0').value).toBe('Sto')
  })

  it('asks before the page closes only when a text is nowhere', async () => {
    const leave = (): boolean => {
      const event = new Event('beforeunload', { cancelable: true })
      window.dispatchEvent(event)
      return event.defaultPrevented
    }
    await tap('#btn-new-quiz')
    await write(field('prompt'), 'Koji')
    expect(leave()).toBe(false)
    isBlocked = true
    await write(field('prompt'), ' je')
    await pass(2_000)
    expect(leave()).toBe(true)
    expect(textOf('#col-state')).toBe(c.lost)
    expect(textOf('#col-state-aloud')).toBe(c.lost)
  })

  it('goes on in another language', async () => {
    await tap('#btn-new-quiz')
    await write(field('prompt'), 'Koji')
    page.setLocale('en')
    expect(field('prompt').value).toBe('Koji')
    expect(textOf('#col-form-foot')).toContain('Add')
    expect(textOf('#col-state')).toBe(collectionsCopy('en').device)
  })
})

describe('a question', () => {
  beforeEach(async () => {
    await tap('#btn-new-quiz')
  })

  it('that misses something says what, in its field', async () => {
    await write(field('prompt'), 'Koji je otok najdalji?')
    await tap('[data-act="commit"]')
    expect(textOf('.lf-error:not([hidden])')).toBe(c.problem.options)
    expect(document.activeElement?.id).toBe('ci-opt0')
    expect(field('opt0').getAttribute('aria-invalid')).toBe('true')
    await write(field('opt0'), 'Palagruža')
    expect(field('opt0').getAttribute('aria-invalid')).toBeNull()
    expect(document.querySelector('.lf-error:not([hidden])')).toBeNull()
  })

  it('goes into the list, and the next one can be typed at once', async () => {
    await addQuestion('Glavni grad Hrvatske?', 'Zagreb')
    expect(titles()).toEqual(['Glavni grad Hrvatske?'])
    expect(textOf('#col-count')).toBe('1 / 50')
    expect(document.activeElement?.id).toBe('ci-prompt')
    expect(field('prompt').value).toBe('')
  })

  it('comes back after it was taken away, to where it was', async () => {
    await addQuestion('Prvo?', 'a')
    await addQuestion('Drugo?', 'b')
    await addQuestion('Treće?', 'c')
    await tap('[data-key]:nth-child(2) [data-act="remove"]')
    expect(titles()).toEqual(['Prvo?', 'Treće?'])
    expect(textOf('#col-toast')).toBe(`${c.entryGone}${c.bring}`)
    await tap('[data-act="toast"]')
    expect(titles()).toEqual(['Prvo?', 'Drugo?', 'Treće?'])
    expect(isShown('#col-toast')).toBe(false)
  })

  it('can still come back when the message is gone', async () => {
    await addQuestion('Prvo?', 'a')
    await tap('[data-act="remove"]')
    await pass(20_000)
    expect(isShown('#col-toast')).toBe(false)
    expect(textOf('#col-entry-bin summary')).toBe(c.bin(1))
    expect(textOf('#col-entry-bin')).toContain('Prvo?')
    await tap('#col-entry-bin [data-act="bring"]')
    expect(titles()).toEqual(['Prvo?'])
    expect(isShown('#col-entry-bin')).toBe(false)
  })

  it('that is thrown away while still new comes back into the form', async () => {
    await write(field('prompt'), 'Koji je')
    await tap('[data-act="cancel"]')
    expect(field('prompt').value).toBe('')
    expect(textOf('#col-toast')).toContain(c.discarded)
    await tap('[data-act="toast"]')
    expect(field('prompt').value).toBe('Koji je')
    expect(textOf('#col-form-head')).toBe(c.addQuiz)
    await tap('[data-act="cancel"]')
    expect(titles()).toEqual([])
  })

  it('is as it was after a change somebody gave up', async () => {
    await addQuestion('Glavni grad Hrvatske?', 'Zagreb')
    await tap('[data-act="edit"]')
    expect(textOf('#col-form-head')).toBe(c.editEntry(1))
    await write(field('prompt'), ' Brzo!')
    expect(titles()).toEqual(['Glavni grad Hrvatske? Brzo!'])
    await tap('[data-act="cancel"]')
    expect(titles()).toEqual(['Glavni grad Hrvatske?'])
    await tap('[data-act="toast"]')
    expect(titles()).toEqual(['Glavni grad Hrvatske? Brzo!'])
  })
})

describe('the message about something taken away', () => {
  beforeEach(async () => {
    await tap('#btn-new-quiz')
    await addQuestion('Prvo?', 'a')
    await tap('[data-act="remove"]')
  })

  it('waits for whoever is about to press its button', async () => {
    await pass(5_000)
    find('#col-toast [data-act]').focus()
    await pass(30_000)
    expect(isShown('#col-toast')).toBe(true)
    field('prompt').focus()
    await pass(10_000)
    expect(isShown('#col-toast')).toBe(false)
  })

  it('waits for a mouse that is over it', async () => {
    find('#col-toast').dispatchEvent(new MouseEvent('mouseenter'))
    await pass(30_000)
    expect(isShown('#col-toast')).toBe(true)
    find('#col-toast').dispatchEvent(new MouseEvent('mouseleave'))
    await pass(10_000)
    expect(isShown('#col-toast')).toBe(false)
  })
})

describe('another tab', () => {
  beforeEach(async () => {
    await tap('#btn-new-quiz')
    await addQuestion('Prvo?', 'a')
    await addQuestion('Drugo?', 'b')
    await pass(300)
  })

  it('changes nothing under a finger, and everything after it', async () => {
    const button = find('[data-key]:nth-child(2) [data-act="edit"]')
    press(button, 'pointerdown')
    otherTab()((work) => void work.remove(work.listed()[0]?.id ?? ''))
    await pass(200)
    expect(titles()).toEqual(['Prvo?', 'Drugo?'])
    press(button, 'pointerup')
    press(button, 'click')
    expect(field('prompt').value).toBe('Drugo?')
    await pass(100)
    expect(titles()).toEqual(['Drugo?'])
  })

  it('is not waited for when the finger never lets go', async () => {
    press(find('#col-items-list'), 'pointerdown')
    otherTab()((work) => void work.remove(work.listed()[0]?.id ?? ''))
    await pass(5_000)
    expect(titles()).toEqual(['Drugo?'])
    // A right click opens a menu, and the page never hears of its end.
    press(find('#col-items-list'), 'pointerdown', 2)
    otherTab()((work) => void work.remove(work.listed()[0]?.id ?? ''))
    await pass(100)
    expect(titles()).toEqual([])
  })

  it('moves the rows, and the focus with its row', async () => {
    const where = (row: number, act: string): boolean =>
      document.activeElement ===
      find(`[data-key]:nth-child(${row}) [data-act="${act}"]`)
    find('[data-key]:nth-child(2) [data-act="remove"]').focus()
    otherTab()((work) => work.move(work.listed()[1]?.id ?? '', -1))
    await pass(100)
    expect(titles()).toEqual(['Drugo?', 'Prvo?'])
    expect(where(1, 'remove')).toBe(true)
    // The first row has no way up, and a row that went has no buttons.
    await tap('[data-key]:nth-child(2) [data-act="up"]')
    expect(titles()).toEqual(['Prvo?', 'Drugo?'])
    expect(where(1, 'down')).toBe(true)
    await tap('[data-key]:nth-child(1) [data-act="remove"]')
    expect(titles()).toEqual(['Drugo?'])
    expect(where(1, 'edit')).toBe(true)
  })

  it('renames the collection without moving the caret', async () => {
    await write(find<HTMLInputElement>('#col-title'), 'Petak')
    find<HTMLInputElement>('#col-title').setSelectionRange(2, 2)
    await pass(300)
    otherTab()((work) => work.setField('title', 'Petak navečer'))
    await pass(100)
    const title = find<HTMLInputElement>('#col-title')
    expect(title.value).toBe('Petak navečer')
    expect(title.selectionStart).toBe(2)
  })

  it('that changed the same question leaves both versions', async () => {
    const other = otherTab()
    await tap('[data-act="edit"]')
    await write(field('answer'), 'lfa')
    await pass(300)
    other((work) => {
      work.edit(work.listed()[0]?.id ?? '')
      work.type('answer', 'afa')
    })
    await pass(100)
    expect(titles()).toEqual(['Prvo?', 'Prvo?', 'Drugo?'])
    expect(textOf('#col-items-list')).toContain(c.twoVersions)
    expect(textOf('#col-form-note')).toContain(c.twoPlaces)
    await tap('#col-form-note [data-act="keep-only"]')
    expect(titles()).toEqual(['Prvo?', 'Drugo?'])
    expect(textOf('#col-items-list')).toContain('alfa')
    expect(textOf('#col-items-list')).not.toContain(c.twoVersions)
  })
})

describe('another device that wrote at the same time', () => {
  const say = async (field: 'title' | 'description', text: string) => {
    const open = page.desk.work().open()
    if (open === null) throw new Error('nothing open')
    const words = { field, text, at: Date.now(), isSettled: false }
    page.desk.vault().put({ ...open, others: [...open.others, words] })
    page.desk.wake()
    await pass(60)
  }

  it('has its name and its notes shown until somebody chooses', async () => {
    await open()
    await tap('#btn-new-quiz')
    await write(find<HTMLInputElement>('#col-title'), ' u petak')
    await say('title', 'Kviz u subotu')
    await say('description', 'Rezerviraj <b>stol</b>')
    const notes = '#col-others .col-note'
    expect(
      [...document.querySelectorAll(notes)].map((el) => el.textContent),
    ).toMatchObject([
      expect.stringContaining('Kviz u subotu'),
      expect.stringContaining('Rezerviraj <b>stol</b>'),
    ])
    await tap('[data-act="take-other"][data-id^="description"]')
    expect(find<HTMLInputElement>('#col-desc').value).toBe(
      'Rezerviraj <b>stol</b>',
    )
    expect(document.querySelectorAll(notes)).toHaveLength(1)
    await open()
    await tap('[data-act="keep-other"][data-id^="title"]')
    expect(document.querySelectorAll(notes)).toHaveLength(0)
    expect(find<HTMLInputElement>('#col-title').value).toContain('u petak')
  })
})

describe('a letter typed in the very moment the page turns', () => {
  it('goes into no other collection', async () => {
    await open()
    await tap('#btn-new-quiz')
    await write(field('prompt'), 'Stara zbirka')
    const first = page.desk.work().open()?.id ?? ''
    await tap('#btn-new-quiz')
    await write(field('prompt'), 'Nova zbirka')
    page.desk.work().select(first)
    await write(field('prompt'), ' i još')
    const all = JSON.stringify(page.desk.vault().get(first)?.doc.entries)
    expect(all).toContain('Stara zbirka')
    expect(all).not.toContain('i još')
  })
})

describe('the list of collections', () => {
  const cards = (): string[] =>
    [...document.querySelectorAll('.col-card-title')].map(
      (el) => el.textContent ?? '',
    )

  beforeEach(async () => {
    for (const title of ['Petak', 'Subota']) {
      await tap('#btn-new-quiz')
      const name = find<HTMLInputElement>('#col-title')
      name.value = ''
      await write(name, title)
      await pass(1_000)
    }
  })

  it('keeps its order while somebody writes', async () => {
    expect(cards()).toEqual(['Subota', 'Petak'])
    await tap('.col-list > :nth-child(2) [data-act="select"]')
    await write(find<HTMLInputElement>('#col-title'), ' navečer')
    await pass(3_000)
    expect(cards()).toEqual(['Subota', 'Petak navečer'])
  })

  it('keeps the open one as it is when somebody taps it again', async () => {
    const title = find('#col-title')
    await tap('.col-list > :nth-child(1) [data-act="select"]')
    expect(find('#col-title')).toBe(title)
  })

  it('shows one game, or the one of a new collection', async () => {
    await tap('[data-act="filter"][data-id="debate"]')
    expect(textOf('#col-list')).toBe(c.noCollections)
    await tap('#btn-new-debate')
    await write(field('statement'), 'Ananas')
    expect(cards()).toEqual(['Moja debata'])
    await tap('#btn-new-quiz')
    await write(field('prompt'), 'Koji')
    expect(cards()).toEqual(['Moj pub kviz', 'Subota', 'Petak'])
  })

  it('gives a collection back, from the message or later', async () => {
    await tap('[data-act="remove-collection"]')
    expect(cards()).toEqual(['Petak'])
    expect(textOf('#col-toast')).toContain(c.collectionGone)
    await pass(20_000)
    expect(textOf('#col-bin')).toContain('Subota')
    await tap('#col-bin [data-act="bring"]')
    expect(cards()).toContain('Subota')
    expect(find<HTMLInputElement>('#col-title').value).toBe('Subota')
    expect(isShown('#col-bin')).toBe(false)
  })
})

describe('a file', () => {
  it('leaves out what is not finished, and says so', async () => {
    let file: Blob | null = null
    vi.stubGlobal('URL', {
      createObjectURL: (blob: Blob) => {
        file = blob
        return 'blob:x'
      },
      revokeObjectURL: () => {},
    })
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    await tap('#btn-new-quiz')
    await addQuestion('Prvo?', 'a')
    await write(field('prompt'), 'Drugo')
    await tap('[data-act="export"]')
    vi.unstubAllGlobals()
    expect(textOf('#col-toast')).toBe(c.leftOut(1))
    expect(file).not.toBeNull()
  })

  it('becomes a collection of its own', async () => {
    const input = find<HTMLInputElement>('#col-import-file')
    const pack = {
      gameId: 'quiz',
      title: 'Iz datoteke',
      locale: 'hr',
      items: [{ id: 'a', kind: 'type', prompt: 'Prvo?', answerText: 'a' }],
    }
    const file = new File([JSON.stringify(pack)], 'kviz.json')
    Object.defineProperty(input, 'files', { value: [file] })
    input.dispatchEvent(new Event('change'))
    await vi.waitFor(() => expect(titles()).toEqual(['Prvo?']))
    expect(textOf('#col-toast')).toBe(c.imported(1))
    await pass(300)
    expect(JSON.stringify(kept)).toContain('Iz datoteke')
  })
})

describe('the account', () => {
  const TOKEN = `x.${btoa(JSON.stringify({ sub: 'maja', provider: 'google' }))}.y`

  it('is asked for its name again when it could not say it', async () => {
    let answer: string | null = null
    page.desk.stop()
    await open({ token: () => TOKEN, nameOf: () => Promise.resolve(answer) })
    expect(textOf('#col-account-bar')).toContain('MercuryPitch')
    answer = 'Maja'
    window.dispatchEvent(new Event('online'))
    await pass(100)
    expect(textOf('#col-account-bar')).toContain('Maja')
  })
})
