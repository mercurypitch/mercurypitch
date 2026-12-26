// ============================================================
// Test helper: a finger that lands on a surface and stays
// ============================================================

/**
 * True where iOS is kept from it. A cancelled touchstart is what stops iOS
 * from selecting the nearest word and opening its menu.
 */
export function ownsHeldFinger(element: Element): boolean {
  const pointer = new MouseEvent('pointerdown', {
    bubbles: true,
    cancelable: true,
    button: 0,
  })
  Object.defineProperty(pointer, 'pointerId', { value: 7 })
  Object.defineProperty(pointer, 'pointerType', { value: 'touch' })
  element.dispatchEvent(pointer)
  const touch = new Event('touchstart', { bubbles: true, cancelable: true })
  Object.defineProperty(touch, 'touches', { value: [{}] })
  element.dispatchEvent(touch)
  return touch.defaultPrevented
}
