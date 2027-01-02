// @vitest-environment node
// ============================================================
// Collections in several tabs — one person, one account, and a slow network
// ============================================================
//
// What the page does on its own: opening, coming back, hearing of other tabs
// and of an account that answers late. Each of these once lost somebody's text
// or showed them something else than they had opened.

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { Kept, Tab } from './collections-browser.fixture'
import { Browser, Lab, textOf, undecided } from './collections-browser.fixture'

let lab: Lab
let token: string
let pc: Browser

beforeEach(async () => {
  lab = new Lab()
  token = await lab.signUp('writer')
  pc = new Browser(lab, token)
})

afterEach(() => {
  for (const tab of [...pc.tabs]) tab.kill()
  lab.close()
})

/** Every request for the whole list takes this long. */
function slowList(ms: number): void {
  pc.delay = (method, path) =>
    method === 'GET' && path.endsWith('/partyCollections')
      ? [10, ms - 10]
      : [10, 10]
}

describe('a page that opens again', () => {
  it('finds everything on the device, every time and without a network', async () => {
    let tab = pc.open()
    await lab.pass(2_000)
    tab.write('Prva', 'Pitanje iz prve')
    await lab.pass(2_000)
    tab.write('Druga', 'Pitanje iz druge')
    await lab.pass(2_000)
    tab.go('Prva')
    tab.work.edit(tab.work.listed()[0]?.id ?? '')
    await lab.pass(2_000)
    pc.isOffline = true
    for (let time = 1; time <= 4; time += 1) {
      tab.close()
      await lab.pass(1_000)
      tab = pc.open(tab.place)
      expect(tab.title, `time ${time}`).toBe('Prva')
      expect(tab.work.composer().typed.text.prompt).toBe('Pitanje iz prve')
      await lab.pass(3_000)
      expect(tab.title).toBe('Prva')
      expect(tab.work.all()).toHaveLength(2)
    }
  })

  it.each([1_500, 4_000, 12_000, 25_000])(
    'leaves open what somebody opened while a list took %i ms',
    async (ms) => {
      const first = pc.open()
      await lab.pass(2_000)
      first.write('Starija', 'Pitanje iz starije')
      await lab.pass(2_000)
      first.write('Novija', 'Pitanje iz novije')
      await lab.pass(2_000)
      first.close()
      await lab.pass(1_000)
      slowList(ms)

      const reader = pc.open()
      await lab.pass(1_300)
      expect(reader.title).toBe('Novija')
      reader.go('Starija')
      reader.work.edit(reader.work.listed()[0]?.id ?? '')
      await lab.pass(ms)
      expect(reader.title).toBe('Starija')
      expect(reader.work.composer().typed.text.prompt).toBe(
        'Pitanje iz starije',
      )
      reader.kill()

      const writer = pc.open()
      await lab.pass(600)
      writer.work.create('quiz', 'hr')
      await lab.pass(ms)
      writer.work.type('prompt', 'Moje novo pitanje')
      await lab.pass(3_000)
      const mine = (await lab.texts(token))['Moj pub kviz']
      expect(mine).toEqual(['Moje novo pitanje'])
    },
  )

  it('sends what was written although the list takes its time', async () => {
    const first = pc.open()
    await lab.pass(2_000)
    first.write('Petak', 'Prvo')
    await lab.pass(2_000)
    first.close()
    slowList(25_000)
    const tab = pc.open()
    await lab.pass(1_300)
    tab.work.type('prompt', 'Na putu')
    await lab.pass(2_500)
    expect((await lab.texts(token)).Petak).toEqual(['Prvo', 'Na putu'])
    expect(tab.desk.standing()).toBe('saved')
  })
})

describe('a page that dies', () => {
  it.each([3, 30, 100])(
    'while it throws something away: the next one goes through with it (copies take %i ms)',
    async (ms) => {
      const tab = pc.open()
      await lab.pass(2_000)
      pc.isOffline = true
      tab.write('Četvrtak', 'Ostaje')
      await lab.pass(1_000)
      // Nobody has tried to send this one.
      tab.write('Petak', 'Prvo')
      await lab.pass(500)
      const before = { ...pc.shelf }
      const copies = { ...pc.mirrored }
      tab.work.removeCollection()
      tab.kill()
      await lab.pass(500)
      // Nothing but the bin had reached the disk by then.
      const bin = Object.keys(pc.shelf).filter((key) => key.includes('-bin:'))
      for (const key of bin) before[key] = pc.shelf[key] ?? ''
      pc.shelf = before
      pc.mirrored = copies
      pc.copyMs = () => ms
      pc.isOffline = false
      const next = pc.open()
      await lab.pass(5_000)
      const titles = next.rows().map(({ title }) => title)
      expect(titles).toEqual(['Četvrtak'])
      expect(next.desk.vault().bin()).toHaveLength(1)
      expect(await lab.texts(token)).toEqual({ Četvrtak: ['Ostaje'] })
    },
  )
})

describe('a question that is whole', () => {
  it.each([
    ['', 'Rim '],
    ['Zagreb', 'Rim '],
  ])('is ready for the game, however it is typed: %s, %s', async (old, now) => {
    const tab = pc.open()
    await lab.pass(1_000)
    tab.write('Petak')
    for (const answer of [old, now]) {
      tab.work.pickKind('type')
      for (const [field, text] of [
        ['prompt', 'Glavni grad Italije?'],
        ['answer', answer],
      ] as const) {
        for (let n = 1; n <= text.length; n += 1) {
          tab.work.type(field, text.slice(0, n))
          await lab.pass(90)
        }
      }
      await lab.pass(10_000)
    }
    const [entry] = tab.work.open()?.doc.entries ?? []
    expect(entry?.done).toMatchObject({ answerText: 'Rim' })
  })

  const italy = { prompt: 'Glavni grad Italije?', answer: 'Rim ' } as const

  function typeItaly(tab: Tab): void {
    tab.work.pickKind('type')
    tab.work.type('prompt', italy.prompt)
    tab.work.type('answer', italy.answer)
  }

  it('is no change by the phone that only finished it: deleted is deleted', async () => {
    const phone = new Browser(lab, token)
    const tab = pc.open()
    await lab.pass(1_000)
    tab.write('Petak')
    typeItaly(tab)
    // Without a pause the account gets the text as it is right then.
    for (let n = 1; n <= 160; n += 1) {
      tab.work.type('expl', 'Zato. '.repeat(n % 40))
      await lab.pass(100)
      if (n === 130) phone.open()
    }
    phone.isOffline = true
    const other = phone.tabs[0] as Tab
    other.desk.hide()
    expect(other.work.open()?.doc.entries[0]?.done).not.toBeNull()
    tab.work.removeCollection()
    await lab.pass(30_000)
    expect(await lab.rows(token)).toEqual([])

    phone.isOffline = false
    other.desk.wake()
    await lab.pass(60_000)
    expect(await lab.rows(token)).toEqual([])
    expect(other.work.all()).toEqual([])
    expect(other.told).toEqual(['deleted'])
    other.kill()
  })

  it('is thrown away without a word about changes when a phone finished it just before', async () => {
    const phone = new Browser(lab, token)
    const tab = pc.open()
    await lab.pass(1_000)
    tab.write('Druga')
    await lab.pass(4_000)
    tab.write('Petak')
    typeItaly(tab)
    await lab.pass(5_000)
    const other = phone.open()
    await lab.pass(6_000)
    other.go('Druga')
    other.desk.saveNow()
    await lab.pass(3_500)
    tab.work.removeCollection()
    await lab.pass(60_000)
    expect(Object.keys(await lab.texts(token))).toEqual(['Druga'])
    expect([...tab.told, ...other.told]).not.toContain('revived')
    other.kill()
  })

  it('is made once in another language, and the page comes to rest', async () => {
    const tab = pc.open()
    await lab.pass(1_000)
    tab.work.create('debate', 'hr')
    tab.work.setField('title', 'Petak')
    tab.work.type('statement', 'Ananas ide na pizzu')
    await lab.pass(5_000)
    tab.work.setField('locale', 'en')
    await lab.pass(5_000)
    pc.writes = 0
    pc.calls = []
    await lab.pass(15_000)
    const sent = pc.calls.filter((call) => !call.endsWith('/count'))
    expect([pc.writes, sent]).toEqual([0, []])
    const [entry] = tab.work.open()?.doc.entries ?? []
    expect(entry?.done).toMatchObject({ stanceA: 'FOR', stanceB: 'AGAINST' })
  })

  it('stays as it was typed when another tab is done with it', async () => {
    const tab = pc.open()
    await lab.pass(1_000)
    tab.write('Petak')
    tab.work.type('opt0', 'Rim')
    tab.work.type('opt1', 'Milano')
    typeItaly(tab)
    await lab.pass(3_000)
    const other = pc.open(tab.place)
    await lab.pass(1_000)
    other.work.edit('')
    await lab.pass(3_000)
    const { text } = tab.work.composer().typed
    expect(text).toMatchObject({ ...italy, opt0: 'Rim', opt1: 'Milano' })
  })
})

describe('two tabs', () => {
  it.each([0, 100, 200, 300, 600])(
    'the second opens %i ms after a letter, and the first loses nothing',
    async (ms) => {
      const tab = pc.open()
      await lab.pass(2_000)
      tab.write('Petak', 'Prvo')
      await lab.pass(3_000)
      tab.work.type('prompt', 'Nova misao')
      await lab.pass(ms)
      pc.open()
      await lab.pass(50)
      expect(tab.title).toBe('Petak')
      tab.work.type('prompt', 'Nova misao, i dalje')
      await lab.pass(5_000)
      expect((await lab.texts(token)).Petak).toEqual([
        'Prvo',
        'Nova misao, i dalje',
      ])
    },
  )

  it.each([0, 1, 5])(
    'say nothing to each other once nobody types (%i ms apart)',
    async (ms) => {
      pc.eventMs = ms
      const tab = pc.open()
      const other = pc.open()
      await lab.pass(3_000)
      pc.isOffline = true
      tab.work.create('quiz', 'hr')
      tab.work.type('prompt', 'Koji je')
      await lab.pass(3_000)
      pc.writes = 0
      await lab.pass(60_000)
      expect(pc.writes).toBeLessThan(40)
      pc.isOffline = false
      other.desk.wake()
      await lab.pass(3_000)
      expect(Object.values(await lab.texts(token))).toEqual([['Koji je']])
      pc.writes = 0
      await lab.pass(60_000)
      expect(pc.writes).toBe(0)
    },
  )

  it('need few writes for a first save with a slow answer', async () => {
    const tab = pc.open()
    pc.open()
    await lab.pass(3_000)
    pc.delay = () => [500, 500]
    tab.work.create('quiz', 'hr')
    tab.work.type('prompt', 'Koji je')
    pc.writes = 0
    await lab.pass(6_000)
    expect(tab.desk.standing()).toBe('saved')
    expect(pc.writes).toBeLessThan(10)
  })

  it('go on with a collection that is gone in the account', async () => {
    const tab = pc.open()
    const other = pc.open()
    await lab.pass(3_000)
    tab.write('Petak', 'Prvo')
    await lab.pass(3_000)
    other.go('Petak')
    lab.sqlite.exec('DELETE FROM partyCollections')
    tab.work.type('prompt', 'Drugo')
    pc.calls = []
    await lab.pass(20_000)
    expect((await lab.texts(token)).Petak).toEqual(['Prvo', 'Drugo'])
    expect(pc.calls.length).toBeLessThan(12)
  })

  it('leave the form alone when the other one hears of the phone first', async () => {
    const phone = new Browser(lab, token)
    const tab = pc.open()
    await lab.pass(2_000)
    tab.write('Petak', 'Prvo')
    await lab.pass(3_000)
    const behind = pc.open()
    const onPhone = phone.open()
    await lab.pass(3_000)
    for (const one of [tab, onPhone]) {
      one.work.edit(one.work.listed()[0]?.id ?? '')
    }
    onPhone.work.type('prompt', 'Prvo, s mobitela')
    onPhone.desk.saveNow()
    tab.work.type('prompt', 'Prvo, s računala')
    await lab.pass(400)
    behind.desk.wake()
    await lab.pass(400)
    const inForm = (): string => tab.work.composer().typed.text.prompt ?? ''
    expect(inForm()).toBe('Prvo, s računala')
    tab.work.type('prompt', `${inForm()}, i dalje`)
    await lab.pass(5_000)
    onPhone.desk.wake()
    await lab.pass(3_000)
    const both = ['Prvo, s mobitela', 'Prvo, s računala, i dalje']
    for (const one of [tab, behind, onPhone]) {
      expect(one.texts().sort()).toEqual(both)
    }
    onPhone.kill()
  })

  it('keep two versions of one question while localStorage is full', async () => {
    const tab = pc.open()
    await lab.pass(2_000)
    tab.write('Petak', 'Prvo')
    await lab.pass(3_000)
    const other = pc.open()
    await lab.pass(3_000)
    pc.isOffline = true
    pc.isFull = true
    for (const one of [tab, other]) {
      one.work.edit(one.work.listed()[0]?.id ?? '')
    }
    other.work.type('prompt', 'Prvo, drugačije')
    await lab.pass(400)
    for (const text of ['Prvo,', 'Prvo, i', 'Prvo, i d', 'Prvo, i dalje']) {
      tab.work.type('prompt', text)
      await lab.pass(400)
    }
    const both = ['Prvo, drugačije', 'Prvo, i dalje']
    expect(tab.texts().sort()).toEqual(both)
    tab.close()
    other.close()
    await lab.pass(1_000)
    pc.isOffline = false
    pc.isFull = false
    const again = pc.open()
    await lab.pass(5_000)
    expect(again.texts().sort()).toEqual(both)
    expect((await lab.texts(token)).Petak?.sort()).toEqual(both)
  })

  it('a first save that lands after its deletion leaves nothing', async () => {
    const tab = pc.open()
    await lab.pass(2_000)
    pc.delay = (method) => (method === 'POST' ? [1_300, 20] : [20, 20])
    tab.write('Petak', 'Prvo')
    await lab.pass(20)
    tab.work.removeCollection()
    await lab.pass(20)
    const other = pc.open()
    await lab.pass(1_000)
    expect(await lab.rows(token)).toEqual([])
    await lab.pass(5_000)
    expect(await lab.rows(token)).toEqual([])
    for (const one of [tab, other]) expect(one.work.all()).toEqual([])
  })

  it('a deletion stands against an old list and a later save that both come late', async () => {
    const tab = pc.open()
    const other = pc.open()
    await lab.pass(2_000)
    tab.write('Petak', 'Prvo')
    await lab.pass(5)
    // One closes with a first save of its own on the way.
    other.go('Petak')
    other.work.pickKind('type')
    other.work.type('prompt', 'Drugo')
    pc.delay = () => [6_000, 20]
    other.close()
    // Another one opens, and its list has only the first question.
    pc.delay = (method) => (method === 'GET' ? [30, 9_000] : [1_000, 20])
    const later = pc.open()
    await lab.pass(50)
    tab.work.removeCollection()
    await lab.pass(5_000)
    expect(await lab.rows(token)).toEqual([])
    await lab.pass(1_000)
    expect(await lab.texts(token)).toEqual({ Petak: ['Prvo', 'Drugo'] })
    await lab.pass(20_000)
    expect(await lab.rows(token)).toEqual([])
    for (const one of [tab, later]) expect(one.work.all()).toEqual([])
  })

  it('a collection one throws away is not saved by the other, which could not hear of it', async () => {
    const tab = pc.open()
    await lab.pass(2_000)
    pc.isOffline = true
    pc.isFull = true
    tab.write('Četvrtak', 'Ostaje')
    await lab.pass(1_000)
    // Nobody has tried to send this one when it's thrown away.
    tab.write('Petak', 'Prvo')
    await lab.pass(500)
    const other = pc.open()
    await lab.pass(500)
    expect(other.title).toBe('Petak')
    other.work.removeCollection()
    await lab.pass(500)
    pc.isOffline = false
    pc.isFull = false
    const later = pc.open()
    await lab.pass(1_000)
    tab.desk.wake()
    await lab.pass(5_000)
    expect(await lab.texts(token)).toEqual({ Četvrtak: ['Ostaje'] })
    for (const one of [tab, later]) {
      expect(one.rows().map(({ title }) => title)).toEqual(['Četvrtak'])
      expect(one.desk.vault().bin()).toHaveLength(1)
    }
  })

  it('a deletion only the second copy knows of counts, also when the account is quicker', async () => {
    pc.isFull = true
    pc.isOffline = true
    const tab = pc.open()
    tab.write('Četvrtak', 'Ostaje')
    await lab.pass(1_000)
    tab.write('Petak', 'Prvo')
    await lab.pass(200)
    pc.isOffline = false
    // Another one saves it, and the first couldn't hear of that.
    const other = pc.open()
    await lab.pass(300)
    expect(Object.keys(await lab.texts(token))).toHaveLength(2)
    other.kill()
    tab.work.removeCollection()
    await lab.pass(100)
    tab.kill()
    pc.isFull = false
    pc.copyMs = () => 150
    const later = pc.open()
    await lab.pass(100)
    expect(later.rows()).toHaveLength(2)
    await lab.pass(5_000)
    expect(later.rows().map(({ title }) => title)).toEqual(['Četvrtak'])
    expect(await lab.texts(token)).toEqual({ Četvrtak: ['Ostaje'] })
  })

  it('signing in goes on with what is in the form, also with localStorage full', async () => {
    pc.token = ''
    const tab = pc.open()
    await lab.pass(1_000)
    tab.write('Petak', 'Prvo')
    await lab.pass(1_000)
    pc.isFull = true
    pc.copyMs = () => 150
    tab.add('Drugo')
    tab.work.type('prompt', 'Tre')
    await lab.pass(1_000)
    pc.token = token
    tab.desk.wake()
    expect(tab.texts()).toEqual(['Prvo', 'Drugo', 'Tre'])
    tab.work.type('prompt', 'Treće')
    await lab.pass(5_000)
    expect(await lab.texts(token)).toEqual({
      Petak: ['Prvo', 'Drugo', 'Treće'],
    })
  })

  it('signing out and in again loses nothing of what localStorage had no room for', async () => {
    const tab = pc.open()
    await lab.pass(1_000)
    pc.isOffline = true
    tab.write('Petak', 'Prvo')
    await lab.pass(3_000)
    pc.isFull = true
    pc.copyMs = () => 150
    tab.work.edit(tab.work.listed()[0]?.id ?? '')
    for (const text of ['Dru', 'Drug', 'Drugo']) tab.work.type('prompt', text)
    await lab.pass(1_000)
    for (const next of ['', token]) {
      pc.token = next
      tab.desk.wake()
      await lab.pass(next === '' ? 1_000 : 10)
    }
    // The second copy has not answered yet, so this is typed over the old text.
    tab.go('Petak')
    tab.work.edit(tab.work.listed()[0]?.id ?? '')
    expect(tab.texts()).toEqual(['Prvo'])
    tab.work.type('prompt', 'Treće')
    pc.isOffline = false
    await lab.pass(30_000)
    expect((await lab.texts(token)).Petak?.sort()).toEqual(['Drugo', 'Treće'])
  })

  it('signing in leaves behind what was thrown away before, for good', async () => {
    const iva = await lab.signUp('iva')
    pc.token = ''
    let tab = pc.open()
    await lab.pass(1_000)
    tab.write('Petak', 'Prvo')
    await lab.pass(3_000)
    // The page is closed before the second copy has heard of it.
    pc.copyMs = () => 150
    tab.work.removeCollection()
    await lab.pass(50)
    tab.close()
    for (const next of [token, '', iva]) {
      pc.token = next
      await lab.pass(1_000)
      tab = pc.open()
      await lab.pass(20_000)
      expect(tab.work.all()).toEqual([])
      expect(tab.told).toEqual([])
      tab.close()
    }
    expect(await lab.rows(token)).toEqual([])
    expect(await lab.rows(iva)).toEqual([])
  })

  it('a deletion in one of them closes it in the other', async () => {
    const tab = pc.open()
    const other = pc.open()
    await lab.pass(3_000)
    tab.write('Petak', 'Prvo')
    await lab.pass(3_000)
    other.go('Petak')
    tab.work.removeCollection()
    await lab.pass(5_000)
    expect(other.work.all()).toEqual([])
    expect(await lab.texts(token)).toEqual({})
    await lab.pass(30_000)
    expect(await lab.texts(token)).toEqual({})
  })

  it('a deletion goes out from the other one when its own tab dies first', async () => {
    const tab = pc.open()
    const other = pc.open()
    await lab.pass(3_000)
    tab.write('Petak', 'Prvo')
    await lab.pass(3_000)
    tab.work.removeCollection()
    await lab.pass(100)
    tab.kill()
    expect(await lab.texts(token)).toEqual({ Petak: ['Prvo'] })
    await lab.pass(5_000)
    expect(other.work.all()).toEqual([])
    expect(await lab.texts(token)).toEqual({})
  })
})

describe('two people on one computer', () => {
  it('get nothing of each other, also when the page hears late of the change', async () => {
    const stranger = await lab.signUp('stranger')
    const tab = pc.open()
    await lab.pass(2_000)
    tab.write('Moje', 'Moje pitanje')
    await lab.pass(3_000)
    tab.work.type('prompt', 'Moja tajna')
    pc.token = stranger
    await lab.pass(30_000)
    tab.desk.hide()
    await lab.pass(3_000)
    expect(await lab.texts(stranger)).toEqual({})
    tab.desk.wake()
    await lab.pass(3_000)
    expect(tab.work.all()).toEqual([])
    expect(await lab.texts(stranger)).toEqual({})
    pc.token = token
    tab.desk.wake()
    await lab.pass(3_000)
    expect(await lab.texts(token)).toEqual({
      Moje: ['Moje pitanje', 'Moja tajna'],
    })
  })
})

describe('the way back', () => {
  it('works with a full localStorage, also after opening again', async () => {
    const tab = pc.open()
    await lab.pass(2_000)
    tab.write('Petak', 'Prvo', 'Drugo', 'Treće')
    await lab.pass(3_000)
    tab.work.remove(tab.work.listed()[0]?.id ?? '')
    await lab.pass(1_000)
    pc.isFull = true
    const bin = tab.work.remove(tab.work.listed()[0]?.id ?? '') ?? ''
    await lab.pass(1_000)
    expect(tab.texts()).toEqual(['Treće'])
    expect(tab.work.bring(bin)).toBe(true)
    expect(tab.texts()).toEqual(['Drugo', 'Treće'])
    tab.work.remove(tab.work.listed()[0]?.id ?? '')
    await lab.pass(1_000)
    tab.close()
    const again = pc.open()
    await lab.pass(3_000)
    const gone = again.desk.vault().bin()
    expect(gone.map(({ entry }) => (entry ? textOf(entry) : ''))).toEqual([
      'Drugo',
      'Prvo',
    ])
  })
})

describe('a collection somebody wants back at once', () => {
  it('stays when its deletion reaches the account last', async () => {
    let tab = pc.open()
    await lab.pass(2_000)
    tab.write('Petak', 'Prvo')
    await lab.pass(3_000)
    const slow: { [method: string]: number } = { DELETE: 12_000, PATCH: 25_000 }
    pc.delay = (method) => [slow[method] ?? 20, 20]
    const bin = tab.work.removeCollection() ?? ''
    await lab.pass(4_000)
    expect(pc.calls.some((call) => call.startsWith('DELETE'))).toBe(true)
    tab.kill()
    tab = pc.open()
    await lab.pass(200)
    expect(tab.work.bring(bin)).toBe(true)
    await lab.pass(100)
    tab.close()
    pc.delay = () => [20, 20]
    tab = pc.open()
    await lab.pass(40_000)
    expect(tab.texts()).toEqual(['Prvo'])
    expect(await lab.texts(token)).toEqual({ Petak: ['Prvo'] })
  })
})

describe('two devices', () => {
  it.each([
    ['', null],
    [', written in by many later pages', 86_400_000],
  ])(
    'a collection%s comes back on one: the other, which threw it away, has it too',
    async (_name, later) => {
      const phone = new Browser(lab, token)
      const onPhone = phone.open()
      const onPc = pc.open()
      await lab.pass(2_000)
      onPc.write('Petak', 'Prvo')
      if (later !== null) onPc.havePast(Date.now() + later)
      onPc.desk.saveNow()
      await lab.pass(3_000)
      onPhone.desk.wake()
      await lab.pass(1_000)
      onPc.work.removeCollection()
      await lab.pass(3_000)
      onPhone.desk.wake()
      await lab.pass(1_000)
      expect(onPhone.work.all()).toEqual([])
      expect(onPhone.work.bring(onPhone.desk.vault().bin()[0]?.id ?? '')).toBe(
        true,
      )
      await lab.pass(3_000)
      onPc.desk.wake()
      await lab.pass(5_000)
      for (const tab of [onPc, onPhone]) {
        expect(tab.rows().map(({ texts }) => texts)).toEqual([['Prvo']])
      }
      expect((await lab.texts(token)).Petak).toEqual(['Prvo'])
      onPhone.kill()
    },
  )

  it('a collection comes back whole, also what only the other device knew', async () => {
    const phone = new Browser(lab, token)
    const onPhone = phone.open()
    const onPc = pc.open()
    await lab.pass(2_000)
    onPc.write('Petak', 'Prvo', 'Krivo')
    await lab.pass(3_000)
    onPhone.desk.wake()
    await lab.pass(1_000)
    // The phone sleeps.
    phone.isOffline = true
    onPc.add('Drugo', 'Treće')
    onPc.work.remove(onPc.work.listed()[1]?.id ?? '')
    onPc.desk.saveNow()
    await lab.pass(3_000)
    onPc.work.removeCollection()
    await lab.pass(3_000)
    phone.isOffline = false
    onPhone.desk.wake()
    await lab.pass(1_000)
    expect(onPhone.work.all()).toEqual([])
    onPhone.work.bring(onPhone.desk.vault().bin()[0]?.id ?? '')
    await lab.pass(3_000)
    for (const tab of [onPc, onPhone]) {
      tab.desk.wake()
      await lab.pass(5_000)
    }
    const whole = ['Prvo', 'Drugo', 'Treće']
    for (const tab of [onPc, onPhone]) {
      expect(tab.rows().map(({ texts }) => texts)).toEqual([whole])
    }
    expect((await lab.texts(token)).Petak).toEqual(whole)
    onPhone.kill()
  })

  it('change the notes at once: both texts are there until somebody chooses', async () => {
    const phone = new Browser(lab, token)
    const onPhone = phone.open()
    await lab.pass(2_000)
    onPhone.write('Petak', 'Prvo')
    await lab.pass(2_000)
    const onPc = pc.open()
    await lab.pass(3_000)
    phone.isOffline = true
    onPhone.work.setField('description', 'Mobitel: u osam')
    await lab.pass(3_000)
    onPc.work.setField('description', 'Računalo: rezervirati stol')
    await lab.pass(3_000)
    phone.isOffline = false
    onPhone.desk.wake()
    await lab.pass(3_000)
    const choices = (tab: Tab): string[] =>
      undecided(tab.work.open() as Kept).map(({ text }) => text)
    expect(onPhone.work.open()?.doc.description).toBe('Mobitel: u osam')
    expect(choices(onPhone)).toEqual(['Računalo: rezervirati stol'])
    onPhone.kill()
    const again = phone.open()
    await lab.pass(3_000)
    expect(choices(again)).toEqual(['Računalo: rezervirati stol'])
    // Whoever throws it away: with the collection, the choice comes back.
    for (const tab of [again, onPc]) {
      tab.go('Petak')
      tab.work.removeCollection()
      await lab.pass(3_000)
      again.desk.wake()
      await lab.pass(3_000)
      expect(again.work.all()).toEqual([])
      again.work.bring(again.desk.vault().bin()[0]?.id ?? '')
      await lab.pass(3_000)
      expect(choices(again)).toEqual(['Računalo: rezervirati stol'])
      onPc.desk.wake()
      await lab.pass(3_000)
    }
    again.kill()
  })
})

describe('an account with an older version', () => {
  it('gets the newer one, and no storm of requests', async () => {
    const tab = pc.open()
    await lab.pass(2_000)
    tab.write('Petak', 'Prvo')
    await lab.pass(3_000)
    // As after a backup that was played back.
    lab.sqlite.exec(
      `UPDATE partyCollections SET updatedAt = '2026-12-31T10:00:00.000Z'`,
    )
    pc.calls = []
    tab.work.type('prompt', 'Drugo')
    await lab.pass(12_500)
    expect((await lab.texts(token)).Petak).toEqual(['Prvo', 'Drugo'])
    expect(pc.calls.length).toBeLessThan(6)
  })
})

describe('a collection whose id somebody else has', () => {
  it('becomes one other collection, however many tabs are open', async () => {
    pc.token = ''
    const tabs = [pc.open(), pc.open(), pc.open()]
    await lab.pass(2_000)
    tabs[0]?.write('Kviz', 'Napisano prije prijave')
    await lab.pass(2_000)
    const id = tabs[0]?.work.all()[0]?.id ?? ''
    const stranger = await lab.signUp('stranger')
    const other = new Browser(lab, stranger)
    other.shelf = { ...pc.shelf }
    const theirs = other.open()
    await lab.pass(5_000)
    expect((await lab.rows(stranger)).map((row) => row.id)).toEqual([id])
    theirs.kill()

    pc.token = token
    for (const tab of tabs) tab.desk.wake()
    await lab.pass(60_000)
    const rows = await lab.rows(token)
    expect(rows.map((row) => row.texts)).toEqual([['Napisano prije prijave']])
    expect(rows[0]?.id).not.toBe(id)
    for (const tab of tabs) expect(tab.texts()).toEqual(rows[0]?.texts)
    expect(pc.calls.filter((c) => c.startsWith('POST')).length).toBeLessThan(9)
  })
})
