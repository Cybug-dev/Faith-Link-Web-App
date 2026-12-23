import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { ComingSoonContext } from '@/components/coming-soon/coming-soon-context'
import { FocusBanner } from './focus-banner'
import type { FeaturedContent } from './focus-banner-types'
import { SAMPLE_ACTIVITY_SUMMARY, SAMPLE_FEATURED } from './home-sample-data'

describe('FocusBanner', () => {
  function renderBanner(featured: FeaturedContent | null = SAMPLE_FEATURED) {
    const showComingSoon = vi.fn<(feature: string) => void>()
    const result = render(
      <MemoryRouter>
        <ComingSoonContext value={showComingSoon}>
          <FocusBanner featured={featured} summary={SAMPLE_ACTIVITY_SUMMARY} />
        </ComingSoonContext>
      </MemoryRouter>,
    )
    return { ...result, showComingSoon }
  }

  it('keeps the lesson destination and existing activity values', () => {
    renderBanner()
    expect(screen.getByRole('link', { name: 'Continue Learning' })).toHaveAttribute('href', '/lessons')
    const summary = within(screen.getByRole('region', { name: 'Welcome back!' }))
    expect(summary.getByText('4')).toBeInTheDocument()
    expect(summary.getByText('1,280')).toBeInTheDocument()
    expect(summary.getByText('Level 14')).toBeInTheDocument()
  })

  it('renders an event from the same model and opens the shared coming-soon action', async () => {
    const user = userEvent.setup()
    const { showComingSoon } = renderBanner({
      id: 'event', title: 'Youth Fellowship',
      status: { label: 'Live now', tone: 'green' },
      detail: '7:00 PM - 8:30 PM · Church hall',
      action: { type: 'coming-soon', label: 'View event', feature: 'Youth Fellowship' },
    })
    expect(screen.getByRole('heading', { name: 'Youth Fellowship' })).toBeInTheDocument()
    expect(screen.getByText('Live now')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Continue Learning' })).not.toBeInTheDocument()
    await user.tab()
    await user.tab()
    expect(screen.getByRole('button', { name: 'View event' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(showComingSoon).toHaveBeenCalledWith('Youth Fellowship')
  })

  it('keeps content and its action available if the image fails', () => {
    const { container } = renderBanner()
    const image = container.querySelector('article img')
    expect(image).not.toBeNull()
    fireEvent.error(image!)
    expect(container.querySelector('article img')).toBeNull()
    expect(container.querySelector('section img')).not.toBeNull()
    expect(screen.getByRole('heading', { name: 'The Burning Ones' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Continue Learning' })).toBeInTheDocument()
  })

  it('supports missing featured content and empty activity without fabricated totals', () => {
    render(<FocusBanner featured={null} summary={{ title: 'Your activity', metrics: [] }} />)
    expect(screen.getByRole('heading', { name: 'Nothing featured yet' })).toBeInTheDocument()
    expect(screen.getByText('Your activity will appear as you learn and take part.')).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('preserves long supplied text and optional content without requiring an image or action', () => {
    const title = 'A church-wide evening of learning, fellowship and shared reflection together'
    renderBanner({ id: 'notice', title, detail: 'More information will follow.' })
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
