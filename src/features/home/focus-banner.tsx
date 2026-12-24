import { useId, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { useComingSoon } from '@/components/coming-soon/coming-soon-context'
import { cn } from '@/lib/cn'
import type { ActivitySummary, BannerAction, FeaturedContent } from './focus-banner-types'
import { FlameIcon, LevelIcon, StarIcon } from './stat-icons'
import { useHeroStatsMotion } from './use-hero-stats-motion'

const statusTones = {
  amber: 'bg-(--color-focus-tag-bg) text-(--color-focus-tag-text)',
  green: 'bg-success text-success-fg',
  blue: 'bg-info text-info-fg',
}
const metricIcons = { flame: FlameIcon, star: StarIcon, chart: LevelIcon }

function BannerPhoto({ image, className, priority = false }: {
  image: NonNullable<FeaturedContent['image']>
  className?: string
  priority?: boolean
}) {
  const [failedSource, setFailedSource] = useState<string | null>(null)
  if (!image.src || failedSource === image.src) return null
  return (
    <img
      src={image.src}
      srcSet={image.srcSet}
      sizes={priority ? '(min-width: 1024px) 1200px, 100vw' : '(min-width: 600px) 480px, 90vw'}
      alt={image.alt}
      width={priority ? 1200 : 800}
      height={priority ? 800 : 533}
      fetchPriority={priority ? 'high' : undefined}
      loading={priority ? undefined : 'lazy'}
      decoding="async"
      onError={() => setFailedSource(image.src)}
      className={cn('absolute inset-0 -z-20 size-full object-cover', className)}
    />
  )
}

/** Featured CTA: white on amber, soft amber glow, prior compact padding with a touch more room on desktop. */
const focusActionClassName = cn(
  'group/focus-action relative inline-flex max-w-full items-center justify-center gap-2 overflow-hidden',
  'h-auto rounded-tile px-5 py-[calc(var(--space-2)+var(--space-1)/2)] desktop:px-6 desktop:py-2.5',
  'bg-(image:--gradient-accent-button) text-(length:--type-xs) font-semibold text-(--color-text-on-accent)',
  'shadow-(--elevation-accent-button)',
  'transition-[background,box-shadow] duration-(--motion-duration-base) ease-(--motion-ease-standard)',
  'hover:bg-(image:--gradient-accent-button-hover) hover:shadow-(--elevation-accent-button-hover)',
  'focus-visible:outline-none focus-visible:bg-(image:--gradient-accent-button-hover) focus-visible:shadow-(--elevation-accent-button-hover)',
  'motion-reduce:transition-none',
)

function FeaturedAction({ action }: { action: BannerAction }) {
  const showComingSoon = useComingSoon()
  const content = (
    <>
      <span className="min-w-0 truncate">{action.label}</span>
      <ArrowRight
        aria-hidden="true"
        className="size-(--icon-sm) shrink-0 transition-transform duration-(--motion-duration-base) ease-(--motion-ease-out) group-hover/focus-action:translate-x-(--space-1) group-focus-visible/focus-action:translate-x-(--space-1) motion-reduce:transition-none motion-reduce:group-hover/focus-action:translate-x-0 motion-reduce:group-focus-visible/focus-action:translate-x-0"
      />
    </>
  )

  if (action.type === 'link') {
    return (
      <Link to={action.to} className={focusActionClassName}>
        {content}
      </Link>
    )
  }

  return (
    <button type="button" className={cn(focusActionClassName, 'cursor-pointer border-0 font-[inherit]')} onClick={() => showComingSoon(action.feature)}>
      {content}
    </button>
  )
}

export function FocusBanner({ featured, summary }: { featured: FeaturedContent | null; summary: ActivitySummary }) {
  const featureTitleId = useId()
  const summaryTitleId = useId()
  const { containerRef, bannerRef, articleContentRef, cardRef } = useHeroStatsMotion()

  return (
    <div ref={containerRef} className="@container/hero">
      <section
        ref={bannerRef}
        aria-label="Featured content and your activity"
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Native horizontal scrolling needs keyboard focus.
        tabIndex={0}
        className="-mx-(--page-margin) grid auto-cols-[calc(100%-var(--space-5))] grid-flow-col gap-2 overflow-x-auto overscroll-x-contain px-(--page-margin) scroll-px-(--page-margin) snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-ring @min-[37.5rem]/hero:relative @min-[37.5rem]/hero:isolate @min-[37.5rem]/hero:mx-0 @min-[37.5rem]/hero:min-h-(--hero-min-h) @min-[37.5rem]/hero:auto-cols-auto @min-[37.5rem]/hero:grid-flow-row @min-[37.5rem]/hero:gap-5 @min-[37.5rem]/hero:overflow-hidden @min-[37.5rem]/hero:rounded-lg @min-[37.5rem]/hero:border @min-[37.5rem]/hero:border-(--color-banner-border) @min-[37.5rem]/hero:bg-inverse @min-[37.5rem]/hero:p-6 @min-[37.5rem]/hero:shadow-(--elevation-banner) @min-[37.5rem]/hero:snap-none @min-[62rem]/hero:grid-cols-(--featured-wide-columns) @min-[62rem]/hero:items-center @min-[62rem]/hero:gap-6 @min-[62rem]/hero:px-8"
      >
        <article
          aria-labelledby={featureTitleId}
          className="relative isolate flex min-h-(--hero-min-h-sm) min-w-0 snap-start flex-col items-start justify-center overflow-hidden rounded-lg border border-(--color-banner-border) bg-inverse p-5 text-fg-inverse shadow-(--elevation-banner) after:absolute after:inset-0 after:-z-10 after:bg-(image:--gradient-photo-left) @min-[37.5rem]/hero:static @min-[37.5rem]/hero:isolation-auto @min-[37.5rem]/hero:min-h-0 @min-[37.5rem]/hero:overflow-visible @min-[37.5rem]/hero:rounded-none @min-[37.5rem]/hero:border-0 @min-[37.5rem]/hero:bg-transparent @min-[37.5rem]/hero:p-0 @min-[37.5rem]/hero:shadow-none"
        >
          {featured?.image && <BannerPhoto image={featured.image} priority />}
          <div ref={articleContentRef} className="flex min-w-0 max-w-full flex-col items-start justify-center">
            {featured?.status && (
              <p className={cn('mb-3 max-w-full rounded-(--round-chip) px-3 py-1 text-metadata font-bold uppercase tracking-(--ls-wide) shadow-(--elevation-xs) [overflow-wrap:anywhere]', statusTones[featured.status.tone])}>
                {featured.status.label}
              </p>
            )}
            <h2 id={featureTitleId} className="text-(length:--type-2xl) leading-(--type-2xl-lh) font-extrabold tracking-(--ls-tight) [overflow-wrap:anywhere] tablet:text-(length:--type-3xl) tablet:leading-(--type-3xl-lh)">
              {featured?.title ?? 'Nothing featured yet'}
            </h2>
            {featured?.quote && (
              <blockquote className="mt-3 max-w-(--w-reading) border-s-2 border-(--color-verse-rule-on-photo) ps-3">
                <p className="line-clamp-1 text-body-sm leading-(--featured-verse-line-height) text-(--color-text-verse-on-photo) italic @min-[37.5rem]/hero:line-clamp-2">&ldquo;{featured.quote.text}&rdquo;</p>
                <cite className="mt-1 block text-metadata font-semibold text-(--color-verse-ref-on-photo) not-italic">{featured.quote.reference}</cite>
              </blockquote>
            )}
            {(!featured || featured.detail) && <p className="mt-3 text-body-sm text-fg-inverse [overflow-wrap:anywhere]">{featured ? featured.detail : 'New events and lessons will appear here.'}</p>}
            {featured?.action && <div className="mt-4 max-w-full tablet:mt-5"><FeaturedAction action={featured.action} /></div>}
          </div>
        </article>
        <section
          ref={cardRef}
          aria-labelledby={summaryTitleId}
          className="relative isolate flex min-h-(--hero-min-h-sm) min-w-0 snap-start flex-col justify-between gap-3 overflow-hidden rounded-lg border border-(--color-panel-night-border) bg-(--color-panel-night-bg) p-5 text-fg-inverse shadow-(--elevation-panel-night) after:absolute after:inset-0 after:-z-10 after:bg-scrim-photo @min-[37.5rem]/hero:min-h-0 @min-[37.5rem]/hero:rounded-md @min-[37.5rem]/hero:backdrop-blur-(--blur-glass) @min-[37.5rem]/hero:after:hidden"
        >
          {summary.image && <BannerPhoto image={summary.image} className="@min-[37.5rem]/hero:hidden" />}
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-(--color-panel-night-divider) pb-3">
            <div>
              <h2 id={summaryTitleId} className="text-metadata font-bold tracking-(--ls-wide) text-(--color-panel-night-title) uppercase [overflow-wrap:anywhere]">{summary.title}</h2>
              {summary.description && <p className="text-(length:--type-meta) leading-(--type-meta-lh) text-(--color-panel-night-muted) [overflow-wrap:anywhere]">{summary.description}</p>}
            </div>
            {summary.quote && (
              <blockquote className="text-end text-(length:--type-2xs) leading-(--type-2xs-lh)">
                <p className="text-(--color-panel-night-verse) italic">&ldquo;{summary.quote.text}&rdquo;</p>
                <cite className="font-semibold text-(--color-panel-night-muted) not-italic">{summary.quote.reference}</cite>
              </blockquote>
            )}
          </div>
          {summary.metrics.length ? (
            <ul className="grid grid-cols-3 gap-2 tablet:gap-3" aria-label="Activity totals">
              {summary.metrics.map((metric) => {
                const Icon = metricIcons[metric.icon]
                return (
                  <li key={metric.id} className="flex min-w-0 flex-col items-center gap-(--stat-tile-padding) overflow-hidden rounded-tile border border-(--color-panel-night-tile-border) bg-(--color-panel-night-tile-bg) p-(--stat-tile-padding) text-center transition-colors hover:bg-(--color-bg-glass-tile-hover) @min-[37.5rem]/hero:flex-row @min-[37.5rem]/hero:gap-3 @min-[37.5rem]/hero:text-start">
                    <span className="inline-flex size-(--stat-icon-size) shrink-0"><Icon /></span>
                    <span className="flex min-w-0 max-w-full flex-col items-center @min-[37.5rem]/hero:items-start">
                      <span className={cn('max-w-full truncate text-body-sm font-bold tabular-nums', metric.icon === 'chart' && 'text-metadata font-bold')}>{metric.value}</span>
                      <span className={cn('max-w-full truncate text-(length:--type-2xs) leading-(--type-2xs-lh) font-semibold text-(--color-panel-night-muted)', metric.icon === 'chart' && 'text-(--color-panel-night-level)')}>{metric.label}</span>
                    </span>
                  </li>
                )
              })}
            </ul>
          ) : <p className="text-body-sm text-fg-inverse">Your activity will appear as you learn and take part.</p>}
        </section>
      </section>
    </div>
  )
}
