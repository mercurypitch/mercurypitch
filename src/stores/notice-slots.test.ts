import { afterEach, describe, expect, it } from 'vitest'
import type { NoticeLevel } from './notice-slots'
import { noticeSlot, registerNoticeSlot } from './notice-slots'

const releases: Array<() => void> = []
const open = (level: NoticeLevel): { at: HTMLElement; close: () => void } => {
  const at = document.createElement('div')
  const close = registerNoticeSlot(at, level)
  releases.push(close)
  return { at, close }
}

afterEach(() => {
  for (const release of releases.splice(0)) release()
})

describe('whose slot a message goes into', () => {
  it('nobody has one until a screen offers it', () => {
    expect(noticeSlot()).toBeNull()
  })

  it('the one on top has it, whichever came last', () => {
    const sheet = open('sheet')
    open('tab')
    open('pushed')
    expect(noticeSlot()?.element).toBe(sheet.at)
  })

  it('of two in one layer, the later one has it', () => {
    open('sheet')
    const second = open('sheet')
    expect(noticeSlot()?.element).toBe(second.at)
  })

  it('the one under it has it again once the top one goes', () => {
    const tab = open('tab')
    const room = open('over-tab')
    const page = open('pushed')
    page.close()
    expect(noticeSlot()?.element).toBe(room.at)
    room.close()
    expect(noticeSlot()).toEqual({ element: tab.at, level: 'tab' })
  })
})
