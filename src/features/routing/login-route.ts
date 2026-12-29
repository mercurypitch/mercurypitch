// ============================================================
// Login Route — opens AuthModal on #/login and follows safe return paths
// ============================================================

import { fetchMe, isRegisteredProvider, restoreAuth, } from '@/db/services/auth-service'
import { peekLoginReturn, stashLoginReturn, takeLoginReturn, } from '@/lib/login-return'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { leaveFor } from '@/lib/page-leave'
import { openAuthModal } from '@/stores/ui-store'

async function hasRegisteredAccount(): Promise<boolean> {
  await restoreAuth()
  const me = await fetchMe()
  return me !== null && isRegisteredProvider(me.user.authProvider)
}

/** Handles arrival on #/login[?return=...]: opens the sign-in dialog when signed out. */
export async function handleLoginRoute(returnTo: string | null): Promise<void> {
  if (IS_NATIVE_BUILD) return
  stashLoginReturn(returnTo)
  if (await hasRegisteredAccount()) {
    stashLoginReturn(null)
    return
  }
  openAuthModal('login')
}

/** Redirects back to the stashed same-origin path once sign-in completes (inline or Google redirect). */
export async function maybeFollowLoginReturn(): Promise<void> {
  if (IS_NATIVE_BUILD || peekLoginReturn() === null) return
  if (!(await hasRegisteredAccount())) return
  const dest = takeLoginReturn()
  if (dest !== null) leaveFor(dest)
}
