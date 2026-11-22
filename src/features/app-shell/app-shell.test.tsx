import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { fakeSession } from '@/test/fake-auth-client'
import { LAZY_ROUTE } from '@/test/lazy-route'
import { renderRoute } from '@/test/render-route'

describe('Application header', () => {
  beforeAll(() => Promise.all([import('./app-shell'), import('@/features/home/home-page')]), 60000)

  async function renderHeader() {
    fakeSession.signIn()
    renderRoute('/home')
    return screen.findByRole('banner', { name: 'Application header' }, LAZY_ROUTE)
  }

  it('retains the current page label and accessible account control', async () => {
    const header = await renderHeader()
    expect(within(header).getByText('Home')).toBeInTheDocument()
    expect(within(header).getByRole('button', { name: /account menu/i })).toBeInTheDocument()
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
})
