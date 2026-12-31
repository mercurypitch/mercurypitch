// ============================================================
// TV stage post-render fit — steps compact tiers until max-length text fits
// ============================================================

const STAGE_FIT_CLASSES = [
  'is-fit-1',
  'is-fit-2',
  'is-fit-3',
  'is-fit-4',
  'is-fit-5',
]

function flexBoxOverflows(box: HTMLElement | null): boolean {
  if (box === null) return false
  if (box.scrollHeight > box.clientHeight + 2) return true
  const boxRect = box.getBoundingClientRect()
  const children = box.children
  for (let i = 0; i < children.length; i += 1) {
    const child = children[i]
    if (!(child instanceof HTMLElement)) continue
    const r = child.getBoundingClientRect()
    if (r.top < boxRect.top - 2 || r.bottom > boxRect.bottom + 2) return true
  }
  return false
}

function stageHasOverflow(view: HTMLElement): boolean {
  if (flexBoxOverflows(view)) return true
  if (flexBoxOverflows(view.querySelector<HTMLElement>('.quiz-stage-main'))) {
    return true
  }
  if (flexBoxOverflows(view.querySelector<HTMLElement>('.quiz-body-wrap'))) {
    return true
  }
  return false
}

/** Measures the live TV game stage after render and applies the first fit tier that clears overflow. */
export function fitTvGameStage(): void {
  const view = document.getElementById('view-game')
  if (view === null || view.hidden) return
  for (let i = 0; i < STAGE_FIT_CLASSES.length; i += 1) {
    const cls = STAGE_FIT_CLASSES[i]
    if (cls !== undefined) view.classList.remove(cls)
  }
  if (!stageHasOverflow(view)) return
  for (let i = 0; i < STAGE_FIT_CLASSES.length; i += 1) {
    const cls = STAGE_FIT_CLASSES[i]
    if (cls === undefined) continue
    if (i > 0) {
      const prev = STAGE_FIT_CLASSES[i - 1]
      if (prev !== undefined) view.classList.remove(prev)
    }
    view.classList.add(cls)
    if (!stageHasOverflow(view)) return
  }
}

/** Re-runs stage fit on viewport resize while the game stage is active. */
export function bindTvStageFitResize(isActive: () => boolean): void {
  window.addEventListener('resize', () => {
    if (isActive()) fitTvGameStage()
  })
}
