import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { ComingSoonContext } from '@/components/coming-soon/coming-soon-context'
import { useSidebarState } from '@/features/app-shell/sidebar-context'
import { SidebarStateProvider } from '@/features/app-shell/sidebar-state'
import { FocusBanner } from './focus-banner'
import type { FeaturedContent } from './focus-banner-types'
import { SAMPLE_ACTIVITY_SUMMARY, SAMPLE_FEATURED } from './home-sample-data'

function SidebarToggleButton() {
  const state = useSidebarState()
  return (
    <button type="button" data-open={String(state?.isOpen ?? false)} onClick={() => state?.setIsOpen((prev) => !prev)}>
      Toggle sidebar
    </button>
  )
}

function mockMatchMedia({ desktop, reduced = false }: { desktop: boolean; reduced?: boolean }) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('min-width: 64rem') ? desktop : query.includes('prefers-reduced-motion') ? reduced : false,
    media: query,
    onchange: null,
    addEventListener: vi.fn<() => void>(),
    removeEventListener: vi.fn<() => void>(),
    addListener: vi.fn<() => void>(),
    removeListener: vi.fn<() => void>(),
    dispatchEvent: vi.fn<() => boolean>(() => false),
  }))
}

function mockBannerGeometry(container: HTMLElement) {
  const heroContainer = container.querySelector('.\\@container\\/hero') as HTMLElement
  const banner = screen.getByRole('region', { name: 'Featured content and your activity' })
  const article = banner.querySelector('article') as HTMLElement
  const articleContent = article.querySelector(':scope > div') as HTMLElement
  const card = screen.getByRole('region', { name: 'Welcome back!' })

  const rect = (width: number, height: number, top = 0, left = 0): DOMRect => ({
    x: left,
    y: top,
    width,
    height,
    top,
    left,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  })

  // Mirrors browser CSS width timing: width stays at its pre-transition value until the sidebar finishes moving.
  let containerWidth = 1140
  const currentWidth = () => {
    const forced = Number.parseFloat(heroContainer.style.width)
    return Number.isFinite(forced) ? forced : containerWidth
  }
  const setContainerWidth = (next: number) => {
    containerWidth = next
  }

  // Reflect typical 1280px desktop geometry: collapsed=1140px (wide), expanded=960px (stacked).
  vi.spyOn(heroContainer, 'getBoundingClientRect').mockImplementation(() => {
    const width = currentWidth()
    return rect(width, width >= 992 ? 256 : 428)
  })
  vi.spyOn(banner, 'getBoundingClientRect').mockImplementation(() => {
    const width = currentWidth()
    return rect(width, width >= 992 ? 256 : 428)
  })
  vi.spyOn(articleContent, 'getBoundingClientRect').mockImplementation(() => {
    const width = currentWidth()
    return width >= 992 ? rect(540, 172, 42, 32) : rect(912, 172, 24, 24)
  })
  vi.spyOn(card, 'getBoundingClientRect').mockImplementation(() => {
    const width = currentWidth()
    return width >= 992 ? rect(512, 168, 44, 596) : rect(912, 160, 216, 24)
  })

  return { heroContainer, banner, articleContent, card, setContainerWidth }
}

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

  describe('desktop sidebar motion', () => {
    afterEach(() => {
      vi.useRealTimers()
      vi.unstubAllGlobals()
      vi.restoreAllMocks()
    })

    function renderWithSidebar() {
      const result = render(
        <MemoryRouter>
          <ComingSoonContext value={vi.fn<(feature: string) => void>()}>
            <SidebarStateProvider>
              <SidebarToggleButton />
              <FocusBanner featured={SAMPLE_FEATURED} summary={SAMPLE_ACTIVITY_SUMMARY} />
            </SidebarStateProvider>
          </ComingSoonContext>
        </MemoryRouter>,
      )
      return { ...result, ...mockBannerGeometry(result.container) }
    }

    it('leaves mobile layout and inline styles untouched when the sidebar state changes', async () => {
      const user = userEvent.setup()
      mockMatchMedia({ desktop: false })
      const { banner, articleContent, card } = renderWithSidebar()

      await user.click(screen.getByRole('button', { name: 'Toggle sidebar' }))

      expect(banner).not.toHaveAttribute('data-hero-animating')
      expect(banner.style.height).toBe('')
      expect(articleContent.style.position).toBe('')
      expect(card.style.position).toBe('')
    })

    it('animates the stats card down and wide on desktop open, reverses on rapid toggle, and cleans up styles', async () => {
      mockMatchMedia({ desktop: true, reduced: false })
      const { banner, articleContent, card } = renderWithSidebar()
      const toggle = screen.getByRole('button', { name: 'Toggle sidebar' })

      act(() => {
        fireEvent.click(toggle)
      })
      expect(banner).toHaveAttribute('data-hero-animating', 'true')
      expect(card.style.position).toBe('absolute')
      expect(articleContent.style.position).toBe('absolute')
      expect(banner.style.height).not.toBe('')
      const startCardTop = Number.parseFloat(card.style.top)

      await waitFor(() => {
        expect(Number.parseFloat(card.style.top)).toBeGreaterThan(startCardTop)
      }, { timeout: 1000 })

      // Rapidly reverse mid-flight; animation should stay active without resetting.
      act(() => {
        fireEvent.click(toggle)
      })
      expect(banner).toHaveAttribute('data-hero-animating', 'true')
      expect(card.style.position).toBe('absolute')

      await waitFor(() => {
        expect(banner).not.toHaveAttribute('data-hero-animating')
      }, { timeout: 1500 })
      expect(banner.style.height).toBe('')
      expect(articleContent.style.position).toBe('')
      expect(card.style.position).toBe('')
    })

    it('completes open and close animations cleanly without leaving inline styles', async () => {
      mockMatchMedia({ desktop: true, reduced: false })
      const { banner, articleContent, card, setContainerWidth } = renderWithSidebar()
      const toggle = screen.getByRole('button', { name: 'Toggle sidebar' })

      act(() => {
        fireEvent.click(toggle)
      })
      expect(banner).toHaveAttribute('data-hero-animating', 'true')
      await waitFor(() => {
        expect(banner).not.toHaveAttribute('data-hero-animating')
      }, { timeout: 1500 })
      expect(banner.style.height).toBe('')
      expect(card.style.position).toBe('')

      setContainerWidth(960)
      act(() => {
        fireEvent.click(toggle)
      })
      expect(banner).toHaveAttribute('data-hero-animating', 'true')
      await waitFor(() => {
        expect(banner).not.toHaveAttribute('data-hero-animating')
      }, { timeout: 1500 })
      expect(articleContent.style.position).toBe('')
      expect(card.style.position).toBe('')
    })

    it('uses a short opacity fade instead of sliding under prefers-reduced-motion', async () => {
      mockMatchMedia({ desktop: true, reduced: true })
      const { banner, card } = renderWithSidebar()

      act(() => {
        fireEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
      })

      expect(banner).not.toHaveAttribute('data-hero-animating')
      expect(card.style.position).toBe('')
      expect(card.style.opacity).toBe('0.25')

      await waitFor(() => {
        expect(card.style.opacity).toBe('')
      }, { timeout: 1000 })
    })
  })
})
