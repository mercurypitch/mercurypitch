import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { PartyGamePack } from '@/lib/party-game-packs'
import { AdminGamesPage } from './AdminGamesPage'

const INITIAL_PACK: PartyGamePack = {
  id: 'pack-1',
  slug: 'zagreb-trivia',
  gameId: 'quiz',
  locale: 'hr',
  title: 'Zagreb Trivia',
  description: 'Kratki paket za test',
  schemaVersion: 1,
  status: 'draft',
  revision: 1,
  items: [
    {
      id: 'q1',
      kind: 'type',
      prompt: 'Glavni grad Hrvatske?',
      answerText: 'Zagreb',
      hint: 'Z',
    },
  ],
  publishedAt: null,
  createdAt: '2026-12-30T10:00:00.000Z',
  updatedAt: '2026-12-30T10:00:00.000Z',
  updatedBy: null,
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('AdminGamesPage', () => {
  it('loads packs, adds a quiz entry, saves changes, and publishes live', async () => {
    const store: PartyGamePack[] = [structuredClone(INITIAL_PACK)]
    const fetchMock = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === 'string' ? input : input.toString()
        const method = init?.method ?? 'GET'
        if (url.endsWith('/api/admin/game-packs') && method === 'GET') {
          return new Response(JSON.stringify({ packs: store }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        }
        if (url.endsWith('/api/admin/game-packs/pack-1') && method === 'PUT') {
          const body = JSON.parse(String(init?.body ?? '{}')) as Record<
            string,
            unknown
          >
          store[0] = {
            ...store[0]!,
            title: String(body.title),
            slug: String(body.slug),
            items: body.items as PartyGamePack['items'],
            revision: store[0]!.revision + 1,
          }
          return new Response(JSON.stringify({ pack: store[0] }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        }
        if (
          url.endsWith('/api/admin/game-packs/pack-1/publish') &&
          method === 'POST'
        ) {
          store[0] = {
            ...store[0]!,
            status: 'published',
            revision: store[0]!.revision + 1,
            publishedAt: '2026-12-30T12:00:00.000Z',
          }
          return new Response(JSON.stringify({ pack: store[0] }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        }
        return new Response(JSON.stringify({ error: 'Not found' }), {
          status: 404,
        })
      },
    )
    vi.stubGlobal('fetch', fetchMock)

    const dirtyStates: boolean[] = []
    render(() => (
      <AdminGamesPage
        adminKey="test-admin-key"
        onDirtyChange={(d) => dirtyStates.push(d)}
      />
    ))

    await screen.findByDisplayValue('Zagreb Trivia')
    expect(screen.getByText('Entries (1 / 100)')).toBeInTheDocument()

    // Add a new Type question via composer
    await fireEvent.click(screen.getByRole('radio', { name: 'Type answer' }))
    await fireEvent.input(screen.getByLabelText('Question'), {
      target: { value: 'Najveći otok u Hrvatskoj?' },
    })
    await fireEvent.input(
      screen.getByLabelText('Accepted answers (comma-separated)'),
      { target: { value: 'Cres, Krk' } },
    )
    await fireEvent.click(
      screen.getByRole('button', { name: 'Add entry to pack' }),
    )

    expect(screen.getByText('Entries (2 / 100)')).toBeInTheDocument()
    expect(dirtyStates).toContain(true)

    // Publish live -> auto-saves dirty changes first, then calls /publish
    await fireEvent.click(screen.getByRole('button', { name: 'Publish live' }))

    await screen.findByRole('button', { name: 'Move to draft' })
    expect(store[0]!.status).toBe('published')
    expect(store[0]!.items).toHaveLength(2)
  })

  it('preserves composer text on metadata edits, guards Refresh, and unpublishes dirty published packs without saving live first', async () => {
    const publishedPack: PartyGamePack = {
      ...structuredClone(INITIAL_PACK),
      status: 'published',
      revision: 3,
      publishedAt: '2026-12-30T11:00:00.000Z',
    }
    const store: PartyGamePack[] = [structuredClone(publishedPack)]
    const calls: string[] = []
    const fetchMock = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === 'string' ? input : input.toString()
        const method = init?.method ?? 'GET'
        calls.push(`${method} ${url}`)
        if (url.endsWith('/api/admin/game-packs') && method === 'GET') {
          return new Response(JSON.stringify({ packs: store }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        }
        if (
          url.endsWith('/api/admin/game-packs/pack-1/unpublish') &&
          method === 'POST'
        ) {
          store[0] = {
            ...store[0]!,
            status: 'draft',
            revision: store[0]!.revision + 1,
          }
          return new Response(JSON.stringify({ pack: store[0] }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        }
        return new Response(JSON.stringify({ error: 'Unexpected' }), {
          status: 500,
        })
      },
    )
    vi.stubGlobal('fetch', fetchMock)

    const dirtyStates: boolean[] = []
    render(() => (
      <AdminGamesPage
        adminKey="test-admin-key"
        onDirtyChange={(d) => dirtyStates.push(d)}
      />
    ))

    await screen.findByDisplayValue('Zagreb Trivia')

    // Type into composer -> marks page dirty
    const questionBox = screen.getByLabelText('Question') as HTMLTextAreaElement
    await fireEvent.input(questionBox, {
      target: { value: 'Koliko otoka ima Hrvatska?' },
    })
    expect(dirtyStates[dirtyStates.length - 1]).toBe(true)

    // Edit pack title -> MUST NOT wipe the question being typed in the composer!
    const titleInput = screen.getByLabelText('Pack title') as HTMLInputElement
    await fireEvent.input(titleInput, {
      target: { value: 'Zagreb Trivia Unsaved Edit' },
    })
    expect(questionBox.value).toBe('Koliko otoka ima Hrvatska?')

    // Refresh packs on a dirty draft opens confirmation dialog instead of wiping edits
    await fireEvent.click(screen.getByRole('button', { name: 'Refresh packs' }))
    expect(
      screen.getByText('Discard unsaved pack changes?'),
    ).toBeInTheDocument()
    await fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(titleInput.value).toBe('Zagreb Trivia Unsaved Edit')

    // Move to draft on a dirty published pack must NOT PUT unsaved edits live first,
    // and must keep local title edit intact after unpublishing!
    await fireEvent.click(screen.getByRole('button', { name: 'Move to draft' }))
    await screen.findByRole('button', { name: 'Publish live' })
    expect(calls.some((c) => c.startsWith('PUT '))).toBe(false)
    expect(calls.some((c) => c.includes('/unpublish'))).toBe(true)
    expect(titleInput.value).toBe('Zagreb Trivia Unsaved Edit')
    expect(questionBox.value).toBe('Koliko otoka ima Hrvatska?')
  })

  it('keeps unsaved edits in composer while saving, reordering, or removing another entry, and keeps dirty flag if Refresh fails', async () => {
    const multiPack: PartyGamePack = {
      ...structuredClone(INITIAL_PACK),
      items: [
        {
          id: 'q1',
          kind: 'type',
          prompt: 'First question?',
          answerText: 'One',
          hint: '',
        },
        {
          id: 'q2',
          kind: 'type',
          prompt: 'Second question?',
          answerText: 'Two',
          hint: '',
        },
      ],
    }
    const store: PartyGamePack[] = [structuredClone(multiPack)]
    let getCount = 0
    const fetchMock = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === 'string' ? input : input.toString()
        const method = init?.method ?? 'GET'
        if (url.endsWith('/api/admin/game-packs') && method === 'GET') {
          getCount += 1
          if (getCount === 1) {
            return new Response(JSON.stringify({ packs: store }), {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            })
          }
          return new Response(JSON.stringify({ error: 'Offline' }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' },
          })
        }
        if (url.endsWith('/api/admin/game-packs/pack-1') && method === 'PUT') {
          const body = JSON.parse(String(init?.body ?? '{}')) as Record<
            string,
            unknown
          >
          store[0] = {
            ...store[0]!,
            title: String(body.title),
            items: body.items as PartyGamePack['items'],
            revision: store[0]!.revision + 1,
          }
          return new Response(JSON.stringify({ pack: store[0] }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        }
        return new Response(JSON.stringify({ error: 'Unexpected' }), {
          status: 500,
        })
      },
    )
    vi.stubGlobal('fetch', fetchMock)

    const dirtyStates: boolean[] = []
    render(() => (
      <AdminGamesPage
        adminKey="test-admin-key"
        onDirtyChange={(d) => dirtyStates.push(d)}
      />
    ))

    await screen.findByDisplayValue('Zagreb Trivia')

    // Click Edit on entry #2 (q2) and type unsaved edits into composer
    const editButtons = screen.getAllByRole('button', { name: 'Edit' })
    await fireEvent.click(editButtons[1]!)
    const questionBox = screen.getByLabelText('Question') as HTMLTextAreaElement
    expect(questionBox.value).toBe('Second question?')
    await fireEvent.input(questionBox, {
      target: { value: 'Edited second question in progress' },
    })

    // 1. Reorder entry #2 up -> composer text MUST survive!
    const upButtons = screen.getAllByRole('button', { name: 'Move entry up' })
    await fireEvent.click(upButtons[1]!)
    expect(questionBox.value).toBe('Edited second question in progress')

    // 2. Save pack while editing entry -> composer text MUST survive!
    await fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    await screen.findByText(/Saved "Zagreb Trivia"/)
    expect(questionBox.value).toBe('Edited second question in progress')

    // 3. Remove the other entry (now at index 1) -> composer text MUST survive!
    const removeButtons = screen.getAllByRole('button', { name: 'Remove' })
    await fireEvent.click(removeButtons[1]!)
    expect(questionBox.value).toBe('Edited second question in progress')

    // 4. Confirm Refresh while dirty, but server returns 503 -> edits stay dirty!
    await fireEvent.click(screen.getByRole('button', { name: 'Refresh packs' }))
    await fireEvent.click(
      screen.getByRole('button', { name: 'Discard changes' }),
    )
    await screen.findByText('Offline')
    expect(dirtyStates[dirtyStates.length - 1]).toBe(true)
    expect(questionBox.value).toBe('Edited second question in progress')
  })

  it('does not mark pack dirty when re-clicking active locale and supports radiogroup arrow keys', async () => {
    const store: PartyGamePack[] = [structuredClone(INITIAL_PACK)]
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        return new Response(JSON.stringify({ packs: store }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }),
    )

    const dirtyStates: boolean[] = []
    render(() => (
      <AdminGamesPage
        adminKey="test-admin-key"
        onDirtyChange={(d) => dirtyStates.push(d)}
      />
    ))
    await screen.findByDisplayValue('Zagreb Trivia')
    expect(screen.getByRole('button', { name: 'Saved' })).toBeInTheDocument()

    // Re-clicking active HR locale must NOT dirty the pack
    const hrRadio = screen.getByRole('radio', { name: 'HR' })
    await fireEvent.click(hrRadio)
    expect(screen.getByRole('button', { name: 'Saved' })).toBeInTheDocument()
    expect(dirtyStates[dirtyStates.length - 1]).toBe(false)

    // Modified arrow keys (e.g. Alt+Left browser Back) must pass through untouched
    hrRadio.focus()
    const altLeft = new KeyboardEvent('keydown', {
      key: 'ArrowLeft',
      altKey: true,
      bubbles: true,
      cancelable: true,
    })
    hrRadio.dispatchEvent(altLeft)
    expect(altLeft.defaultPrevented).toBe(false)
    expect(hrRadio).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('button', { name: 'Saved' })).toBeInTheDocument()

    // ArrowRight switches locale to EN, moves focus, and marks dirty
    hrRadio.focus()
    await fireEvent.keyDown(hrRadio, { key: 'ArrowRight' })
    const enRadio = screen.getByRole('radio', { name: 'EN' })
    expect(enRadio).toHaveAttribute('aria-checked', 'true')
    expect(document.activeElement).toBe(enRadio)
    expect(
      screen.getByRole('button', { name: 'Save changes' }),
    ).toBeInTheDocument()

    // ArrowRight on Question format moves from Multiple choice to Type answer
    const choiceRadio = screen.getByRole('radio', { name: 'Multiple choice' })
    choiceRadio.focus()
    await fireEvent.keyDown(choiceRadio, { key: 'ArrowRight' })
    const typeRadio = screen.getByRole('radio', { name: 'Type answer' })
    expect(typeRadio).toHaveAttribute('aria-checked', 'true')
    expect(document.activeElement).toBe(typeRadio)
  })

  it('clears stale Saved banner on invalid pack title, binds aria-invalid/describedby, and focuses failing field', async () => {
    const store: PartyGamePack[] = [structuredClone(INITIAL_PACK)]
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === 'string' ? input : input.toString()
        const method = init?.method ?? 'GET'
        if (url.endsWith('/api/admin/game-packs') && method === 'GET') {
          return new Response(JSON.stringify({ packs: store }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        }
        if (url.endsWith('/api/admin/game-packs/pack-1') && method === 'PUT') {
          const body = JSON.parse(String(init?.body ?? '{}')) as Record<
            string,
            unknown
          >
          store[0] = {
            ...store[0]!,
            title: String(body.title),
            revision: store[0]!.revision + 1,
          }
          return new Response(JSON.stringify({ pack: store[0] }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        }
        return new Response(JSON.stringify({ error: 'Not found' }), {
          status: 404,
        })
      }),
    )

    render(() => <AdminGamesPage adminKey="test-admin-key" />)
    const titleInput = (await screen.findByDisplayValue(
      'Zagreb Trivia',
    )) as HTMLInputElement

    // Save once to display the green "Saved" banner
    await fireEvent.input(titleInput, { target: { value: 'Zagreb Trivia 2' } })
    await fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    await screen.findByText(/Saved "Zagreb Trivia 2"/)

    // Short title clears the stale green banner, sets aria attributes, focuses title,
    // and respects prefers-reduced-motion when scrolling into view
    const scrollIntoViewMock = vi.fn()
    titleInput.scrollIntoView = scrollIntoViewMock
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true }) as unknown as MediaQueryList),
    )

    await fireEvent.input(titleInput, { target: { value: 'A' } })
    await fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(
      screen.queryByText(/Saved "Zagreb Trivia 2"/),
    ).not.toBeInTheDocument()
    const errEl = screen.getByText('Pack title must be at least 2 characters.')
    expect(errEl).toBeInTheDocument()
    expect(titleInput).toHaveAttribute('aria-invalid', 'true')
    expect(titleInput).toHaveAttribute(
      'aria-describedby',
      'admin-pack-title-err',
    )
    await Promise.resolve()
    expect(document.activeElement).toBe(titleInput)
    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      block: 'nearest',
      behavior: 'auto',
    })
  })

  it('supports optional LineForm drawers and estimate range validation with field error binding', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        return new Response(JSON.stringify({ packs: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }),
    )

    render(() => <AdminGamesPage adminKey="test-admin-key" />)
    await screen.findByText(/No packs yet/)
    await fireEvent.click(screen.getByRole('button', { name: '+ Quiz' }))

    // Collapsible notes chip and separate hint/explanation drawers
    await fireEvent.click(screen.getByRole('button', { name: '+ Add notes' }))
    expect(screen.getByLabelText('Description')).toBeInTheDocument()
    await fireEvent.click(screen.getByRole('button', { name: '+ Add hint' }))
    expect(screen.getByLabelText('Hint')).toBeInTheDocument()
    await fireEvent.click(
      screen.getByRole('button', { name: '+ Add explanation' }),
    )
    expect(screen.getByLabelText('Explanation')).toBeInTheDocument()

    // Estimate range validation binds aria-invalid/describedby and focuses Max
    await fireEvent.click(screen.getByRole('radio', { name: 'Estimate' }))
    await fireEvent.input(screen.getByLabelText('Question'), {
      target: { value: 'Year Croatia joined the EU?' },
    })
    await fireEvent.input(screen.getByLabelText('Target number'), {
      target: { value: '2013' },
    })
    const maxInput = screen.getByLabelText('Max') as HTMLInputElement
    await fireEvent.input(maxInput, { target: { value: '2000' } })
    await fireEvent.click(
      screen.getByRole('button', { name: 'Add entry to pack' }),
    )
    expect(
      screen.getByText('Max cannot be lower than the target number.'),
    ).toBeInTheDocument()
    expect(maxInput).toHaveAttribute('aria-invalid', 'true')
    expect(maxInput).toHaveAttribute(
      'aria-describedby',
      'admin-pack-estimate-range-err',
    )
    await Promise.resolve()
    expect(document.activeElement).toBe(maxInput)

    // Fix Max and commit Estimate entry
    await fireEvent.input(maxInput, { target: { value: '2025' } })
    await fireEvent.click(
      screen.getByRole('button', { name: 'Add entry to pack' }),
    )
    expect(screen.getByText('Entries (1 / 100)')).toBeInTheDocument()
  })

  it('creates and edits debate entries with multi-line hints', async () => {
    const debatePack: PartyGamePack = {
      ...structuredClone(INITIAL_PACK),
      id: 'pack-debate-1',
      slug: 'debate-night',
      gameId: 'debate',
      title: 'Debate Night',
      description: '',
      items: [
        {
          id: 'd1',
          statement: 'Pineapple belongs on pizza.',
          stanceA: 'Pro pineapple',
          stanceB: 'Ban it',
          hintsA: ['Sweet and savory', 'Classic Hawaiian', 'Chef approved'],
          hintsB: ['Ruins the crust', 'Traditionalists agree', 'Soggy slices'],
        },
      ],
    }
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        return new Response(JSON.stringify({ packs: [debatePack] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }),
    )

    render(() => <AdminGamesPage adminKey="test-admin-key" />)
    await screen.findByDisplayValue('Debate Night')

    // Edit existing debate entry: hints drawer opens automatically with all 3 lines
    await fireEvent.click(screen.getByRole('button', { name: 'Edit' }))
    const stmtInput = screen.getByLabelText(
      'Debate statement',
    ) as HTMLTextAreaElement
    const hintsAInput = screen.getByLabelText(
      'Hints A (one per line)',
    ) as HTMLTextAreaElement
    expect(stmtInput.value).toBe('Pineapple belongs on pizza.')
    expect(hintsAInput.value).toBe(
      'Sweet and savory\nClassic Hawaiian\nChef approved',
    )

    await fireEvent.input(stmtInput, {
      target: { value: 'Pineapple definitely belongs on pizza.' },
    })
    await fireEvent.click(screen.getByRole('button', { name: 'Update entry' }))
    expect(
      screen.getByText('Pineapple definitely belongs on pizza.'),
    ).toBeInTheDocument()

    // Add a second debate entry via + Add debate hints chip
    await fireEvent.input(screen.getByLabelText('Debate statement'), {
      target: { value: 'Cats make better coworkers than dogs.' },
    })
    await fireEvent.click(
      screen.getByRole('button', { name: '+ Add debate hints' }),
    )
    await fireEvent.input(screen.getByLabelText('Hints A (one per line)'), {
      target: { value: 'Quiet during calls' },
    })
    await fireEvent.click(
      screen.getByRole('button', { name: 'Add entry to pack' }),
    )
    expect(screen.getByText('Entries (2 / 100)')).toBeInTheDocument()
  })
})
