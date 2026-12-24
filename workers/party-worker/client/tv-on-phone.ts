// ============================================================
// Party TV page on a phone — says where it belongs, before it starts a party
// ============================================================
//
// A phone is no stage: the type is sized for a sofa, and a phone's browser
// stops the page once another tab is in front.

import { byId, isPhone, setText } from './common'

let isStage = false

/** Before this page starts a party. On a phone, once somebody wants it there. */
export function stageIsHere(): Promise<void> {
  if (isStage || !isPhone()) return Promise.resolve()
  setText('phone-card-address', `${window.location.host}/tv`)
  byId('phone-card').hidden = false
  // OK is a key of the TV page. Here it presses the button it stands on.
  byId('phone-card').addEventListener('keydown', (event) =>
    event.stopPropagation(),
  )
  return new Promise((resolve) => {
    byId('phone-card-go').addEventListener('click', () => {
      isStage = true
      byId('phone-card').hidden = true
      resolve()
    })
  })
}
