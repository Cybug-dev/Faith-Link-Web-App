import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { fakeSession } from '@/test/fake-auth-client'
import { LAZY_ROUTE } from '@/test/lazy-route'
import { renderRoute } from '@/test/render-route'

describe('Application header', () => {
  beforeAll(() => Promise.all([import('./app-shell'), import('@/features/home/home-page')]), 60000)
  beforeEach(() => vi.stubGlobal('scrollY', 0))
  afterEach(() => vi.unstubAllGlobals())

  async function renderHeader(entry = '/home') {
    fakeSession.signIn()
    renderRoute(entry)
    return screen.findByRole('banner', { name: 'Application header' }, LAZY_ROUTE)
  }

  it('retains the current page label and accessible account control', async () => {
    const header = await renderHeader()
    expect(within(header).getByText('Home')).toBeInTheDocument()
    expect(within(header).getByRole('button', { name: /account menu/i })).toBeInTheDocument()
    expect(header.parentElement).toHaveAttribute('data-home', 'true')
  })

  it('does not apply the Home background to other app pages', async () => {
    const header = await renderHeader('/lessons')
    expect(header.parentElement).toHaveAttribute('data-home', 'false')
  })

  it('updates the header surface state when scrolling away from and back to the top', async () => {
    const header = await renderHeader()
    expect(header).toHaveAttribute('data-scrolled', 'false')

    vi.stubGlobal('scrollY', 24)
    fireEvent.scroll(window)
    expect(header).toHaveAttribute('data-scrolled', 'true')

    vi.stubGlobal('scrollY', 0)
    fireEvent.scroll(window)
    expect(header).toHaveAttribute('data-scrolled', 'false')
  })

  it('recognizes an already restored scroll position when the shell mounts', async () => {
    vi.stubGlobal('scrollY', 24)
    const header = await renderHeader()
    expect(header).toHaveAttribute('data-scrolled', 'true')
  })

  it.each([
    { name: /notifications/i, title: 'Notifications is coming soon' },
    { name: /account menu/i, title: 'Account menu is coming soon' },
    { name: /new invite/i, title: 'Invites is coming soon' },
  ])('preserves the $title action', async ({ name, title }) => {
    const header = await renderHeader()
    await userEvent.click(within(header).getByRole('button', { name }))
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
  })

  it.each(['ctrlKey', 'metaKey'] as const)('focuses search with the %s shortcut', async (modifier) => {
    const header = await renderHeader()
    fireEvent.keyDown(window, { key: 'k', [modifier]: true })
    expect(within(header).getByRole('searchbox', { name: 'Search' })).toHaveFocus()
  })

  it('preserves search submission', async () => {
    const header = await renderHeader()
    await userEvent.type(within(header).getByRole('searchbox', { name: 'Search' }), 'Joseph{Enter}')
    expect(screen.getByRole('heading', { name: 'Search is coming soon' })).toBeInTheDocument()
  })

  it('opens the More sheet and shows tappable Soon destinations', async () => {
    await renderHeader()
    await userEvent.click(screen.getByRole('button', { name: 'More navigation' }))
    expect(screen.getByRole('dialog', { name: 'More navigation' })).toBeInTheDocument()
    expect(screen.getByText('Coming soon')).toBeInTheDocument()
    const dialog = screen.getByRole('dialog', { name: 'More navigation' })
    expect(within(dialog).getByText('Alex Turner')).toBeInTheDocument()
    expect(within(dialog).getByText('Member')).toBeInTheDocument()
    expect(within(dialog).getByRole('heading', { name: 'Coming soon' })).toBeInTheDocument()
    const quizzes = within(dialog).getByRole('button', { name: 'Quizzes' })
    expect(quizzes).toHaveAttribute('aria-disabled', 'true')
    expect(within(dialog).getByRole('button', { name: /Settings.*Soon/ })).toHaveAttribute('aria-disabled', 'true')
    expect(within(dialog).getAllByText('Soon')).toHaveLength(1)
    await userEvent.click(quizzes)
    expect(screen.getByRole('heading', { name: 'Quizzes is coming soon' })).toBeInTheDocument()
  })

  it('closes the More sheet on Escape and browser Back', async () => {
    await renderHeader()
    const more = screen.getByRole('button', { name: 'More navigation' })
    await userEvent.click(more)
    expect(screen.getByRole('dialog', { name: 'More navigation' })).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'More navigation' })).not.toBeInTheDocument())

    await userEvent.click(more)
    fireEvent.popState(window)
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'More navigation' })).not.toBeInTheDocument())
  })
})
