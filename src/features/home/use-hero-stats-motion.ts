import { animate, useMotionValue, type AnimationPlaybackControls } from 'motion/react'
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { useSidebarState } from '@/features/app-shell/sidebar-context'

const DESKTOP_MEDIA = '(min-width: 64rem)'
const REDUCED_MOTION_MEDIA = '(prefers-reduced-motion: reduce)'
const HERO_WIDE_REM = 62 // Matches @min-[62rem]/hero in focus-banner.tsx.
const SIDEBAR_EASE = [0.22, 1, 0.36, 1] as const // Matches --motion-ease-sidebar.
const REDUCED_FADE_EASE = [0.4, 0, 0.2, 1] as const
const DOWN_DURATION_S = 0.21
const STRETCH_DURATION_S = 0.21
const REDUCED_FADE_DURATION_S = 0.16
const REDUCED_START_OPACITY = 0.25
const MIN_STEP_DURATION_S = 0.004
const MIN_ARTICLE_WIDTH_PX = 240
const MIN_ARTICLE_RATIO = 0.42

type LayoutSnapshot = {
  bannerWidth: number
  bannerHeight: number
  innerWidth: number
  padX: number
  padY: number
  gapWide: number
  gapStacked: number
  articleTop: number
  articleWidth: number
  articleHeight: number
  cardTop: number
  cardWidth: number
  cardHeight: number
  borderY: number
}

type HeroMetrics = {
  wide: LayoutSnapshot
  stacked: LayoutSnapshot
}

function lerp(from: number, to: number, progress: number): number {
  return from + (to - from) * progress
}

function parseLengthPx(value: string, remPx: number): number {
  const trimmed = value.trim()
  const numeric = Number.parseFloat(trimmed)
  if (!Number.isFinite(numeric)) return 0
  return trimmed.endsWith('rem') ? numeric * remPx : numeric
}

function readLayoutTokens() {
  const styles = getComputedStyle(document.documentElement)
  const remPx = Number.parseFloat(styles.fontSize) || 16
  const sidebarOpen = parseLengthPx(styles.getPropertyValue('--sidebar-w'), remPx) || 256
  const sidebarCollapsed = parseLengthPx(styles.getPropertyValue('--sidebar-w-collapsed'), remPx) || 76
  const gapWide = parseLengthPx(styles.getPropertyValue('--space-6'), remPx) || 24
  const gapStacked = parseLengthPx(styles.getPropertyValue('--space-5'), remPx) || 20
  return {
    remPx,
    heroWidePx: HERO_WIDE_REM * remPx,
    sidebarDelta: Math.max(0, sidebarOpen - sidebarCollapsed),
    gapWide,
    gapStacked,
  }
}

function captureSnapshot(
  banner: HTMLElement,
  articleContent: HTMLElement,
  card: HTMLElement,
  gapWide: number,
  gapStacked: number,
): LayoutSnapshot {
  const bannerRect = banner.getBoundingClientRect()
  const articleRect = articleContent.getBoundingClientRect()
  const cardRect = card.getBoundingClientRect()
  const bannerStyle = getComputedStyle(banner)
  const padX = Number.parseFloat(bannerStyle.paddingLeft) || 0
  const padY = Number.parseFloat(bannerStyle.paddingTop) || 0
  const borderTop = Number.parseFloat(bannerStyle.borderTopWidth) || 0
  const borderBottom = Number.parseFloat(bannerStyle.borderBottomWidth) || 0
  const borderX = (Number.parseFloat(bannerStyle.borderLeftWidth) || 0) + (Number.parseFloat(bannerStyle.borderRightWidth) || 0)
  return {
    bannerWidth: bannerRect.width,
    bannerHeight: bannerRect.height,
    innerWidth: Math.max(0, bannerRect.width - borderX - padX * 2),
    padX,
    padY,
    gapWide,
    gapStacked,
    articleTop: articleRect.top - bannerRect.top - borderTop,
    articleWidth: articleRect.width,
    articleHeight: articleRect.height,
    cardTop: cardRect.top - bannerRect.top - borderTop,
    cardWidth: cardRect.width,
    cardHeight: cardRect.height,
    borderY: borderTop + borderBottom,
  }
}

function clearInlineStyles(banner: HTMLElement | null, articleContent: HTMLElement | null, card: HTMLElement | null) {
  if (banner) {
    banner.style.display = ''
    banner.style.position = ''
    banner.style.height = ''
    banner.style.paddingInline = ''
    banner.style.paddingBlock = ''
    delete banner.dataset.heroAnimating
  }
  if (articleContent) {
    articleContent.style.position = ''
    articleContent.style.top = ''
    articleContent.style.insetInlineStart = ''
    articleContent.style.width = ''
  }
  if (card) {
    card.style.position = ''
    card.style.top = ''
    card.style.insetInlineEnd = ''
    card.style.width = ''
    card.style.opacity = ''
  }
}

function isDesktopViewport(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(DESKTOP_MEDIA).matches
}

function isReducedMotionPreferred(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(REDUCED_MOTION_MEDIA).matches
}

/**
 * Animates the desktop Home hero stats card between side-by-side (collapsed sidebar)
 * and stacked full-width (expanded sidebar) in step with the sidebar transition.
 * Below the desktop breakpoint (64rem), it performs no work and touches no styles.
 */
export function useHeroStatsMotion() {
  const sidebarState = useSidebarState()
  const isSidebarOpen = sidebarState?.isOpen ?? false

  const containerRef = useRef<HTMLDivElement>(null)
  const bannerRef = useRef<HTMLElement>(null)
  const articleContentRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLElement>(null)

  const down = useMotionValue(isSidebarOpen ? 1 : 0)
  const stretch = useMotionValue(isSidebarOpen ? 1 : 0)
  const cardOpacity = useMotionValue(1)

  const prevOpenRef = useRef(isSidebarOpen)
  const activeRef = useRef(false)
  const metricsRef = useRef<HeroMetrics | null>(null)
  const runIdRef = useRef(0)
  const controlsRef = useRef<AnimationPlaybackControls[]>([])
  const observerRef = useRef<ResizeObserver | null>(null)

  const stopAnimations = useCallback(() => {
    runIdRef.current += 1
    for (const control of controlsRef.current) control.stop()
    controlsRef.current = []
  }, [])

  const disconnectObserver = useCallback(() => {
    observerRef.current?.disconnect()
    observerRef.current = null
  }, [])

  const finishTransition = useCallback(() => {
    activeRef.current = false
    metricsRef.current = null
    disconnectObserver()
    clearInlineStyles(bannerRef.current, articleContentRef.current, cardRef.current)
  }, [disconnectObserver])

  const applyFrame = useCallback(() => {
    const metrics = metricsRef.current
    const banner = bannerRef.current
    const articleContent = articleContentRef.current
    const card = cardRef.current
    if (!metrics || !banner || !articleContent || !card) return

    const d = down.get()
    const s = stretch.get()
    const { wide, stacked } = metrics
    const padX = lerp(wide.padX, stacked.padX, d)
    const padY = lerp(wide.padY, stacked.padY, d)
    const bannerStyle = getComputedStyle(banner)
    const borderX = (Number.parseFloat(bannerStyle.borderLeftWidth) || 0) + (Number.parseFloat(bannerStyle.borderRightWidth) || 0)
    const liveBannerW = banner.getBoundingClientRect().width || lerp(wide.bannerWidth, stacked.bannerWidth, d)
    const liveInnerW = Math.max(0, liveBannerW - borderX - padX * 2)

    const minArticleW = Math.min(wide.articleWidth, Math.max(MIN_ARTICLE_WIDTH_PX, liveInnerW * MIN_ARTICLE_RATIO))
    const sideCardW = Math.min(wide.cardWidth, Math.max(0, liveInnerW - minArticleW - wide.gapWide))
    const cardW = lerp(sideCardW, liveInnerW, s)
    const articleW = lerp(Math.max(0, liveInnerW - sideCardW - wide.gapWide), liveInnerW, s)
    const articleTop = lerp(wide.articleTop, stacked.articleTop, d)

    banner.style.display = 'block'
    banner.style.position = 'relative'
    banner.style.paddingInline = `${padX}px`
    banner.style.paddingBlock = `${padY}px`
    banner.dataset.heroAnimating = 'true'

    articleContent.style.position = 'absolute'
    articleContent.style.top = `${articleTop}px`
    articleContent.style.insetInlineStart = `${padX}px`
    articleContent.style.width = `${articleW}px`

    // Keep the card below the rendered article height before it can stretch left.
    const liveArticleBottom = articleTop + articleContent.getBoundingClientRect().height
    const clearedCardTop = Math.max(stacked.cardTop, liveArticleBottom + stacked.gapStacked)
    const cardTop = lerp(wide.cardTop, s > 0 ? lerp(clearedCardTop, stacked.cardTop, s) : clearedCardTop, d)
    const midHeight = clearedCardTop + wide.cardHeight + stacked.padY + wide.borderY
    const bannerHeight = d < 1 ? lerp(wide.bannerHeight, midHeight, d) : lerp(midHeight, stacked.bannerHeight, s)

    banner.style.height = `${bannerHeight}px`

    card.style.position = 'absolute'
    card.style.top = `${cardTop}px`
    card.style.insetInlineEnd = `${padX}px`
    card.style.width = `${cardW}px`
  }, [down, stretch])

  // Clean up any inline styles or listeners when leaving desktop or unmounting.
  useEffect(() => {
    const banner = bannerRef.current
    const articleContent = articleContentRef.current
    const card = cardRef.current
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const media = window.matchMedia(DESKTOP_MEDIA)
    const handleChange = () => {
      if (!media.matches) {
        stopAnimations()
        finishTransition()
      }
    }
    media.addEventListener('change', handleChange)
    return () => {
      media.removeEventListener('change', handleChange)
      stopAnimations()
      disconnectObserver()
      clearInlineStyles(banner, articleContent, card)
    }
  }, [disconnectObserver, finishTransition, stopAnimations])

  // Keep card and article synchronized with the container width while the sidebar animates.
  useEffect(() => {
    const unsubDown = down.on('change', () => {
      if (activeRef.current) applyFrame()
    })
    const unsubStretch = stretch.on('change', () => {
      if (activeRef.current) applyFrame()
    })
    const unsubOpacity = cardOpacity.on('change', (latest) => {
      if (cardRef.current) cardRef.current.style.opacity = String(latest)
    })
    return () => {
      unsubDown()
      unsubStretch()
      unsubOpacity()
    }
  }, [applyFrame, cardOpacity, down, stretch])

  useLayoutEffect(() => {
    if (prevOpenRef.current === isSidebarOpen) return
    prevOpenRef.current = isSidebarOpen

    const container = containerRef.current
    const banner = bannerRef.current
    const articleContent = articleContentRef.current
    const card = cardRef.current
    if (!container || !banner || !articleContent || !card) return

    if (!isDesktopViewport()) {
      stopAnimations()
      finishTransition()
      return
    }

    const { heroWidePx, sidebarDelta, gapWide, gapStacked } = readLayoutTokens()
    const currentWidth = container.getBoundingClientRect().width
    const targetWidth = isSidebarOpen ? Math.max(0, currentWidth - sidebarDelta) : currentWidth + sidebarDelta
    const crossesBreakpoint =
      (currentWidth >= heroWidePx && targetWidth < heroWidePx) ||
      (currentWidth < heroWidePx && targetWidth >= heroWidePx)

    // Skip if already idle and the toggle will not cross the existing hero breakpoint.
    if (!activeRef.current && !crossesBreakpoint) return

    if (isReducedMotionPreferred()) {
      stopAnimations()
      finishTransition()
      const runId = runIdRef.current
      cardOpacity.set(REDUCED_START_OPACITY)
      card.style.opacity = String(REDUCED_START_OPACITY)
      const fade = animate(cardOpacity, 1, {
        duration: REDUCED_FADE_DURATION_S,
        ease: REDUCED_FADE_EASE,
        onComplete: () => {
          if (runIdRef.current === runId && cardRef.current) {
            cardRef.current.style.opacity = ''
          }
        },
      })
      controlsRef.current = [fade]
      return
    }

    if (!activeRef.current) {
      // Measure both resting layouts synchronously before paint so neither endpoint jumps.
      const currentSnapshot = captureSnapshot(banner, articleContent, card, gapWide, gapStacked)
      const prevWidth = container.style.width
      container.style.width = `${targetWidth}px`
      const targetSnapshot = captureSnapshot(banner, articleContent, card, gapWide, gapStacked)
      container.style.width = prevWidth

      metricsRef.current = isSidebarOpen
        ? { wide: currentSnapshot, stacked: targetSnapshot }
        : { wide: targetSnapshot, stacked: currentSnapshot }

      down.set(isSidebarOpen ? 0 : 1)
      stretch.set(isSidebarOpen ? 0 : 1)
      activeRef.current = true
      applyFrame()

      if (typeof ResizeObserver !== 'undefined') {
        disconnectObserver()
        const observer = new ResizeObserver(() => {
          if (activeRef.current) applyFrame()
        })
        observer.observe(banner)
        observerRef.current = observer
      }
    }

    stopAnimations()
    const runId = runIdRef.current

    if (isSidebarOpen) {
      // Opening: glide straight down on the right first, then stretch left across the bottom.
      const downDuration = DOWN_DURATION_S * (1 - down.get())
      const stretchDuration = STRETCH_DURATION_S * (1 - stretch.get())
      const runStretch = () => {
        if (runIdRef.current !== runId) return
        if (stretchDuration <= MIN_STEP_DURATION_S) {
          stretch.set(1)
          finishTransition()
          return
        }
        controlsRef.current = [
          animate(stretch, 1, {
            duration: stretchDuration,
            ease: SIDEBAR_EASE,
            onComplete: () => {
              if (runIdRef.current === runId) finishTransition()
            },
          }),
        ]
      }

      if (downDuration <= MIN_STEP_DURATION_S) {
        down.set(1)
        runStretch()
      } else {
        controlsRef.current = [
          animate(down, 1, {
            duration: downDuration,
            ease: SIDEBAR_EASE,
            onComplete: runStretch,
          }),
        ]
      }
    } else {
      // Closing: shrink right along the bottom first, then glide back up to the right slot.
      const stretchDuration = STRETCH_DURATION_S * stretch.get()
      const downDuration = DOWN_DURATION_S * down.get()
      const runUp = () => {
        if (runIdRef.current !== runId) return
        if (downDuration <= MIN_STEP_DURATION_S) {
          down.set(0)
          finishTransition()
          return
        }
        controlsRef.current = [
          animate(down, 0, {
            duration: downDuration,
            ease: SIDEBAR_EASE,
            onComplete: () => {
              if (runIdRef.current === runId) finishTransition()
            },
          }),
        ]
      }

      if (stretchDuration <= MIN_STEP_DURATION_S) {
        stretch.set(0)
        runUp()
      } else {
        controlsRef.current = [
          animate(stretch, 0, {
            duration: stretchDuration,
            ease: SIDEBAR_EASE,
            onComplete: runUp,
          }),
        ]
      }
    }
  }, [applyFrame, cardOpacity, disconnectObserver, down, finishTransition, isSidebarOpen, stopAnimations, stretch])

  return { containerRef, bannerRef, articleContentRef, cardRef }
}
