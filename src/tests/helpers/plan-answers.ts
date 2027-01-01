// ============================================================
// The plan, answered or not, for a test of a screen around it
// ============================================================

import { PLAN_OPENED_KEY, PLAN_RECORD_KEY } from '@/features/plan/plan-keys'
import { savePlanAnswers } from '@/features/plan/plan-store'
import { applyPersistedValue } from '@/lib/storage'

/** The plan's record lives in signals that clearing the storage leaves. */
export function forgetThePlan(): void {
  applyPersistedValue(PLAN_RECORD_KEY, 'null', { persist: false })
  applyPersistedValue(PLAN_OPENED_KEY, '[]', { persist: false })
}

/** Somebody here for singing has answered, and so there is a plan. */
export function answerThePlan(): void {
  savePlanAnswers(
    { q1: 'singing', q2: null, q3: [], q4: [] },
    { q3other: '', q4app: '' },
  )
}
