// ============================================================
// AdminContentStudio Cloudflare Access zero-key bootstrap tests
// ============================================================

import { fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AdminContentStudio } from '@/features/admin/AdminContentStudio'
import { ADMIN_ACCESS_SENTINEL } from '@/lib/admin-api'

const setAdminKeyMock = vi.fn()
let storedKeyValue = ''

vi.mock('@/features/challenges/weekly-service', () => ({
  getAdminKey: () => storedKeyValue,
  setAdminKey: (key: string) => {
    storedKeyValue = key
    setAdminKeyMock(key)
  },
  listAllWeekly: vi.fn().mockResolvedValue([]),
}))

vi.mock('@/features/admin/AdminExercisesPage', () => ({
  AdminExercisesPage: (p: { adminKey: string }) => (
    <div data-testid="stub-exercises">{p.adminKey}</div>
  ),
}))
vi.mock('@/features/admin/AdminAscentPage', () => ({
  AdminAscentPage: () => <div data-testid="stub-ascent" />,
}))
vi.mock('@/features/admin/AdminAchievementsPage', () => ({
  AdminAchievementsPage: () => <div data-testid="stub-achievements" />,
}))
vi.mock('@/features/admin/AdminDemoSongPage', () => ({
  AdminDemoSongPage: () => <div data-testid="stub-demo" />,
}))
vi.mock('@/features/admin/AdminPremiumPerksPage', () => ({
  AdminPremiumPerksPage: () => <div data-testid="stub-perks" />,
}))
vi.mock('@/features/admin/AdminLessonsPage', () => ({
  AdminLessonsPage: () => <div data-testid="stub-lessons" />,
}))
vi.mock('@/features/admin/AdminFeaturesPage', () => ({
  AdminFeaturesPage: () => <div data-testid="stub-features" />,
}))
vi.mock('@/features/zen/guided-content-store', () => ({
  refreshGuidedContent: vi.fn(),
}))

afterEach(() => {
  storedKeyValue = ''
  setAdminKeyMock.mockReset()
  vi.restoreAllMocks()
})

describe('AdminContentStudio Cloudflare Access auth flow', () => {
  it('auto-unlocks with zero key when /api/admin-proxy/admin/session succeeds and clears any stale localStorage key', async () => {
    storedKeyValue = 'stale-static-key'
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      Response.json({
        authorized: true,
        mode: 'access',
        identity: { subject: 'owner@mercurypitch.com', kind: 'user' },
        accessConfigured: true,
        accessStrict: true,
      }),
    )

    render(() => (
      <AdminContentStudio
        section="exercises"
        onNavigate={() => {}}
        onClose={() => true}
      />
    ))

    const stub = await screen.findByTestId('stub-exercises')
    expect(stub.textContent).toBe(ADMIN_ACCESS_SENTINEL)
    expect(setAdminKeyMock).toHaveBeenCalledWith('')
    fireEvent.click(
      screen.getByRole('button', { name: 'Account: owner@mercurypitch.com' }),
    )
    expect(
      screen.getByRole('button', { name: 'Sign out of Access' }),
    ).toBeTruthy()
  })

  it('shows Cloudflare Access login prompt and hides static key input when ACCESS_STRICT=1 rejects unauthenticated access', async () => {
    storedKeyValue = 'stale-static-key'
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      Response.json(
        { authorized: false, accessConfigured: true, accessStrict: true },
        { status: 403 },
      ),
    )

    render(() => (
      <AdminContentStudio
        section="exercises"
        onNavigate={() => {}}
        onClose={() => true}
      />
    ))

    expect(
      await screen.findByRole('button', {
        name: 'Continue with Cloudflare Access',
      }),
    ).toBeTruthy()
    expect(screen.queryByLabelText('Admin key')).toBeNull()
    expect(setAdminKeyMock).toHaveBeenCalledWith('')
  })
})
